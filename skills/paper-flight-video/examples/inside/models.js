// A layered pocket watch. Heights in model space are projected along the view axis.
const teal = "#15574e",
  pine = "#103f3c",
  coal = "#172e2c",
  verm = "#cf4928",
  foil = "#b68240",
  cream = "#fffbee";
const gilt = ["#fee8ae", "#bd8749", "#f7d8a0", "#9a652f", "#f7d89a"],
  edge = ["#759483", "#275f51", "#103a34", "#267569", "#1a4941"];
const paperTone = ["#fffef6", "#fbf5e8", "#e5dec9"],
  ember = ["#ff9960", "#df592d", "#ac371d"];
const axis = (a, r) => [r * cos(a), r * sin(a)];
const shade = (r, pal) => grd(-r, -r, r, r, ...pal);
function lineR(a, i, j, col, w) {
  ln(...axis(a, i), ...axis(a, j), col, w);
}
function ring(x, y, r, w, col) {
  dot(x, y, r, null, col, w);
}
function disc(r, depth, pal = paperTone, side = "#b8a981") {
  ao(7, depth + 10, r * 1.33, r * 1.26, 0.34);
  dot(0, depth, r, side);
  dot(0, depth * 0.6, r, shade(r, [pal[1], side]));
  dot(0, 0, r, shade(r, pal), "#694b242b", 1.3);
  arc(0, 1.7, r - 2.4, 0.93 * Q, 1.88 * Q, "#fffbeaaf", 2);
}
function screw(x, y, r = 10, rot = 0) {
  group(x, y, 1, rot, 1, () => {
    dot(1, 2, r * 1.2, "#5d492d55");
    dot(0, 0, r, shade(r, gilt), "#78522b", r * 0.1);
    ln(-r * 0.67, 0, r * 0.67, 0, "#654622", r * 0.21);
    ln(-r * 0.62, r * 0.14, r * 0.62, r * 0.14, "#fff2bfba", r * 0.09);
  });
}
function pin(x, y, r, col = teal) {
  dot(x + 2, y + 4, r + 1, "#72512765");
  dot(x, y, r + 1, cream);
  dot(x, y, r - 1, col);
  dot(x - r * 0.25, y - r * 0.34, r * 0.29, "#fff9e787");
}
function ticks(r, n, big, sm, col, wide = 1.8) {
  for (let j = 0; j < n; j++)
    lineR((TAU * j) / n, r - (j % 5 ? sm : big), r, col, j % 5 ? wide * 2 : wide * 4);
}
const shapes = new Map();
function toothShape(n, r) {
  let key = n + "/" + r;
  if (shapes.has(key)) return shapes.get(key);
  const path = new Path2D(),
    step = TAU / n;
  for (let i = 0; i < n; i++) {
    for (let [u, v] of [
      [-0.5, -1],
      [-0.25, -1],
      [-0.15, 0.9],
      [0.15, 0.9],
      [0.25, -1],
    ]) {
      const [x, y] = axis((i + u) * step, r + (v * r * 1.22) / n);
      path.lineTo(x, y);
    }
  }
  path.closePath();
  path.moveTo(r * 0.73, 0);
  path.arc(0, 0, r * 0.73, 0, TAU, true);
  shapes.set(key, path);
  return path;
}
function gear(x, y, r, n, a, pal = gilt) {
  group(x, y, 1, 0, 1, () => {
    const path = toothShape(n, r);
    const steel = pal === gilt ? "#825c30" : pal === edge ? "#113932" : "#aaa08b";
    const f = shade(r, pal);
    ao(6, 14, r * 1.33, r * 1.33, 0.29);
    for (let j of [1, 0]) {
      group(0, j * r * 0.057, 1, a, 1, () => {
        const col = j ? steel : f;
        c.fillStyle = col;
        c.fill(path, "evenodd");
        c.lineWidth = r * 0.008;
        c.strokeStyle = j ? steel : "#745d322c";
        c.stroke(path);
        for (let i = 0; i < 6; i++) lineR((i * Q) / 3, r * 0.13, r * 0.79, col, r * 0.105);
        dot(0, 0, r * 0.28, col);
        if (!j) {
          ring(0, 0, r * 0.853, r * 0.011, "#fff6dd88");
          ring(0, 0, r * 0.76, r * 0.009, "#6c482b76");
          for (let i = 0; i < 6; i++) screw(...axis((i * Q) / 3, r * 0.824), r * 0.034, i);
        }
      });
    }
    dot(0, 0, r * 0.17, coal);
    screw(0, 0, r * 0.115, a);
  });
}
function needle(a, len, w, pal) {
  group(0, 0, 1, a, 1, () => {
    const pts = [
      [-len * 0.2, -w * 0.26],
      [len * 0.18, -w * 0.59],
      [len * 0.84, -w * 0.42],
      [len, 0],
      [len * 0.84, w * 0.42],
      [len * 0.18, w * 0.59],
      [-len * 0.2, w * 0.26],
    ];
    group(12, 16, 1, 0, 0.19, () => poly(pts, "#493112"));
    group(0, 6, 1, 0, 1, () => poly(pts, pal[2]));
    poly(pts, grd(0, -w * 0.56, 0, w * 0.55, ...pal));
    poly(
      [
        [0, 0],
        [len * 0.91, 0],
        [len * 0.17, -w * 0.5],
      ],
      "#fffedf3b",
    );
    if (w > 32) ln(len * 0.29, 0, len * 0.78, 0, "#fff5d0", w * 0.12);
    ring(-len * 0.197, 0, w * 0.48, w * 0.22, pal[1]);
  });
}
function casing() {
  ao(36, 155, 1500, 1416, 0.32);
  ao(10, 80, 1297, 1340, 0.25);
  group(0, -1360, 1, 0, 1, () => {
    for (const [d, col, r] of [
      [31, "#81582f", 37],
      [13, shade(170, gilt), 33],
      [0, shade(195, gilt), 32],
    ])
      ring(0, d, 177, r, col);
    arc(0, -1, 189, 3.25, 5.4, "#fff0b9", 5);
    rr(-55, 90, 110, 167, 8, shade(92, gilt));
    rr(-129, 118, 258, 143, 34, grd(-120, 0, 120, 0, ...gilt), "#966331", 5);
    for (let i = -106; i <= 106; i += 16) ln(i, 130, i, 246, "#76533494", 6);
    rr(-140, 223, 280, 47, 15, grd(-147, 0, 147, 0, ...gilt));
  });
  disc(1185, 105, gilt, "#8c6032");
  ring(0, 0, 1169, 12, "#f7d493");
  disc(1143, 28, edge, "#0f312e");
  ring(0, 0, 1127, 4, "#c6a562");
  for (let i = 0; i < 120; i++) lineR((i * TAU) / 120, 1093, 1107, "#fff4c059", 4);
  ring(0, 0, 1073, 38, shade(1090, gilt));
  ring(0, 0, 1051, 11, pine);
  for (let j = 0; j < 12; j++) screw(...axis((TAU * j) / 12, 1101), 14, j);
}
// The demonstration and the first automatic check advance different hands.
// Derive the face and the mechanism from this same state, even on a backward seek.
function watchState(t) {
  const ready = e(t, 0, 5),
    learned = e(t, 12, 15),
    checked = e(t, 19.5, 20.4);
  return {
    open: e(t, 6, 9.6) * (1 - e(t, 24.2, 27.3)),
    ready,
    learned,
    checked,
    connected: e(t, 15.55, 16.85),
    ticketX: -630 + 630 * e(t, 9.8, 12) + 630 * e(t, 16.85, 18.9),
    stamp: e(t, 18.8, 19.6) * (1 - e(t, 20.5, 21.6)),
    // Same final target. Angular distances are illustrative, not measured time.
    angles: [
      -2.76 + 0.23 * ready + 2.96 * checked,
      -2.5 + 1.57 * ready + 1.36 * learned,
      -2.26 + 2.69 * ready,
    ],
  };
}
function dial(t, state) {
  disc(1047, 15, paperTone, "#ac8a55");
  ring(0, 0, 1018, 3, foil);
  ticks(999, 120, 54, 22, "#9b8155", 1.6);
  for (let i = 0; i < 12; i++) {
    let a = (i * Q) / 6 - Q / 2;
    if (i % 3 === 0) tex(String(i || 12), ...axis(a, 851), 142, pine, display, 500);
    else
      group(...axis(a, 855), 1, a, 1, () => {
        bevel(-56, -14, 127, 28, 6, shade(56, gilt), 6, "#9e693f");
        rr(-47, -10, 95, 20, 3, teal);
      });
  }
  ring(0, 0, 744, 3, "#b5975a9c");
  ring(0, 0, 729, 2, "#ae925388");
  for (let j = 0; j < 60; j++) lineR((j * Q) / 30, 703, 716, "#82633291", 3.5);
  // A recessed window showing a running escapement.
  group(0, 476, 1, 0, 1, () => {
    dot(0, 0, 193, shade(190, gilt));
    dot(0, 0, 172, pine);
    ring(0, 0, 182, 4, cream);
    gear(-47, -13, 95, 24, t * 0.32);
    gear(87, 65, 60, 15, -t * 0.512 + 0.07, paperTone);
    arc(0, 0, 164, 2.2, 4.2, "#fff8d095", 4);
    for (let i = 0; i < 6; i++) screw(...axis((i * Q) / 3, 182), 6, i);
  });
  const [a, b, h] = state.angles;
  arc(0, 0, 680, a, b, "#b3985a88", 14);
  arc(0, 0, 680, b, h, "#d2573066", 14);
  for (const angle of [a, b, h]) pin(...axis(angle, 680), 13, verm);
  // Draw the shortest hand last as an inset so all three remain visible.
  needle(h, 876, 30, ember);
  needle(b, 691, 57, gilt);
  needle(a, 552, 87, edge);
  dot(3, 7, 96, "#5b4026");
  dot(0, 0, 95, shade(100, gilt));
  dot(0, 0, 70, pine);
  screw(0, 0, 47, t * 0.08);
}
function ticket(checked) {
  ao(5, 16, 202, 133, 0.37);
  bevel(-154, -97, 308, 194, 10, shade(150, paperTone), 9, "#b8a683");
  tex("PR 07", -124, -51, 38, coal, mono, 700, "left");
  for (const y of [-9, 20, 49]) ln(-122, y, y === 49 ? -55 : -25, y, "#ab9d84", 10);
  ln(1, -77, 1, 77, "#b2a58d", 3, [6, 9]);
  fade(checked, () => {
    ring(77, 0, 52, 7, teal);
    poly(
      [
        [50, 0],
        [71, 21],
        [104, -22],
      ],
      null,
      teal,
      12,
      false,
    );
  });
}
function mechanism(t, s) {
  dot(0, 0, 1045, shade(1060, paperTone));
  ring(0, 0, 1007, 6, foil);
  ticks(993, 120, 40, 15, foil);
  for (const [x, y, r, sign] of [
    [-335, -493, 127, 1],
    [-115, -558, 106, -1],
    [275, 490, 158, 1],
    [491, 550, 67, -1],
  ])
    gear(x, y, r, Math.round(r / 5), (sign * t * 18) / r);
  // Three windows on one rail. The changed state persists when the camera pulls back.
  [verm, foil, teal].forEach((col, i) => {
    const progress = [s.ready, s.learned, s.checked][i];
    group((i - 1) * 630, 0, 1, 0, 1, () => {
      disc(295, 18, gilt, "#855321");
      disc(275, 11, paperTone);
      ring(0, 0, 260, 10, "#dbcdb0");
      if (progress > 0) arc(0, 0, 260, -Q / 2, TAU * progress - Q / 2, col, 11);
      tex(["功能可用", "团队学会", "提交检查"][i], 0, 194, 43, pine, sans, 600);
      if (i === 0) gear(0, -127, 80, 20, t * 0.34, ember);
      if (i === 1) {
        // An open manual fills in as the walkthrough proceeds.
        for (const side of [-1, 1]) {
          group(side * 57, -116, 1, side * 0.13, 1, () => {
            bevel(-56, -66, 112, 132, 6, shade(68, gilt), 6, foil);
            rr(-49, -60, 98, 117, 4, cream);
            for (let j = 0; j < 4; j++) {
              const u = cl(8 * s.learned - j - (side > 0 ? 4 : 0));
              if (u > 0) ln(-34, -37 + 23 * j, -34 + 66 * u, -37 + 23 * j, foil, 7);
            }
          });
        }
      }
    });
  });
  // The missing links must seat before PR 07 can move to the stamp.
  function rail(a, b, y, color) {
    ln(a, y + 5, b, y + 5, "#7c5e39", 16);
    ln(a, y, b, y, color, 13);
    ln(a, y - 4, b, y - 4, cream, 4);
  }
  for (const y of [-42, 150]) {
    rail(-845, 209, y, "#ddbd85");
    rail(421, 845, y, "#ddbd85");
    const link = y + Math.sign(y) * 130 * (1 - s.connected);
    rail(209, 421, link, teal);
    for (const x of [209, 421]) {
      if (s.connected < 1) ln(x, link, x, y, "#9e764e", 3, [6, 7]);
      screw(x, link, 13, s.connected * Q);
    }
  }
  group(s.ticketX, 52, 1, 0, 1, () => ticket(s.checked));
  group(707, -90 + 142 * s.stamp, 1, 0, 1, () => {
    bevel(-37, -113, 74, 109, 25, shade(64, edge), 6, pine);
    bevel(-72, -48, 144, 80, 12, shade(70, gilt), 10, foil);
    rr(-63, 26, 126, 17, 4, pine);
  });
}
function pocketWatch(t, s) {
  casing();
  // The visible lip and hinge do not move when the face swings away.
  if (s.open > 0) mechanism(t, s);
  group(-1051, 0, 1, -3.05 * s.open, 1, () => {
    c.translate(1051, 0);
    dial(t, s);
  });
  screw(-1051, 0, 25, 0.57);
}
