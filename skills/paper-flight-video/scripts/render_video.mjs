import { validateTimeline, validateShots } from "./checks.mjs";
import { once } from "node:events";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";
import ffmpegPath from "ffmpeg-static";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

function parseArgs(argv) {
  const opts = {
    workDir: process.cwd(),
    out: null,
    mode: "preview",
    workers: 2,
    chrome: DEFAULT_CHROME,
    forceAudio: false,
    shots: null,
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--work-dir") opts.workDir = path.resolve(argv[++i]);
    else if (k === "--out") opts.out = path.resolve(argv[++i]);
    else if (k === "--mode") opts.mode = argv[++i];
    else if (k === "--workers") opts.workers = Number(argv[++i]);
    else if (k === "--chrome") opts.chrome = argv[++i];
    else if (k === "--shots") opts.shots = path.resolve(argv[++i]);
    else if (k === "--force-audio") opts.forceAudio = true;
    else throw Error("Unknown argument: " + k);
  }
  if (!Number.isInteger(opts.workers) || opts.workers < 1 || opts.workers > 8) throw Error("Use 1–8 workers");
  return opts;
}

async function launchBrowser(chromePath) {
  return puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ["--disable-dev-shm-usage", "--font-render-hinting=none"],
  });
}

async function createConfiguredPage(browser, sceneUrl, scenes, pageErrors = []) {
  const page = await browser.newPage();
  page.on("requestfailed", (req) => pageErrors.push(Error(req.url())));
  page.on("pageerror", (err) => {
    console.error("[pageerror]", err);
    if (Array.isArray(pageErrors)) pageErrors.push(err);
  });
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await page.evaluateOnNewDocument((sc) => {
    window.__SCENES__ = sc;
  }, scenes);
  await page.goto(sceneUrl, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  if (pageErrors.length) throw pageErrors[0];
  return page;
}

function runCmd(bin, args) {
  return new Promise((resolve, reject) => {
    const proc = spawn(bin, args, { stdio: ["ignore", "pipe", "pipe"] });
    proc.once("error", reject);
    let stderr = "";
    proc.stderr.on("data", (d) => {
      stderr += d.toString();
    });
    proc.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${bin} exited ${code}: ${stderr.slice(-1200)}`));
    });
  });
}

function resolvePreviewShots(workDir, scenes, explicitShotsPath) {
  const candidate = explicitShotsPath || path.join(workDir, "preview-shots.json");
  if (explicitShotsPath || fs.existsSync(candidate)) {
    return JSON.parse(fs.readFileSync(candidate, "utf8"));
  }
  return scenes.map((sc, idx) => {
    const num = String(idx + 1).padStart(2, "0");
    const t = Number((sc.start + (sc.end - sc.start) * 0.78).toFixed(2));
    return { name: `${num}_${sc.id}.png`, t };
  });
}

async function renderChunkIsolated({
  chromePath,
  sceneUrl,
  scenes,
  fps,
  workerIdx,
  startFrame,
  endFrame,
  outPath,
}) {
  const browser = await launchBrowser(chromePath);
  try {
    const errors = [];
    const page = await createConfiguredPage(browser, sceneUrl, scenes, errors);
    const ff = spawn(
      ffmpegPath,
      [
        "-y",
        "-f",
        "image2pipe",
        "-vcodec",
        "mjpeg",
        "-r",
        String(fps),
        "-i",
        "pipe:0",
        "-c:v",
        "libx264",
        "-threads",
        "3",
        "-preset",
        "fast",
        "-crf",
        "17",
        "-pix_fmt",
        "yuv420p",
        outPath,
      ],
      { stdio: ["pipe", "ignore", "pipe"] },
    );

    let ffErr = "";
    ff.stderr.on("data", (d) => {
      ffErr += d.toString();
    });

    const ffExit = once(ff, "close");
    ffExit.catch(() => {}); // consumed after the final write
    ff.stdin.on("error", (err) => errors.push(err));
    try {
      const total = endFrame - startFrame;
      for (let f = startFrame; f < endFrame; f++) {
        const t = f / fps;
        await page.evaluate((sec) => window.seekTo(sec), t);
        const jpgBuf = await page.screenshot({
          type: "jpeg",
          quality: 95,
          optimizeForSpeed: true,
        });
        if (errors.length) throw errors[0];
        const ok = ff.stdin.write(jpgBuf);
        if (!ok) {
          await once(ff.stdin, "drain");
        }
        const done = f - startFrame + 1;
        if (done % 225 === 0 || done === total) {
          console.log(
            `[worker ${workerIdx}] ${done}/${total} frames (${((done / total) * 100).toFixed(0)}%)`,
          );
        }
      }
    } finally {
      ff.stdin.end();
      const [code] = await ffExit;
      if (code !== 0) throw Error("Chunk " + workerIdx + " failed: " + ffErr.slice(-800));
    }
    if (errors.length) throw errors[0];
    await page.close();
  } finally {
    await browser.close();
  }
}

async function runPreview(opts, timeline) {
  const previewDir = path.join(opts.workDir, "previews");
  fs.mkdirSync(previewDir, { recursive: true });
  const sceneUrl = pathToFileURL(path.join(opts.workDir, "scene.html")).href;
  const shots = resolvePreviewShots(opts.workDir, timeline.SCENES, opts.shots);
  validateShots(shots, timeline.TOTAL_DURATION);

  const browser = await launchBrowser(opts.chrome);
  const pageErrors = [];
  try {
    const page = await createConfiguredPage(browser, sceneUrl, timeline.SCENES, pageErrors);
    for (const shot of shots) {
      await page.evaluate((t) => window.seekTo(t), shot.t);
      await page.screenshot({ path: path.join(previewDir, shot.name), type: "png" });
      console.log(`Captured ${shot.name} (t=${shot.t}s)`);
    }
  } finally {
    await browser.close();
  }
  if (pageErrors.length > 0) {
    throw new Error(`Preview detected ${pageErrors.length} JS pageerror(s). Fix before full render.`);
  }
  console.log(`Preview complete: ${shots.length} PNGs in ${previewDir}`);
}

async function runBench(opts, timeline) {
  const benchDir = fs.mkdtempSync(path.join(opts.workDir, ".bench-"));
  const sceneUrl = pathToFileURL(path.join(opts.workDir, "scene.html")).href;
  const framesPerWorker = Math.min(60, Math.floor(timeline.TOTAL_FRAMES / opts.workers));
  if (!framesPerWorker) throw Error("Too many workers for this duration");
  const stride = Math.max(framesPerWorker, Math.floor(timeline.TOTAL_FRAMES / opts.workers));
  const totalBenchFrames = opts.workers * framesPerWorker;
  const benchPaths = [];
  const t0 = Date.now();
  const jobs = [];
  for (let w = 0; w < opts.workers; w++) {
    const sFrame = w * stride;
    const eFrame = Math.min(timeline.TOTAL_FRAMES, sFrame + framesPerWorker);
    const cPath = path.join(benchDir, `bench_${w}.mp4`);
    benchPaths.push(cPath);
    jobs.push(
      renderChunkIsolated({
        chromePath: opts.chrome,
        sceneUrl,
        scenes: timeline.SCENES,
        fps: timeline.FPS,
        workerIdx: w,
        startFrame: sFrame,
        endFrame: eFrame,
        outPath: cPath,
      }),
    );
  }
  await Promise.all(jobs);
  const elapsedSec = (Date.now() - t0) / 1000;
  const fpsEffective = totalBenchFrames / elapsedSec;
  const projectedSec = timeline.TOTAL_FRAMES / fpsEffective;
  for (const p of benchPaths) {
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
  fs.rmdirSync(benchDir);
  console.log(
    `BENCH: ${totalBenchFrames} frames in ${elapsedSec.toFixed(2)}s (${fpsEffective.toFixed(1)} fps total). Projected ${timeline.TOTAL_FRAMES} frames: ${(projectedSec / 60).toFixed(2)} min (${projectedSec.toFixed(0)}s)`,
  );
}

async function runFull(opts, timeline) {
  const chunksDir = fs.mkdtempSync(path.join(opts.workDir, ".chunks-"));
  const outMp4 =
    opts.out ||
    path.join(path.dirname(opts.workDir), `${path.basename(opts.workDir).replace(/-src$/, "")}.mp4`);
  fs.mkdirSync(path.dirname(outMp4), { recursive: true });

  // 1. Export timeline.json and synthesize audio.wav if missing or timeline changed
  const timelineJsonPath = path.join(opts.workDir, "timeline.json");
  const timelineHashPath = path.join(opts.workDir, "audio.sha256");
  const audioWavPath = path.join(opts.workDir, "audio.wav");
  const timelineJsonStr = JSON.stringify(timeline.buildAudioTimeline(), null, 2);
  fs.writeFileSync(timelineJsonPath, timelineJsonStr);
  const score = path.join(__dirname, "generate_audio.py");
  const hash = crypto
    .createHash("sha256")
    .update(timelineJsonStr)
    .update(fs.readFileSync(score))
    .digest("hex");
  const prevHash = fs.existsSync(timelineHashPath) ? fs.readFileSync(timelineHashPath, "utf8").trim() : "";

  if (
    !opts.forceAudio &&
    prevHash === hash &&
    fs.existsSync(audioWavPath) &&
    fs.statSync(audioWavPath).size > 100000
  ) {
    console.log("Reusing up-to-date audio.wav...");
  } else {
    console.log("Generating synchronized audio track...");
    const tempWav = path.join(chunksDir, "audio.wav");
    const venv = path.join(
      __dirname,
      "..",
      ".venv",
      process.platform === "win32" ? "Scripts/python.exe" : "bin/python",
    );
    const python = process.env.PYTHON || (fs.existsSync(venv) ? venv : "python3");
    await runCmd(python, [score, timelineJsonPath, tempWav]);
    fs.renameSync(tempWav, audioWavPath);
    fs.writeFileSync(timelineHashPath, hash);
  }

  // 2. Render parallel frame chunks via isolated Chrome instances
  const sceneUrl = pathToFileURL(path.join(opts.workDir, "scene.html")).href;
  const perWorker = Math.ceil(timeline.TOTAL_FRAMES / opts.workers);
  const chunkPaths = [];
  const t0 = Date.now();
  const jobs = [];
  for (let w = 0; w < opts.workers; w++) {
    const sFrame = w * perWorker;
    const eFrame = Math.min(timeline.TOTAL_FRAMES, (w + 1) * perWorker);
    if (sFrame >= eFrame) continue;
    const cPath = path.join(chunksDir, `chunk_${w}.mp4`);
    chunkPaths.push(cPath);
    jobs.push(
      renderChunkIsolated({
        chromePath: opts.chrome,
        sceneUrl,
        scenes: timeline.SCENES,
        fps: timeline.FPS,
        workerIdx: w,
        startFrame: sFrame,
        endFrame: eFrame,
        outPath: cPath,
      }),
    );
  }
  await Promise.all(jobs);
  console.log(`All ${timeline.TOTAL_FRAMES} frames rendered in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

  // 3. Concat chunks + mux audio (+ optional chapters metadata) into final MP4 (-c:v copy)
  const concatListPath = path.join(chunksDir, "concat.txt");
  fs.writeFileSync(concatListPath, chunkPaths.map((p) => `file '${path.basename(p)}'`).join("\n"));
  const ffArgs = ["-y", "-f", "concat", "-safe", "0", "-i", concatListPath, "-i", audioWavPath];
  if (Array.isArray(timeline.CHAPTERS) && timeline.CHAPTERS.length > 0) {
    const ffmetaPath = path.join(chunksDir, "chapters.ffmeta");
    const lines = [";FFMETADATA1"];
    for (const ch of timeline.CHAPTERS) {
      const startMs = Math.max(0, Math.round(Number(ch.start) * 1000));
      const endMs = Math.max(startMs + 100, Math.round(Number(ch.end) * 1000));
      const safeTitle = String(ch.title || "").replace(/([=;#\\\n])/g, "\\$1");
      lines.push("[CHAPTER]", "TIMEBASE=1/1000", `START=${startMs}`, `END=${endMs}`, `title=${safeTitle}`);
    }
    fs.writeFileSync(ffmetaPath, lines.join("\n") + "\n");
    ffArgs.push("-i", ffmetaPath, "-map", "0:v", "-map", "1:a", "-map_metadata", "2", "-map_chapters", "2");
  }
  ffArgs.push("-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", outMp4);
  console.log(`Muxing final MP4 -> ${outMp4}`);
  await runCmd(ffmpegPath, ffArgs);

  // 4. Clean up temporary chunks directory
  fs.rmSync(chunksDir, { recursive: true, force: true });
  console.log(`Done! Output: ${outMp4} (${timeline.TOTAL_DURATION}s)`);
}

async function main() {
  const opts = parseArgs(process.argv);
  const timelinePath = path.join(opts.workDir, "timeline.js");
  if (!fs.existsSync(timelinePath)) {
    throw new Error(`Missing timeline.js in ${opts.workDir}`);
  }
  const timeline = await import(pathToFileURL(timelinePath).href);

  validateTimeline(timeline);
  if (opts.mode === "preview") await runPreview(opts, timeline);
  else if (opts.mode === "bench") await runBench(opts, timeline);
  else if (opts.mode === "full") await runFull(opts, timeline);
  else throw new Error(`Unknown --mode "${opts.mode}". Expected preview | bench | full.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
