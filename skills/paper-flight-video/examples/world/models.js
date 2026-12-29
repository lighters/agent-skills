// A winter port built in one globe. Units are local to the glass radius (560).
const night = "#09192a",
  coal = "#10273b",
  frost = "#fff6dc",
  rust = "#bb4937",
  glint = "#ffd585";
const rng = rnd(1266),
  series = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const stars = series(405, (i) => [rng() * 1130 - 565, rng() * 695 - 565, 0.35 + 1.7 * rng(), rng() * 6.28]);
const flakes = series(462, (i) => [rng(), rng(), rng(), rng()]);
const ripples = series(268, (i) => [rng() * 1150 - 575, 172 + rng() * 282, 4 + rng() * 57, rng() * TAU]);
const lights = series(78, (i) => [rng(), rng(), rng(), rng()]);
function halo(x, y, r, color = "#ffae41", a = 0.55) {
  if (a <= 0) return;
  fade(a, () => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(0.22, color + "8a");
    g.addColorStop(0.55, color + "32");
    g.addColorStop(1, color + "00");
    dot(x, y, r, g);
  });
}
function twinkle(x, y, r, col = frost) {
  poly(
    [
      [x, y - r],
      [x + 0.16 * r, y - 0.2 * r],
      [x + 0.78 * r, y],
      [x + 0.16 * r, y + 0.2 * r],
      [x, y + r],
      [x - 0.16 * r, y + 0.2 * r],
      [x - 0.78 * r, y],
      [x - 0.16 * r, y - 0.2 * r],
    ],
    col,
  );
}
function ring(x, y, r, col, d) {
  dot(x, y, r, null, col, d);
}
function sheetEdge(d, fill, h = 4, edge = "#0a2039", rim = "#fff7d796") {
  group(1, h, 1, 0, 1, () => path(d, edge));
  path(d, fill, rim, 0.8);
}
function outer(t) {
  const bg = grd(0, 0, 0, H, "#0a1727", "#11283a", "#173244", "#0c1e30");
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);
  const cx = W > H ? 1355 : 540,
    cy = W > H ? 490 : 540;
  halo(cx, cy, 830, "#417286", 0.68);
  for (const [u, v, k, a] of lights) {
    const x = u * W,
      y = H * v;
    if (W > H && x < 860 && y > 215 && y < 830) continue;
    fade(0.19 + 0.15 * sin(t * 0.38 + a * 7), () => {
      if (a > 0.93) twinkle(x, y, 2 + 6 * k);
      else dot(x, y, 0.6 + 1.5 * k, "#d7e6da");
    });
  }
}
function foot() {
  el(0, 589, 471, 41, "#02091757");
  el(0, 587, 402, 26, "#01091985");
  const brass = grd(
    -380,
    0,
    380,
    0,
    "#5c3327",
    "#c2864a",
    "#fcd997",
    "#b57d40",
    "#794126",
    "#fac679",
    "#52291e",
  );
  const base = grd(-390, 0, 390, 0, "#08141a", "#27505e", "#1b4551", "#0e2836", "#102738", "#081629");
  for (let [w, y, h, b] of [
    [402, 561, 30, brass],
    [386, 542, 34, base],
    [370, 454, 99, base],
    [393, 432, 35, brass],
    [387, 420, 25, base],
    [375, 414, 12, brass],
  ]) {
    rr(-w, y, w * 2, h, Math.min(h / 2, 16), b, "#081e2a", 2);
    ln(-w + 7, y + 3, w - 7, y + 3, "#fff5cd87", 2);
  }
  for (const y of [475, 484, 533, 542]) ln(-368, y, 368, y, brass, 2);
  for (let i = -12; i <= 12; i++) {
    const x = i * 28.8;
    if (i % 3 === 0) twinkle(x, 508, 13, brass);
    else
      poly(
        [
          [x, 501],
          [x + 4, 508],
          [x, 515],
          [x - 4, 508],
        ],
        brass,
      );
  }
}
function glass(t, z) {
  const amount = 1 - e(z, 0.9, 2.1);
  if (amount <= 0) return;
  fade(amount, () => {
    const g = c.createRadialGradient(8, -9, 350, 0, 0, 560);
    for (let [s, v] of [
      [0, "#b5f3ff00"],
      [0.72, "#dcfdff07"],
      [0.92, "#9ccde350"],
      [0.97, "#cfffff8f"],
      [0.986, "#648da59c"],
      [1, "#c9faff86"],
    ])
      g.addColorStop(s, v);
    dot(0, 0, 560, g);
    ring(0, 0, 557, "#deffffb8", 2);
    ring(0, 0, 545, "#f0ffff53", 1.8);
    const line = grd(-480, -380, 37, -200, "#faffff04", "#ffffff85", "#fffefe00");
    path("M-517 -117 C-491 -327 -271 -547 -12 -529 C-250 -478 -396 -357 -517 -117Z", line);
    arc(0, 0, 531, 3.67, 4.02, "#ffffffa6", 4);
    arc(0, 0, 538, 4.82, 5.34, "#f2feff8d", 4);
    arc(0, 0, 548, -0.59, 0.16, "#dfffff88", 3);
    group(466, -195, 1, -0.42, 0.22, () => {
      el(0, 0, 19, 87, "#fffaff");
      el(14, 106, 9, 16, "#fffaff");
    });
    halo(-376, -407, 81, "#defaff", 0.5);
    twinkle(-376, -407, 10, "#f9ffff");
  });
}
function snow(t, z) {
  const v = 0.48 + 0.52 * (1 - e(z, 3, 7));
  for (const [i, j, k, a] of flakes) {
    const y = ((j * 1160 + t * (5 + k * 12)) % 1160) - 580,
      x = i * 1140 - 570 + 10 * sin(a * 7 + t * 0.58 + y * 0.02) + y * 0.025;
    if (y > 390 || x * x + y * y > 551 * 551) continue;
    dot(x, y, (0.48 + 2.05 * k * k) * v, k > 0.8 ? "#fff9daba" : "#f4ffff74");
  }
}
function sky(t, cc) {
  c.fillStyle = grd(0, -540, 0, 180, "#0c203a", "#124259", "#376976", "#89a8a1", "#f7c491");
  c.fillRect(-600, -590, 1200, 970);
  const par = e(cc.z, 1, 3);
  group(par * cc.x * 0.052, par * cc.y * 0.041, 1, 0, 1, () => {
    for (const [x, y, k, a] of stars) {
      dot(x, y, k * (0.78 + 0.22 * sin(t * 0.75 + a)), "#faebc791");
      if (k > 1.92) twinkle(x, y, k * (2.4 + 0.6 * sin(t + a)), "#fce5a7");
    }
    group(54, -327, 1, -0.36, 1, () => {
      halo(0, 0, 161, "#ffdc9a", 0.43);
      path(
        "M24 -56 A62 62 0 1 0 44 45 A56 56 0 0 1 24 -56Z",
        grd(0, -59, 0, 60, "#fffce4", "#ffc56f"),
        "#fff3cf",
        1.5,
      );
      twinkle(31, -19, 8);
    });
  });
  const drift = sin(t * 0.042) * 13;
  group(drift + cc.x * 0.036, cc.y * 0.032, 1, 0, 1, () => {
    sheetEdge(
      "M-700 213 L-700 -101 L-536 -177 L-501 -140 L-372 -219 L-346 -195 L-204 -127 L-131 -168 L-9 -100 L106 -164 L164 -128 L360 -219 L390 -192 L490 -133 L592 -197 L700 -181 L700 234Z",
      grd(0, -212, 0, 170, "#9dbec1", "#5b8393", "#426478"),
      7,
      "#123650",
    );
    path(
      "M-445 -174 L-372 -219 L-332 -188 L-358 -195 L-347 -180 L-372 -201 L-409 -170 L-392 -190 Z M286 -184 L360 -219 L416 -177 L370 -199 L375 -190 L351 -205Z",
      "#e8e9d7",
    );
  });
  sheetEdge(
    "M-607 182 L-622 -103 Q-535 -197 -397 -94 Q-335 -151 -223 -110 L-146 -92 L-57 -123 L58 -47 L268 -82 L339 -126 L460 -97 L585 -145 L621 242Z",
    grd(0, -150, 0, 160, "#598298", "#1c4159"),
    6,
  );
}
function pine(x, y, h, b = "#143944", ice = true) {
  group(x, y, h / 100, 0, 1, () => {
    rr(-2, -48, 4, 48, 1, "#61493c");
    const d =
      "M0 -100 L16 -64 L9 -66 L22 -42 L14 -44 L29 -13 L0 -8 L-29 -13 L-14 -44 L-21 -42 L-9 -66 L-15 -64Z";
    group(3, 3, 1, 0, 0.32, () => path(d, "#081b2c"));
    path(d, b);
    path("M0 -100 L16 -64 L9 -66 L22 -42 L14 -44 L29 -13 L0 -8Z", "#071d2b6f");
    if (ice)
      path(
        "M0 -100 L12 -73 L1 -82 L-11 -73Z M-10 -63 L-3 -65 L-3 -60 L-18 -49Z M-15 -42 L-5 -44 L-22 -25Z M11 -44 L14 -44 L25 -21 Z",
        "#e6efe8",
      );
  });
}
function windowLight(x, y, w, h, p) {
  rr(x - w * 0.5 - 1, y - h * 0.5 - 1, w + 2, h + 2, 1, "#4d3633");
  rr(x - w * 0.5, y - h * 0.5, w, h, 0.5, "#234353");
  fade(p, () => {
    halo(x, y, w * 2.8, "#ffd364", 0.68);
    rr(x - w * 0.5, y - h * 0.5, w, h, 0.5, grd(x, y - h / 2, x, y + h / 2, "#fffad2", "#ffc05a"));
  });
  ln(x, y - h / 2, x, y + h / 2, "#644735", w * 0.095);
  ln(x - w / 2, y - 1, x + w / 2, y - 1, "#644735", w * 0.078);
  ln(x - w / 2 - 1, y + h / 2 + 1, x + w / 2 + 1, y + h / 2 + 1, frost, 1.4);
}
function house(x, y, s, p, col = "#f3b96c", roof = rust) {
  group(x, y, s, 0, 1, () => {
    el(0, 3, 62, 9, "#24445c57");
    rr(9, -91, 12, 39, 0.6, "#7c4234");
    rr(7, -92, 16, 5, 1, frost);
    poly(
      [
        [-49, 0],
        [-49, -52],
        [3, -52],
        [48, -38],
        [48, 0],
      ],
      "#956849",
    );
    poly(
      [
        [-1, 0],
        [-1, -51],
        [48, -51],
        [48, 0],
      ],
      "#755144",
    );
    for (let i = 0; i < 7; i++) ln(-47, -4 - i * 6, 47, -4 - i * 6, "#4d2e2939", 0.9);
    sheetEdge("M-49 0V-48 L-20 -87 L10 -48 V0Z", col, 1.6, "#6c3a2e");
    sheetEdge("M-56 -47 L-21 -92 L21 -92 L57 -46 L9 -46 L-20 -80 L-48 -46Z", roof, 4, "#522d2a");
    path(
      "M-58 -47 L-22 -94 Q-11 -98 22 -94 L58 -46 Q37 -50 22 -47 Q15 -56 5 -58 L-20 -87 L-53 -44 Z",
      grd(0, -93, 0, -46, "#ffffef", "#c8dadd"),
    );
    rr(-30, -31, 19, 31, 1, "#244652");
    dot(-15, -13, 1.25, "#ffdd8a");
    windowLight(-20, -52, 12, 14, p);
    windowLight(24, -23, 12, 16, p);
    windowLight(40, -23, 9, 16, p);
    windowLight(-39, -21, 9, 14, p);
    for (const i of [0, 1, 2]) ln(-30 - i * 2, i * 2, -10 + i * 2, i * 2, "#efeadd", 1.7);
  });
}
function steeple(t) {
  group(-170, -8, 1, 0, 1, () => {
    house(33, 10, 0.84, 0.4 + 0.6 * e(t, 10, 13), "#ece2c5", "#213c4b");
    sheetEdge("M-25 0 V-96 H18 V0Z", "#f7e8ce", 3);
    rr(4, -96, 14, 95, 1, "#aba087");
    poly(
      [
        [-32, -94],
        [-4, -181],
        [25, -94],
      ],
      "#183748",
    );
    poly(
      [
        [-4, -181],
        [25, -94],
        [-5, -94],
      ],
      "#0b2437",
    );
    ln(-4, -197, -4, -175, "#f4d28c", 2);
    dot(-4, -180, 4, "#ffc65c");
    for (let x of [-15, -3, 10]) windowLight(x, -74, 7, 19, 1);
    dot(-8, -39, 11, coal);
    ring(-8, -39, 10, glint, 1.2);
    ln(-8, -45, -8, -39, glint, 1.2);
    ln(-8, -39, -3, -36, glint, 1.2);
    twinkle(-4, -198, 5 + e(t, 21, 25) * 5);
    halo(-4, -198, 32, "#ffde88", 0.3 + 0.4 * e(t, 21, 25));
  });
}
function figure(x, y, s, coat, dir, step, carry = 0) {
  group(x, y, s, 0, 1, () => {
    el(0, 0, 10, 1.8, "#29455d6e");
    for (const k of [-1, 1]) {
      ln(0, -13, k * step, -2, coal, 3.7);
      ln(k * step, -2, k * step + 2, -2, coal, 3.7);
    }
    poly(
      [
        [-4, -32],
        [5, -32],
        [9, -10],
        [-10, -10],
      ],
      coat,
      coal,
      0.64,
    );
    poly(
      [
        [-5, -31],
        [-1, -31],
        [0, -11],
        [-10, -11],
      ],
      "#07213b39",
    );
    c.scale(dir >= 0 ? 1 : -1, 1);
    dot(1, -36, 6.6, "#e3a16b");
    path("M-6 -35 Q-9 -46 1 -45 Q8 -44 8 -37Z", coal);
    dot(0, -45, 2.3, frost);
    ln(-7, -37, 8, -39, frost, 2.8);
    dot(5, -35, 1, coal);
    ln(-6, -30, 6, -30, glint, 3);
    ln(-5, -30, -14, -26, glint, 2.7);
    c.scale(0.65 + 0.35 * Math.abs(dir), 1);
    ln(0, -26, 11, -21, coat, 5.5);
    dot(12, -21, 2.5, coal);
    if (carry > 0)
      fade(carry, () => {
        ring(13, -18, 3, coal, 0.7);
        rr(9, -17, 8, 10, 1, "#713620");
        rr(10, -16, 6, 7, 0.6, "#ffffb9");
        halo(13, -12, 24, "#ffae28", 0.85);
        dot(13, -12, 2.8, frost);
      });
  });
}
function shore(t) {
  sheetEdge(
    "M-640 186 L-613 -92 Q-445 -160 -303 -67 Q-240 -88 -172 -42 Q-61 -2 59 23 Q166 64 423 -89 L643 -124 V213Z",
    grd(0, -88, 0, 130, "#346371", "#102e42"),
    5,
  );
  for (let j = 0; j < 47; j++) {
    const x = -550 + 23 * j;
    pine(x, 27 + 58 * cos(x * 0.009), 45 + 24 * (sin(6.7 * j) + 1), "#204755", false);
  }
  sheetEdge(
    "M-575 179 L-568 30 Q-451 -45 -375 -1 Q-240 -45 -156 -10 Q-63 -17 39 71 L139 96 L578 -47 L587 205Z",
    grd(0, -31, 0, 125, "#fff1d3", "#97b5c0", "#41647b"),
    5,
  );
  for (const [x, y, s, lit] of [
    [-440, 47, 0.6, 0.7],
    [-373, 27, 0.58, 0.3],
    [-300, 22, 0.64, 0.15],
    [-246, 20, 0.51, 0.1],
    [-63, 45, 0.64, 0.35],
    [0, 87, 0.79, 0.15],
    [54, 99, 0.46, 0.37],
  ]) {
    house(
      x,
      y,
      s,
      lit + (1 - lit) * e(t, 23 + (x + 400) * 0.009, 26 + (x + 400) * 0.009),
      "#f6e4c5",
      x % 3 ? "#3f6268" : rust,
    );
  }
  steeple(t);
  for (let [x, y, h] of [
    [-392, 49, 152],
    [-247, 51, 130],
    [-213, 30, 108],
    [-81, 67, 111],
    [-38, 85, 102],
    [46, 116, 115],
    [76, 111, 94],
  ])
    pine(x, y, h);
  sheetEdge(
    "M-637 196 V102 Q-387 8 -280 66 Q-179 13 -22 97 Q21 124 138 97 L609 3 V194Z",
    grd(0, 69, 0, 188, "#e4ebde", "#98b5bd", "#6c94a4"),
    4,
  );
  house(-301, 106, 1.07, 0.46 + 0.54 * e(t, 2, 5), "#c9573d", "#713531");
  house(-117, 101, 0.86, e(t, 9, 12), "#f3bf75", "#315563");
  house(-32, 119, 0.74, e(t, 12, 15), "#e4dfc6");
  pine(-401, 133, 195);
  pine(-367, 137, 114);
  pine(-52, 128, 100);
  sheetEdge(
    "M-633 178 Q-502 63 -362 109 Q-282 95 -225 119 Q-119 88 -59 114 Q14 104 105 132 L130 162 L-20 193 Q-196 218 -270 194 L-650 215Z",
    grd(0, 108, 0, 204, "#f7f0db", "#bfd3d0", "#85a6b5"),
    7,
    "#162e46",
  );
  path("M-350 139 Q-264 107 -208 127 Q-159 135 -114 110 Q-142 147 -207 136 Q-277 123 -350 139", "#e5c695");
  for (let x = -325; x < -52; x += 13) ln(x, 158 + sin(x) * 3, x + 6, 158 + sin(x) * 3, "#aac1c4", 1.4);
  const u = e(t, 3, 8),
    v = e(t, 4, 8),
    w = e(t, 10, 14);
  const a = -308 + 85 * u - 85 * w,
    b = -114 - 83 * v + 83 * w;
  for (let [x, q, col, di, lit] of [
    [a, u, rust, 1, e(t, 2, 5)],
    [b, v, "#184458", -1, e(t, 8, 9.2)],
  ]) {
    const y = 117 + 14 * cl(1 - Math.abs(x + 210) / 101);
    const phase = sin(x * 0.52) * sin(Q * (q - w));
    if (lit) halo(x + di * 10, y, 38, "#ffbd4f", 0.58 * lit);
    figure(x, y + Math.abs(phase), 0.82, col, di * (1 - 2 * e(t, 9.65, 10)), 3 + phase * 2, lit);
  }
}
function cone(x, y, a, d, w, al) {
  group(x, y, 1, a, al, () => {
    const fill = grd(0, 0, d, 0, "#fff5ad", "#ffdc7981", "#ffeabb00");
    poly(
      [
        [0, -3],
        [d, -w],
        [d, w],
        [0, 3],
      ],
      fill,
    );
    for (const end of [-w * 0.91, w * 0.9, w * 0.21]) ln(0, 0, d, end, fill, 0.78);
  });
}
function ocean(t) {
  sheetEdge(
    "M-620 194 Q-487 160 -355 185 T-101 183 T161 175 L613 167 V640 H-610Z",
    grd(0, 187, 0, 514, "#456d81", "#1f5166", "#113551", "#0a2038"),
    5,
  );
  for (const [x, y, u, k] of ripples) {
    const q = x + 5 * sin(t * 0.34 + k);
    ln(q, y, q + u, y, "#a6e0dc32", 0.45 + k * 0.22);
  }
  for (let i = 0; i < 51; i++) {
    const x = 222 - 0.2 * i + sin(i * 15.43 + t * 0.54) * (3 + i * 0.8),
      y = 179 + 4.5 * i;
    ln(x - i * 0.3, y, x + i * 0.4, y, "#ffdc815e", 1.3);
  }
  for (let i = 0; i < 7; i++) {
    const y = 246 + i * 39;
    for (let j = 0; j < 6; j++) {
      const x = -610 + j * 220 + (i % 2) * 92 + 9 * sin(t * 0.56 + i + j);
      group(x, y + 2 * sin(t * 0.72 + i), 1, 0, 0.53, () =>
        path("M0 0 Q36 -13 70 -4 T140 -2 Q115 6 70 -1 T0 0", "#b6cfce"),
      );
    }
  }
}
// Geography persists across captions. The skiff is already here in frame zero.
function harborState(t) {
  const approach = e(t, 8, 13),
    turn = e(t, 15.5, 19),
    drop = e(t, 20, 23),
    tow = e(t, 23.6, 28.5);
  const left = -314 + 142 * approach + 42 * tow,
    right = 204 - 148 * approach + 227 * tow;
  const tiny = -46 + tow * 203,
    ty = 332 - 54 * tow + 2 * sin(t * 1.6),
    bx = right - 53,
    by = 260 + sin(t * 0.87 + 2) * 3;
  const lifex = bx + (tiny + 23 - bx) * drop,
    lifey = mix(by, ty - 9, drop) - 49 * sin(drop * Q);
  return { left, right, tiny, ty, bx, by, lifex, lifey, turn, drop, tow };
}
function rescue(t) {
  const { left, right, tiny, ty, bx, by, lifex, lifey, turn, drop, tow } = harborState(t);
  for (const [x, d, body, i] of [
    [left, 1, "#b54037", 0],
    [right, -1, "#1f6671", 1],
  ]) {
    const y = 260 + sin(t * 0.87 + i * 2) * 3;
    group(x, y, 1, 0.032 * sin(t * 1.33 + i), 1, () => {
      c.scale(d, 1);
      el(0, 5, 77, 6, "#071b3099");
      el(1, 4, 61, 3, "#daefe7ab");
      ln(-11, -19, -11, -105, frost, 2.2);
      poly(
        [
          [-11, -105],
          [-44, -95 + sin(t * 3) * 2],
          [-11, -88],
        ],
        body,
      );
      ln(-11, -89, -60, -27, "#e5ebd4", 0.78);
      ln(-11, -79, 50, -23, "#dbdfcd", 0.7);
      rr(-37, -54, 60, 30, 3, "#dfcea9");
      rr(-42, -59, 69, 6, 1, coal);
      for (let j = -30; j < 19; j += 17) windowLight(j, -41, 12, 14, 0.9);
      sheetEdge("M-68 -29 L28 -26 L71 -37 L45 0 L-51 0Z", body, 3, coal);
      ln(-65, -25, 64, -30, frost, 2.8);
      for (const a of [-37, -12, 15, 38]) dot(a, -15, 4, coal, frost, 1);
      rr(26, -49, 13, 17, 3, "#0a263a");
      // Both observers choose the same target. Account for the mirrored boat.
      const bearing = Math.atan2(ty - 16 - y + 39, d * (tiny - x) - 38);
      const ang = mix(0.04 * sin(t * 0.75), bearing, turn);
      cone(38, -39, ang, 201, 41, (0.76 + 0.14 * sin(t)) * e(t, 9, 12) * (1 - 0.82 * tow));
      dot(39, -39, 5, "#fffaaf");
      halo(39, -39, 31, "#ffc055", 0.77);
    });
  }
  if (drop > 0) {
    c.beginPath();
    c.moveTo(bx, by - 14);
    c.quadraticCurveTo((bx + lifex) / 2 + 8, (by + lifey) / 2 + 24 * (1 - tow), lifex, lifey);
    paint(null, "#ffeac1", 1.65);
  }
  group(tiny, ty, 1, -0.085 * sin(t * 1.7), 0.46 + 0.54 * turn, () => {
    el(0, 1, 38, 4, "#062239");
    figure(-4, -10, 0.7, rust, 1, 2);
    poly(
      [
        [-35, -17],
        [37, -17],
        [20, 0],
        [-25, 0],
      ],
      "#9c613a",
      frost,
      1.5,
    );
    ln(-29, -11, 30, -11, "#f1c674", 2);
  });
  group(lifex, lifey, 1, t * 0.7 - drop * 3, 1, () => {
    ring(0, 0, 11, "#74250f", 7);
    ring(0, 0, 11, "#fff6df", 6);
    for (let i = 0; i < 4; i++) arc(0, 0, 11, (i * Q) / 2, (i * Q) / 2 + 0.57, "#d1492a", 6);
  });
}
function beacon(t) {
  const dx = 206,
    yy = -192;
  const beamAngle = Q - 0.24 + 0.16 * sin(t * 0.4) - 0.88 * e(t, 23, 29);
  const expanded = e(t, 23, 29);
  // Layered dark promontory with a snowy lip and a landing.
  sheetEdge(
    "M83 129 L127 105 L221 80 L389 44 L588 -22 V211 L336 222 L262 202 L186 207 L92 179Z",
    grd(0, 56, 0, 219, "#426273", "#142e42"),
    4,
  );
  for (let j = 0; j < 11; j++) {
    const x = 100 + j * 37;
    poly(
      [
        [x, 142 - j * 4],
        [x + 36, 130 - j * 4],
        [x + 21, 180 + j * 3],
        [x - 6, 187 + j * 1.5],
      ],
      j % 2 ? "#264961" : "#19364b",
    );
  }
  path(
    "M59 149 Q130 98 208 101 Q292 114 356 54 L578 -52 V81 Q387 102 324 133 L163 140Z",
    grd(0, 86, 0, 152, "#fffae8", "#acbcc0"),
  );
  for (const [x, y, h] of [
    [332, 114, 153],
    [395, 89, 245],
    [446, 83, 165],
    [467, 51, 107],
    [299, 128, 87],
    [114, 135, 119],
    [75, 146, 84],
  ])
    pine(x, y, h);
  house(332, 138, 0.76, 0.48 + 0.49 * e(t, 24, 28), "#df774e", "#41373b");
  for (let j = 0; j < 4; j++) {
    rr(124 + 44 * j, 198, 6, 36, 1, "#61422b");
    rr(123 + 44 * j, 197, 8, 3, 1, "#d7c3a0");
  }
  rr(110, 207, 179, 8, 1, "#9f643b");
  ln(110, 206, 290, 206, frost, 2);
  for (let i = 0; i < 12; i++) ln(156 + i * 3, 207 - i * 6, 196 + i * 3, 207 - i * 6, "#ded8c3", 3.6);
  group(dx, 0, 1, 0, 1, () => {
    const side = grd(-63, 0, 64, 0, "#d4c5a8", "#ffefc7", "#f7dfb1", "#afa38a", "#677681");
    const stripe = grd(-60, 0, 65, 0, "#b24734", "#e8663a", "#b8402c", "#7a302d", "#512c32");
    sheetEdge("M-65 119 L-39 -151 H39 L65 119Z", side, 4);
    for (const y of [-113, 15]) {
      const b = 39 + (y + 151) * 0.096;
      poly(
        [
          [-b, y],
          [b, y],
          [b + 5.7, y + 57],
          [-b - 5.7, y + 57],
        ],
        stripe,
      );
    }
    for (let j = 0; j < 23; j++) {
      const y = -144 + j * 11;
      ln(-38 - j, y, 38 + j, y, "#47332023", 0.72);
      ln(j % 2 ? 31 : 15, y, j % 2 ? 31 : 15, y + 11, "#433b3121", 0.7);
    }
    windowLight(-7, -91, 14, 27, 0.93);
    windowLight(-9, -48, 16, 19, 0.58);
    rr(-26, -20, 52, 76, 24, "#90683f");
    windowLight(0, 21, 41, 53, 0.9);
    rr(-68, 103, 136, 17, 3, coal);
    rr(-20, 77, 40, 43, 6, "#16404a");
    dot(12, 98, 2, glint);
    rr(-74, 118, 148, 7, 1, "#e4d5b5");
    for (const x of [-45, -25, 25, 45]) ln(x, -149, x * 0.65, -126, coal, 5);
    rr(-68, -153, 136, 10, 2, "#102132");
    rr(-61, -144, 122, 4, 1, "#c18a51");
    for (let x = -62; x < 66; x += 16) ln(x, -153, x, -176, coal, 2);
    ln(-64, -176, 68, -176, coal, 2.2);
    rr(-41, -231, 82, 75, 2, "#0d2a3b");
    rr(-35, -226, 70, 66, 2, grd(-34, 0, 34, 0, "#aa693b", "#ffe3a4", "#bd7b3b"));
    for (let x = -33; x <= 34; x += 11) ln(x, -224, x, -161, "#fff8cbaa", 0.7);
    for (const x of [-29, -16, 16, 29]) ln(x, -226, x, -160, coal, 2.7);
    rr(-47, -235, 94, 9, 2, coal);
    poly(
      [
        [-52, -234],
        [0, -275],
        [52, -234],
      ],
      stripe,
      coal,
      1.2,
    );
    poly(
      [
        [-52, -234],
        [0, -275],
        [-13, -234],
      ],
      "#f28650",
    );
    poly(
      [
        [0, -275],
        [52, -234],
        [25, -234],
      ],
      "#84392b",
    );
    ln(0, -292, 0, -273, glint, 2.5);
    dot(0, -276, 5, coal);
    twinkle(0, -294, 6, glint);
    for (let i = 0; i < 4; i++) {
      const v = expanded * (1 + 0.025 * sin(t * 1.4));
      el(0, yy, 8 + v * (7 + 4 * i), 12 + i * 5, "#fff1ad2c", "#fff3b9a3", 0.87);
    }
    cone(0, yy, beamAngle, 925, 98 + expanded * 86, 0.58 + 0.19 * sin(t * 0.69) + 0.14);
    halo(0, yy, 134, "#ffb338", 0.76 + 0.15 * sin(t * 0.7));
    halo(0, yy, 39, "#ffe988", 0.97);
    dot(0, yy, 8 + 4 * expanded, "#fffbd5");
    twinkle(0, yy, 18 + 8 * expanded);
  });
  figure(156, 142, 1.11, "#2e5055", 1, 3, 0.97);
  figure(176, 144, 0.67, rust, 1, 3, 0);
}
function globe(t, cc) {
  const z = cc.z;
  c.save();
  c.beginPath();
  c.arc(0, 0, 560, 0, TAU);
  c.clip();
  sky(t, cc);
  shore(t);
  ocean(t);
  rescue(t);
  beacon(t);
  snow(t, z);
  glass(t, z);
  c.restore();
  foot();
}
