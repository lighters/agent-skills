// The narrow reader supplies its own copy above the crop.
const reader = document.getElementById("stage");
function portraitReader() {
  return reader && matchMedia("(max-aspect-ratio: 1/1)").matches;
}
if (reader) {
  const style = document.createElement("style");
  style.textContent =
    "body{background:#09192a;color:#fff6dc}small{color:#a3c3d3}button:hover,button:focus-visible{color:#ffd585}nav button::before{background:#587180}nav button[aria-current]::before{background:#ffd585} @media (max-aspect-ratio:1/1){#film{transform:translate(-70.4%,-50%)}}";
  document.head.append(style);
}
function hud(t) {
  if (portraitReader()) return;
  const { cues, end } = window.flightStory;
  const i = cues.findLastIndex((b) => b.at <= t),
    { at, tag, lines } = cues[i],
    until = cues[i + 1]?.at ?? end + 1;
  const a = (i ? e(t, at, at + 0.45) : 1) * (1 - e(t, until - 0.72, until - 0.08));
  group(105, 534, 1, 0, a, () => {
    tex(tag, 0, -180, 28, "#a3c3d3", sans, 500, "left");
    lines.forEach((s, j) =>
      fade(i ? e(t, at + j * 0.18, at + 0.56 + j * 0.18) : 1, () =>
        tex(s, 0, (j - 0.5) * 118, i ? 81 : 98, j ? glint : frost, serif, 650, "left"),
      ),
    );
  });
}
