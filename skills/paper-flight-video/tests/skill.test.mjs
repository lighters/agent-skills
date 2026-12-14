import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { validateTimeline, validateShots, publication } from "../scripts/checks.mjs";
const cli = fileURLToPath(new URL("../scripts/init.mjs", import.meta.url));
for (const example of ["bridge", "fde"])
  test("Editable project: " + example, async (t) => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flight-"));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    const dir = path.join(tmp, "纸上飞行 src");
    const init = () => execFileSync(process.execPath, [cli, dir, example], { stdio: "pipe" });
    init();
    assert.throws(init, /EEXIST/);
    const read = (file) => fs.readFileSync(path.join(dir, file), "utf8");
    const timeline = await import(pathToFileURL(path.join(dir, "timeline.js")).href);
    validateTimeline(timeline);
    const shots = JSON.parse(read("preview-shots.json"));
    validateShots(shots, timeline.TOTAL_DURATION);
    for (const scene of timeline.SCENES)
      assert(
        shots.some(({ t }) => t >= scene.start && t < scene.end),
        scene.title,
      );
    const draft = JSON.parse(read("copy.json"));
    const copy = publication(draft, timeline.CHAPTERS);
    assert.equal(copy.split("\n").filter((s) => /^\d+:\d+  /.test(s)).length, timeline.CHAPTERS.length);
    for (const page of ["scene.html", "cover-16x9.html", "cover-9x16.html"]) {
      for (const [, src] of read(page).matchAll(/<script src="([^"]+)"/g)) assert(read(src).length > 0);
    }
    assert.throws(() => validateTimeline({ ...timeline, CHAPTERS: timeline.CHAPTERS.slice(1) }), /gap/);
    assert.throws(() => publication({ ...draft, titles: ["a", "b", "长".repeat(17)] }, timeline.CHAPTERS));
    assert.throws(() => publication({ ...draft, description: "**markup**" }, timeline.CHAPTERS));
    assert.throws(() => publication({ ...draft, tags: ["1", "2", "3", "4", "5", "6"] }, timeline.CHAPTERS));
  });
test("Reject filenames outside previews and samples at the end boundary", () => {
  for (const shot of [
    { name: "../bad.png", t: 1 },
    { name: "ok.png", t: 16 },
  ])
    assert.throws(() => validateShots([shot], 16));
});

test("Plain source URLs survive without allowing Markdown links", () => {
  const url = "https://example.org/paper_flight";
  const draft = { titles: ["甲", "乙", "丙"], description: url, tags: ["纸雕"] };
  assert(publication(draft, []).includes(url));
  for (const description of ["_强调_", "[阅读](" + url + ")"])
    assert.throws(() => publication({ ...draft, description }, []));
});
