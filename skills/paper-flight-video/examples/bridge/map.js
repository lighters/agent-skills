const P = [
    [900, 1250],
    [3170, 720],
  ],
  starts = [0, 11, 16];
const CAMERA_KEYFRAMES = [
  viewpoint(0, 0, 960, 555, 1.01, -0.05),
  viewpoint(5, 0, 960, 551, 1.13, 0.01),
  viewpoint(9.1, 0, 960, 558, 1.08, 0.03),
  viewpoint(12.95, 1, 1410, 525, 1.02, 0),
  viewpoint(16, 1, 1390, 510, 1.09, 0.03),
];
function world(t, cc) {
  group(960, 540, cc.z, cc.r, 1, () => {
    c.translate(-cc.x, -cc.y);
    fade(1 - e(Math.abs(t - starts[1]), 0.4, 1.65), () => ln(...P[0], ...P[1], red, 4, [16, 15]));
    group(...P[0], 1, 0, 1, () => river(t));
    group(...P[1], 1, 0, e(t, 12.2, 13.2), () => arrival(t - starts[1]));
  });
  flight(t, cc);
}
