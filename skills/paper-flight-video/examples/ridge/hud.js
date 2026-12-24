function hud(t) {
  // Only name a mark when the corresponding action can be seen.
  fade(1 - e(t, 19.9, 20.6), () => {
    for (const [at, x, label, mark] of [
      [7.9, 112, "智能体", () => pshape(0, 0, 0.097, -0.27, 0.1, 1, false)],
      [
        11.1,
        281,
        "死路",
        () => {
          for (const k of [1, -1]) ln(-8, 8 * k, 8, -8 * k, red, 3.4);
        },
      ],
      [13.3, 424, "研究者", () => dot(0, 0, 10, ink, milk, 2)],
      [14.4, 594, "可行路线", () => ln(-18, 0, 16, 0, green, 4)],
    ])
      group(x + 12, 746, 1, 0, e(t, at, at + 0.6), () => {
        mark();
        tex(label, 30, 0, 26, muted, sans, 450, "left");
      });
  });
  const cues = window.flightStory.cues;
  for (const [i, beat] of cues.entries()) {
    const age = t - beat.at,
      next = cues[i + 1]?.at ?? 30;
    const alpha = (i ? e(age, 0, 0.52) : 1) * (1 - e(t, next - 0.52, next));
    if (alpha <= 0) continue;
    const size = i === 0 ? 100 : i === 5 ? 84 : 69;
    group(107, 510 + (i ? 12 * (1 - e(age, 0, 0.78)) : 0), 1, 0, alpha, () => {
      tex(beat.tag, 0, -size - 64, 27, i === 5 ? green : "#665f54", sans, 450, "left");
      beat.lines.forEach((line, k) =>
        fade(i ? e(age, k * 0.25, k * 0.25 + 0.58) : 1, () => {
          tex(
            line,
            0,
            (k - 0.5) * size * 1.24,
            size,
            i === 5 && k === 0 ? green : "#20211e",
            serif,
            650,
            "left",
          );
        }),
      );
      if (beat.note) tex(beat.note, 0, size + 65, 33, "#494941", serif, 500, "left");
    });
  }
}
