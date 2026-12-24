function lineOfText(s, x, y, z, k, f = serif, w = 750) {
  tex(s, x, y, z, k, f, w, "left");
}
function caps(s, x, y, col = red, size = 28) {
  tex(s, x, y, size, col, mono, 600, "left");
}
function label(t, beat) {
  let [a, b, side, s, u, sub, z, large = 0, tone = "red"] = beat,
    op = (a === 0 ? 1 : e(t, a, a + 0.43)) * (1 - e(t, b - 0.39, b));
  if (op < 0.001) return;
  let x = side === 0 ? 128 : 956;
  let two = e(t, a + (a === 0 ? 0 : 0.57), a + (a === 0 ? 0.01 : 1.25)),
    last = e(t, a + 1.52, a + 2.19);
  if (a === 0) two = 1;

  const emphasis = large > 0,
    n = large || z;
  fade(op, () => {
    if (side === 2) {
      tex(s, 960, 177 + (1 - op) * 15, 72, ink, serif, 800);
      fade(last, () => tex(u, 960, 914, 49, green, sans, 550));
      return;
    }
    const yy = emphasis ? 342 : 377,
      x1 = x + 14 * (1 - op);
    lineOfText(s, x1, yy, z, ink);
    fade(two, () =>
      lineOfText(
        u,
        x1,
        yy + (emphasis ? 190 : 1.365 * z) + (1 - two) * 24,
        n,
        tone === "green" ? green : red,
        serif,
        800,
      ),
    );
    let lineY = emphasis ? 684 : 631;
    ln(x1 + 3, lineY, x1 + 3 + 88 * e(t, a + 0.6, a + 1.52), lineY, orange, 5);
    fade(last, () => {
      let size = 47;
      if (sub.length > 19) size = 43;
      c.font = "520 " + size + "px " + sans;
      let wid = c.measureText(sub).width;
      if (wid > 805) size *= 805 / wid;
      lineOfText(sub, x1 + 2, lineY + 76 + (1 - last) * 13, size, muted, sans, 520);
    });
  });
}
