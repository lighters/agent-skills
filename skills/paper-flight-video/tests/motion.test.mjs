import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { SCENES, TOTAL_DURATION, CHAPTERS } from "../examples/continuous/timeline.js";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const scope = { window: {} };
runInNewContext(read("templates/motion.js") + "\n" + read("examples/continuous/map.js"), scope);
const { flightCamera: camera, flightStory: story } = scope.window;
const near = (a, b, tolerance = 1e-7) => assert(Math.abs(a - b) < tolerance, a + " vs " + b);

test("World projection, timing, and reversible seeking", () => {
  assert.equal(camera.keys.at(-1)[0], TOTAL_DURATION);
  assert.equal(story.end, TOTAL_DURATION);
  assert.equal(story.body, CHAPTERS[1].start);
  assert.equal(story.cues.length, SCENES.length);
  story.cues.forEach(({ at, read }, i) => {
    assert.equal(at, SCENES[i].start);
    assert(at <= read && read < SCENES[i].end);
  });
  for (const [t, x, y, z, r, tilt, sx, sy] of camera.keys.toReversed()) {
    const a = camera(t);
    [x, y, z, r, tilt, sx, sy].forEach((n, i) => near(n, [a.x, a.y, a.z, a.r, a.tilt, a.sx, a.sy][i]));
    const [u, v] = a.project(x, y + 100);
    near(u, sx - z * tilt * 100 * Math.sin(r));
    near(v, sy + z * tilt * 100 * Math.cos(r));
  }
});

test("Velocity matches on both sides, continues through a tracking key, and eases at a turn", () => {
  const h = 1e-5;
  for (const [t] of camera.keys) {
    const a = camera(t - h), b = camera(t), d = camera(t + h);
    for (const k of ["x", "y", "z", "r", "tilt", "sx", "sy"])
      near((b[k] - a[k]) / h, (d[k] - b[k]) / h, 0.01);
  }
  assert((camera(7 + h).x - camera(7 - h).x) / (2 * h) > 50);
  near((camera(11 + h).x - camera(11 - h).x) / (2 * h), 0, 0.01);
});

test("Log zoom, invalid inputs and shutter bounds", () => {
  const start = [0, 0, 0, 1, 0, 1, 900, 530], end = [2, 10, 50, 4, 0, 1, 800, 530];
  const make = scope.makeFlightCamera;
  const path = make([start, end], { peaks: [0, 2] });
  near(path(1).z, 2);
  assert.equal(path.shutter(0), 0);
  assert.equal(path.shutter(2), 0);
  assert(path.shutter(1) > 0);
  assert.equal(make([start, end]).shutter(1), 0);
  assert.throws(() => make([start, start]));
  assert.throws(() => make([start, end.with(3, 0)]));
  assert.throws(() => make([start, end.with(5, NaN)]));
});
