const P = [
  [410, 1250],
  [2905, 805],
  [5400, 360],
  [4310, 1875],
  [3220, 3390],
  [2310, 2410],
  [1290, 2860],
  [1620, 1920],
];
const starts = [0, 16, 34, 65, 83, 98, 116, 145, 158];
const art = [
  drawPress,
  (t) => drawBridge(c, t),
  silicon,
  stack,
  calendar,
  (t) => drawPhone(c, t),
  soundMachine,
  antenna,
];
const CAMERA_KEYFRAMES = [
  viewpoint(0, 0, 1390, 506, 1.083, -0.03),
  viewpoint(4.6, 0, 1398, 519, 1.01, 0),
  viewpoint(11.2, 0, 1380, 542, 0.969, 0.035),
  viewpoint(14.2, 0, 1370, 496, 0.94, 0.028),
  viewpoint(17.9, 1, 960, 550, 1.03, -0.066),
  viewpoint(22.4, 1, 960, 549, 1.096, -0.024),
  viewpoint(27.5, 1, 960, 552, 1.17, 0.025),
  viewpoint(32, 1, 960, 547, 1.07, 0.04),
  viewpoint(36, 2, 513, 559, 0.94, -0.023),
  viewpoint(42.6, 2, 507, 583, 1.04, 0.045),
  viewpoint(47.9, 2, 503, 514, 1.02, 0.006),
  viewpoint(50.2, 2, 468, 544, 0.892, -0.063),
  viewpoint(56.9, 2, 485, 541, 0.913, -0.02),
  viewpoint(63.3, 2, 483, 529, 0.99, 0.044),
  viewpoint(66.9, 3, 1406, 566, 1.017, 0.021),
  viewpoint(72.5, 3, 1397, 552, 1.1, -0.02),
  viewpoint(81.25, 3, 1400, 541, 1.036, 0.04),
  viewpoint(84.75, 4, 492, 537, 1.01, -0.02),
  viewpoint(91.59, 4, 488, 520, 1.078, 0.028),
  viewpoint(96.1, 4, 515, 530, 1.02, 0),
  viewpoint(100, 5, 1404, 526, 1.067, 0.04),
  viewpoint(105.5, 5, 1403, 579, 1.128, -0.022),
  viewpoint(112, 5, 1419, 559, 1.015, 0.028),
  viewpoint(114.2, 5, 1404, 539, 1.01, 0.05),
  viewpoint(118.12, 6, 511, 488, 1.027, 0.03),
  viewpoint(124, 6, 490, 551, 1.04, 0.012),
  viewpoint(129, 6, 500, 522, 1.036, 0.055),
  viewpoint(133, 6, 492, 448, 1.081, 0.047),
  viewpoint(142.95, 6, 493, 445, 1.053, 0.058),
  viewpoint(146.91, 7, 1402, 565, 1.07, -0.04),
  viewpoint(153.5, 7, 1396, 543, 1.166, 0.017),
  viewpoint(156.56, 7, 1381, 535, 1.049, 0.02),
  [162.16, 2930, 1875, 0.297, 0],
  [166, 2930, 1875, 0.305, 0],
  [170, 2930, 1875, 0.32, 0],
  [180, 2930, 1875, 0.32, 0],
];
function folds(t, cc) {
  const A = P[0],
    B = P[2],
    C = P[4],
    D = P[5],
    E = P[6],
    F = P[7],
    fill = e(t, 161.86, 164.5),
    p = e(t, 164.5, 167.45),
    out = e(t, 166.69, 168.1);
  if (!fill) return;
  group(960, 540, cc.z, cc.r, fill * (1 - out), () => {
    c.translate(-cc.x, -cc.y);
    cast(19, 12 + 22 * p, 13 + 52 * p, 0.3, () => poly([A, B, C, D, E, F], milk));
    poly([A, B, F], grd(940, 1111, 1302, 2102, "#fffef3", "#efd4a3"));
    poly([B, E, F], grd(1400, 1450, 2391, 2980, "#b23412", "#8c290f"));
    poly([B, D, E], grd(1563, 2340, 2210, 2750, "#922913", "#d04417"));
    poly([B, C, D], grd(2344, 1785, 3661, 2952, "#ff8b42", "#e74c1d", "#b33316"));
    for (let a of [A, F, D, C]) ln(...a, ...B, "#fff6dc", 8);
  });
}
function flyout(t, cc) {
  let v = e(t, 166.69, 168.1),
    launch = cut(t, 168, 171.15),
    m = e(t, 166.7, 168.84);
  if (v <= 0 || t > 171.15) return;
  let a1 = -0.48;
  let sc = cc.z;
  group(
    960 + 1107 * launch,
    540 - 880 * launch,
    1 - 0.58 * m - 0.24 * launch,
    -0.065 * m + 0.2 * launch,
    v,
    () => {
      let targets = [
        [-850, -610],
        [0, 0],
        [909, 0],
        [0, 0],
        [-867, 628],
        [-268, 100],
        [-497, 340],
        [-373, -60],
      ];
      let pts = P.map(([x, y], i) => [
        mix((x - cc.x) * sc, (cos(a1) * targets[i][0] - sin(a1) * targets[i][1]) * 0.92, m),
        mix((y - cc.y) * sc, (sin(a1) * targets[i][0] + cos(a1) * targets[i][1]) * 0.92, m),
      ]);
      let [A, zero, B, z, C, D, E, F] = pts;
      ao(0, 149, 789, 211, 0.29, -0.25);
      poly([A, B, F], grd(-610, -550, -321, 240, "#fffef7", "#feeecd", "#d7a472"), "#ca9b6e", 2);
      poly([B, E, F], "#942c13");
      poly([B, D, E], "#af3510");
      poly([B, C, D], grd(-272, 48, 73, 626, "#ff9947", "#ec5522", "#b02e0c"));
      for (let a of [A, F, D]) ln(...a, ...B, "#fff2cf", 5);
    },
  );
}
function world(t, cc) {
  const gone = e(t, 164.89, 166.92),
    wide = e(t, 156.9, 161.4);
  folds(t, cc);
  group(960, 540, cc.z, cc.r, 1 - gone, () => {
    c.translate(-cc.x, -cc.y);

    let air = 0;
    for (let n = 1; n < 8; n++) air = Math.max(air, 1 - e(Math.abs(t - starts[n]), 0.33, 1.92));
    fade(0.76 * Math.max(air, wide), () => {
      for (let j = 0; j < 8; j++) {
        let x = P[j],
          y = P[(j + 1) % 8];
        ln(...x, ...y, red, 5, [19, 18]);
      }
      for (let j = 5; j <= 7; j++) ln(...P[j], ...P[2], "#196050", 4, [20, 18]);
    });
    for (let i = 0; i < 8; i++) {
      let [x, y] = P[i],
        dt = t - starts[i],
        base = Math.min(
          e(t, starts[i] - 2.16, starts[i] - 0.36),
          1 - e(t, starts[i + 1] + 0.35, starts[i + 1] + 2.01),
        );
      if (i === 0 && t < 4) base = 1;
      let alpha = Math.max(wide, base);
      if (alpha < 0.001) continue;
      let sc = 1 - 0.23 * wide;
      group(x, y, sc, 0, alpha, () => {
        if (i !== 1 && i !== 2 && i !== 0)
          for (let j = 0; j < 80; j++) {
            let ang = (j * TAU) / 80,
              rad = 413;
            group(0, 0, 1, ang, 0.39, () =>
              ln(
                0,
                -rad,
                0,
                -rad - (j % 10 === 0 ? 20 : j % 5 === 0 ? 12 : 5),
                j % 10 === 0 ? red : fine,
                j % 10 === 0 ? 2.35 : 1.36,
              ),
            );
          }
        let time = Math.max(0, dt);
        if (wide > 0 && i !== 7) time = [16, 17, 29, 16, 14, 17, 28][i];
        art[i](time);
      });
    }
  });
  flight(t, cc);
  flyout(t, cc);
}
