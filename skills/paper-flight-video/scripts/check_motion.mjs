// Inspect actual scene projection and deterministic seeking. Run on trusted local projects.
import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";

const dir = process.argv[2];
if (!dir) throw Error("Usage: node scripts/check_motion.mjs PROJECT");
const url = name => pathToFileURL(path.resolve(dir, name)).href;
const { FPS, TOTAL_DURATION, TOTAL_FRAMES } = await import(url("timeline.js"));
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
try {
  const page = await browser.newPage(), errors = [];
  page.on("pageerror", err => errors.push(err.message));
  await page.goto(url("scene.html"));
  await page.evaluate(() => document.fonts.ready);
  const report = await page.evaluate(({ fps, duration, frames }) => {
    const keys = window.flightCamera?.keys;
    if (!keys || keys.at(-1)[0] !== duration) throw Error("Expected continuous camera spanning timeline.js");
    const stats = { focusPx: [0, 0], zoomPercent: [0, 0], turnDegrees: [0, 0] };
    const peak = (k, v, t) => {
      if (!Number.isFinite(v)) throw Error("Invalid " + k + " at " + t);
      if (v > stats[k][0]) stats[k] = [v, t];
    };
    for (let i = 1; i < frames; i++) {
      const t = i / fps, a = cam((i - 1) / fps), b = cam(t);
      const [u, v] = b.project(a.x, a.y);
      peak("focusPx", Math.hypot(u - a.sx, v - a.sy), t);
      peak("zoomPercent", Math.abs(b.z / a.z - 1) * 100, t);
      peak("turnDegrees", Math.abs(b.r - a.r) * 180 / Math.PI, t);
    }
    // Exercise a render chunk boundary and fast movement with unrelated frames in between.
    const times = new Set([duration / 2, ...Object.values(stats).map(p => p[1])]);
    const snapshot = t => {
      window.seekTo(t);
      return document.getElementById("film").toDataURL();
    };
    for (const t of times) {
      window.seekTo(Math.max(0, t - 1 / fps));
      const before = snapshot(t);
      window.seekTo(t < duration / 2 ? duration - 1 / fps : 0);
      if (snapshot(t) !== before) throw Error("Seek mismatch at " + t);
    }
    return { frames, keys: keys.length, peaksWithSeconds: stats, seeks: [...times] };
  }, { fps: FPS, duration: TOTAL_DURATION, frames: TOTAL_FRAMES });
  assert.deepEqual(errors, []);
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}
