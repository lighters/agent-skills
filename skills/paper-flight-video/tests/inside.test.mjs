import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { SCENES, CHAPTERS, TOTAL_DURATION, FPS } from "../examples/inside/timeline.js";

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
  "examples/inside/models.js",
  "examples/inside/map.js",
])
  runInNewContext(readFileSync(new URL("../" + file, import.meta.url), "utf8"), scope);
const { flightStory: story, flightCamera: camera } = scope.window;
const state = scope.watchState;

test("Pocket watch: the reader, chapters and camera share the film clock", () => {
  assert.equal(story.end, TOTAL_DURATION);
  assert.equal(camera.keys.at(-1)[0], story.end);
  assert.equal(story.body, CHAPTERS[1].start);
  assert.equal(story.cues.length, SCENES.length);
  story.cues.forEach(({ at, read }, i) => {
    assert.equal(at, SCENES[i].start);
    assert(at <= read && read < SCENES[i].end);
  });
});

test("PR 07 stays in view and cannot cross the gap before the rails connect", () => {
  for (let frame = 0; frame < TOTAL_DURATION * FPS; ++frame) {
    const t = frame / FPS,
      s = state(t);
    if (s.ticketX > 0) assert.equal(s.connected, 1);
    if (s.connected > 0) assert.equal(s.learned, 1);
    if (s.checked > 0) assert.equal(s.ticketX, 630);
    if (s.open < 1) continue;
    for (const dx of [-154, 154])
      for (const dy of [-97, 97]) {
        const [x, y] = camera(t).project(s.ticketX + dx, 52 + dy);
        assert(x >= 1000 && x <= 1920 && y >= 0 && y <= 1080, "Card under text or clipped at " + t);
      }
  }
});

test("The closed face remembers the check, even after seeking backwards", () => {
  const spread = (s) => Math.max(...s.angles) - Math.min(...s.angles);
  const final = state(29);
  assert.equal(final.open, 0);
  assert.equal(final.checked, 1);
  assert(spread(final) < 1e-6);
  assert.equal(state(14).checked, 0);
  assert.equal(state(10).open, 1);
  assert.equal(state(5).open, 0);
  assert(spread(state(5)) > 2);
  assert.deepEqual(state(29), final);
});
