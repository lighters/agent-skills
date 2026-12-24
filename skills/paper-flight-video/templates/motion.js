// One continuous path in absolute seconds. Each column has its own monotone
// cubic Hermite tangents. Zoom travels in log space, angles in unwrapped radians.
function makeFlightCamera(keys, { peaks = [], fps = 30 } = {}) {
  if (keys.length < 2 || keys[0][0] !== 0 || !Number.isFinite(fps) || fps <= 0)
    throw Error("Need at least two camera keys starting at 0 and a positive fps");
  const end = keys.at(-1)[0];
  if (peaks.some((t) => !Number.isFinite(t) || t < 0 || t > end)) throw Error("Invalid shutter peak");
  const rows = keys.map((k, i) => {
    if (k.length !== 8 || !k.every(Number.isFinite) || k[3] <= 0 || k[5] <= 0 ||
        (i && k[0] <= keys[i - 1][0]))
      throw Error("Invalid camera key at index " + i);
    return k.map((v, j) => j === 3 ? Math.log(v) : v);
  });
  const slopes = rows.slice(1).map((b, i) => b.map((v, j) => (v - rows[i][j]) / (b[0] - rows[i][0])));
  const tangents = rows.map((row, i) => row.map((_, j) => {
    const a = slopes[i - 1]?.[j] ?? 0, b = slopes[i]?.[j] ?? 0;
    return a * b <= 0 ? 0 : 2 * a * b / (a + b);
  }));
  function sample(t) {
    const i = Math.max(0, Math.min(rows.length - 2, rows.findLastIndex(k => k[0] <= t)));
    const a = rows[i], b = rows[i + 1], span = b[0] - a[0];
    const u = Math.min(1, Math.max(0, (t - a[0]) / span));
    const [, x, y, logZ, r, tilt, sx, sy] = a.map((v, j) =>
      v + (b[j] - v) * u * u * (3 - 2 * u) +
      span * u * (1 - u) * ((1 - u) * tangents[i][j] - u * tangents[i + 1][j]));
    const z = Math.exp(logZ), co = Math.cos(r), si = Math.sin(r);
    return {
      x, y, z, r, tilt, sx, sy,
      project(X, Y) {
        const dx = X - x, dy = (Y - y) * tilt;
        return [sx + z * (co * dx - si * dy), sy + z * (si * dx + co * dy)];
      },
      draw(ctx, paintWorld) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(r);
        ctx.scale(z, z * tilt);
        ctx.translate(-x, -y);
        try { paintWorld(); } finally { ctx.restore(); }
      },
    };
  }
  sample.keys = keys;
  sample.shutter = (t) => {
    const distance = peaks.reduce((d, p) => Math.min(d, Math.abs(t - p)), Infinity);
    const u = Math.min(1, Math.max(0, (2.52 - distance) / 1.6));
    return Math.max(0, Math.min(t, end - t, 0.114 * u * u * (3 - 2 * u) / fps));
  };
  return sample;
}
