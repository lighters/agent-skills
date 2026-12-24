function hud(t) {
  const { cues } = window.flightStory;
  cues.forEach(({ at, lines, tag }, i) => {
    const until = cues[i + 1]?.at ?? 26;
    const appear = i ? e(t, at, at + 0.6) : 1;
    group(110, 540, 1, 0, appear * (1 - e(t, until - 0.75, until - 0.1)), () => {
      const size = i ? 78 : 94, dy = size * 1.28;
      tex(tag, 0, -dy * (lines.length - 1) / 2 - 107, 28, muted, sans, 500, "left");
      lines.forEach((s, j) => fade(i ? e(t, at + 0.16 * j, at + 0.16 * j + 0.6) : 1, () =>
        tex(s, 0, (j - (lines.length - 1) / 2) * dy, size,
          i && j === lines.length - 1 ? green : ink, serif, 620, "left")));
    });
  });
}
