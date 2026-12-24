// Inspect the delivered files, not the temporary frame previews.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import ffmpeg from "ffmpeg-static";
import { validateTimeline, publication } from "./checks.mjs";

const [dir, base] = process.argv.slice(2);
if (!dir || !base) throw Error("Usage: node scripts/verify.mjs WORK_DIR OUTPUT_BASE_WITHOUT_EXTENSION");
const tl = await import(pathToFileURL(path.resolve(dir, "timeline.js")).href);
validateTimeline(tl);
const copy = publication(JSON.parse(fs.readFileSync(path.join(dir, "copy.json"), "utf8")), tl.CHAPTERS);
assert.equal(
  fs.readFileSync(base + "-发布文案.md", "utf8"),
  copy,
  "Rebuild publication copy from current chapters",
);
for (const [name, w, h] of [
  ["16x9", 1920, 1080],
  ["9x16", 1080, 1920],
]) {
  const buf = fs.readFileSync(base + "-cover-" + name + ".png");
  assert.equal(buf.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", "PNG signature");
  assert.deepEqual([buf.readUInt32BE(16), buf.readUInt32BE(20)], [w, h], name);
}
const run = (extra) => {
  const result = spawnSync(
    ffmpeg,
    ["-nostdin", "-hide_banner", "-nostats", "-xerror", "-i", base + ".mp4", ...extra],
    { encoding: "utf8", maxBuffer: 8388608 },
  );
  if (result.error) throw result.error;
  assert.equal(result.status, 0, result.stderr);
  return result;
};
const { stderr: log } = run([
  "-vf",
  "blackdetect=d=0.1,freezedetect=n=-60dB:d=3",
  "-af",
  "ebur128=peak=true:framelog=verbose",
  "-f",
  "null",
  "-",
]);
const streams = log.split("Stream mapping:")[0];
assert.match(streams, /Video: h264.*1920x1080.*30 fps/);
assert.match(streams, /Audio: aac.*48000 Hz, stereo/);
assert.equal(Number(log.match(/frame=\s*(\d+)/)?.[1]), tl.TOTAL_FRAMES, "Incorrect frame count");
const integrated = Number(log.match(/I:\s*([-.\d]+) LUFS/)?.[1]);
assert(Number.isFinite(integrated), "Check for silent or missing audio");
for (const line of log.split("\n")) if (/black_start|freeze_start/.test(line)) console.warn("Review:", line);
const chapters = run(["-f", "ffmetadata", "-"])
  .stdout.split("[CHAPTER]\n")
  .slice(1)
  .map((chunk) => {
    const fields = Object.fromEntries(
      chunk
        .trim()
        .split("\n")
        .map((x) => [x.slice(0, x.indexOf("=")), x.slice(x.indexOf("=") + 1)]),
    );
    const [num, den] = fields.TIMEBASE.split("/").map(Number);
    const seconds = (t) => Math.round((t * num * 1000) / den) / 1000;
    return [seconds(fields.START), seconds(fields.END), fields.title.replace(/\\(.)/g, "$1")];
  });
assert.deepEqual(
  chapters,
  tl.CHAPTERS.map(({ start, end, title }) => [start, end, title]),
  "MP4 chapters differ from copy",
);
console.log(
  "Verified:",
  tl.TOTAL_FRAMES,
  "frames,",
  chapters.length,
  "chapters,",
  integrated,
  "LUFS, two PNG sizes and copy",
);
