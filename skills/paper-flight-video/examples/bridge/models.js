// Local time in seconds. Compress the bridge's 17 seconds of motion to ten.
function river(t) {
  drawBridge(c, Math.min(t * 1.7, 17));
}
function arrival(t) {
  const u = e(t, 0, 2);
  group(0, 6 * sin(t * 1.5), 1, -0.32 - 0.12 * u, 1, () => pshape(0, 0, 1.5 + 0.12 * u, 0, 0.4 * sin(t * 3)));
}
