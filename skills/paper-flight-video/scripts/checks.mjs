import assert from "node:assert/strict";
export function validateTimeline({
  FPS,
  TOTAL_FRAMES,
  TOTAL_DURATION: d,
  SCENES,
  CHAPTERS,
  buildAudioTimeline,
}) {
  assert(
    Number.isInteger(FPS) &&
      FPS > 0 &&
      Number.isFinite(d) &&
      d > 0 &&
      Number.isSafeInteger(TOTAL_FRAMES) &&
      TOTAL_FRAMES === Math.round(d * FPS),
    "Inconsistent frame count",
  );
  for (const [key, items] of Object.entries({ SCENES, CHAPTERS })) {
    assert(items?.length && items.at(-1).end === d, key + " must span the whole film");
    let cursor = 0;
    for (const item of items) {
      assert(
        item.start === cursor && Number.isFinite(item.end) && item.end > cursor,
        key + " gap or overlap at " + cursor,
      );
      if (key === "CHAPTERS")
        assert(
          item.title?.trim() && !/[\r\n]/.test(item.title) && Number.isInteger(item.start),
          "Chapter requires whole seconds and a one-line title",
        );
      cursor = item.end;
    }
  }
  const cues = buildAudioTimeline();
  assert(
    cues.duration === d &&
      cues.acts.length === 2 &&
      0 < cues.acts[0] &&
      cues.acts[0] < cues.acts[1] &&
      cues.acts[1] < 1,
    "Audio acts use fractions, not seconds",
  );
  for (const t of [
    ...cues.transitions,
    ...cues.whooshes,
    ...cues.folds,
    ...cues.chimes.map(([t, f]) => {
      assert(Number.isFinite(f) && f > 0);
      return t;
    }),
  ]) {
    assert(Number.isFinite(t) && t >= 0 && t < d, "Audio cue outside film: " + t);
  }
  assert(
    cues.whooshes.every((t) => cues.transitions.includes(t)),
    "Mark strong transitions in both transitions and whooshes",
  );
  return cues;
}
export function validateShots(shots, d) {
  const seen = new Set();
  assert(shots.length, "Missing preview shots");
  for (const { name, t } of shots) {
    assert(Number.isFinite(t) && t >= 0 && t < d, "Invalid preview time: " + t);
    assert(
      typeof name === "string" && /^[^/\\]+\.png$/.test(name) && !seen.has(name),
      "Invalid or duplicate preview file: " + name,
    );
    seen.add(name);
  }
}
export function publication({ titles, description, tags }, chapters) {
  assert(
    titles.length === 3 && titles.every((s) => s.trim() && [...s].length <= 16 && !/[\r\n]/.test(s)),
    "Need 3 single-line titles, up to 16 characters",
  );
  assert(
    description.trim() &&
      tags.length >= 1 &&
      tags.length <= 5 &&
      tags.every((x) => /^[^#\s]+$/.test(x)) &&
      new Set(tags).size === tags.length,
    "Check description and tags",
  );
  const tagLine = tags.map((x) => "#" + x).join(" ");
  const times = chapters.map(
    ({ start, title }) =>
      [Math.floor(start / 60), start % 60].map((v) => String(v).padStart(2, "0")).join(":") + "  " + title,
  );
  const copy =
    [
      "## 3 个短标题（任选其一，均 ≤ 16 字）",
      titles.map((s, i) => i + 1 + ". " + s).join("\n"),
      "## 视频简介",
      description.trim(),
      tagLine,
      "## 章节",
      times.join("\n"),
      "## 话题标签（最多 5 个）",
      tagLine,
    ].join("\n\n") + "\n";
  // Keep literal underscores inside plain source URLs.
  const plain = copy.replace(/https?:\/\/[^\s]+/g, (url) => url.replaceAll("_", ""));
  assert(!/[*_\x60]|\]\(/.test(plain), "Remove Markdown formatting from publication copy");
  return copy;
}
