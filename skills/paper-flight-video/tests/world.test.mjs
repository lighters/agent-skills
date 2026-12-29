import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { SCENES, CHAPTERS, TOTAL_DURATION, FPS } from "../examples/world/timeline.js";

// Load the same math as scene.html, without invoking its drawing functions.
const scope = {
  window: {},
  document: {
    getElementById: () => ({ getContext: () => ({ canvas: { width: 1920, height: 1080 } }) }),
    body: { hasAttribute: () => false },
  },
};
for (const file of [
  "templates/paper.js",
  "templates/motion.js",
  "examples/world/models.js",
  "examples/world/map.js",
])
  runInNewContext(readFileSync(new URL("../" + file, import.meta.url), "utf8"), scope);
const { flightStory: story, flightCamera: camera } = scope.window;
const state = scope.harborState;

test("Winter harbor: the reader, chapters and camera share the film clock", () => {
  assert.equal(story.end, TOTAL_DURATION);
  assert.equal(camera.keys.at(-1)[0], story.end);
  assert.equal(story.body, CHAPTERS[1].start);
  assert.equal(story.cues.length, SCENES.length);
  assert.equal(story.cues.length, CHAPTERS.length);
  story.cues.forEach(({ at, read }, i) => {
    assert.equal(at, SCENES[i].start);
    assert.equal(at, CHAPTERS[i].start);
    assert(at <= read && read < SCENES[i].end);
  });
});

function visible(t, x, y) {
  const [u, v] = camera(t).project(x, y);
  assert(u >= 1040 && u <= 1850 && v > 0 && v < 1060, "Outside reading area at " + t + ": " + [u, v]);
}

test("The lamps turn before the throw and the ring stays with the skiff during the tow", () => {
  for (let frame = 0; frame < TOTAL_DURATION * FPS; ++frame) {
    const t = frame / FPS,
      s = state(t);
    if (s.tow > 0) assert.equal(s.drop, 1);
    if (s.drop > 0) assert.equal(s.turn, 1);
    if (s.drop === 1) {
      assert(Math.abs(s.lifex - (s.tiny + 23)) < 1e-6);
      assert(Math.abs(s.lifey - (s.ty - 9)) < 1e-6);
    }
    if (t < story.cues[2].read) continue;
    visible(t, s.tiny, s.ty);
    visible(t, s.lifex, s.lifey);
  }
});

test("The skiff is already there before the reveal. Returning to the same view shows it nearer home", () => {
  const end = story.cues.at(-1).read,
    final = state(end);
  const port = story.cues[2].read,
    before = state(port);
  for (const x of [before.left, before.right]) visible(port, x, 260);
  visible(0, state(0).tiny, state(0).ty);
  assert.equal(before.tiny, state(0).tiny);
  assert.equal(before.turn, 0);
  assert.equal(state(story.cues[3].read).turn, 1);
  assert.equal(state(story.cues[4].read).drop, 1);
  assert.equal(final.tow, 1);
  assert.deepEqual(camera(0).project(206, -192), camera(end).project(206, -192));
  const distance = (s) => Math.hypot(s.tiny - 156, s.ty - 208);
  assert(distance(final) < distance(before));
  assert.deepEqual(state(end), final);
});
