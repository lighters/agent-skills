function hud(t) {
  const { cues, end } = window.flightStory;
  cues.forEach(({ at, lines, tag }, i) => {
    const until = cues[i + 1]?.at ?? end + 1;
    const opacity = (i ? e(t, at, at + 0.52) : 1) * (1 - e(t, until - 0.8, until - 0.15));
    group(105, 528, 1, 0, opacity, () => {
      tex(tag, 0, -196, 28, muted, sans, 500, "left");
      lines.forEach((line, j) =>
        fade(i ? e(t, at + j * 0.15, at + 0.6 + j * 0.15) : 1, () => {
          tex(line, 0, (j - 0.5) * 111, i ? 78 : 94, j ? green : ink, serif, 620, "left");
        }),
      );
      if (i === 0 || i === 4) {
        ["功能", "理解", "使用"].forEach((label, k) => {
          const color = [verm, "#916421", teal][k];
          dot(10 + k * 154, 185, 9, color);
          tex(label, 36 + k * 154, 185, 34, color, sans, 550, "left");
        });
      }
    });
  });
}
