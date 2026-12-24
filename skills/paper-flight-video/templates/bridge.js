function drawBridge(ctx, t) {
  // Local u follows the road, v follows the river, h is height above the bank.
  ctx.save();
  const c = ctx,
    p = (u, v, h = 0) => [u + 0.603 * v, -30 - 0.284 * u + 0.534 * v - h],
    clip = (a) => Math.min(1, Math.max(a, 0)),
    ease = (a, b) => 0.5 - 0.5 * Math.cos(Math.PI * clip((t - a) / (b - a))),
    blend = (a, b, v) => a + (b - a) * v,
    clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const path = (ps, close = true) => {
    c.beginPath();
    for (let i = 0; i < ps.length; i++) c[i ? "lineTo" : "moveTo"](...ps[i]);
    if (close) c.closePath();
  };
  const poly = (ps, fill, edge, w = 0.75) => {
    path(ps);
    c.fillStyle = fill;
    c.fill();
    if (edge) {
      c.lineWidth = w;
      c.strokeStyle = edge;
      c.stroke();
    }
  };
  const lines = (ps, col, width = 1, d = []) => {
    path(ps, false);
    c.lineWidth = width;
    c.strokeStyle = col;
    c.setLineDash(d);
    c.stroke();
    if (d.length) c.setLineDash([]);
  };
  const flat = (ps, h) => ps.map(([u, v]) => p(u, v, h)),
    grad = (a, b, colors) => {
      const g = c.createLinearGradient(...a, ...b);
      colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
      return g;
    };
  const dot = (x, y, r, f) => {
    c.fillStyle = f;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };
  const shade = (f, dx, dy, blur, col = "#59341c52") => {
    c.save();
    c.shadowOffsetX = dx;
    c.shadowOffsetY = dy;
    c.shadowBlur = blur;
    c.shadowColor = col;
    f();
    c.restore();
  };
  c.lineCap = "round";
  c.lineJoin = "round";
  const red = ["#f7af6b", "#f66a2b", "#b3361d"],
    burg = ["#f46731", "#b63e1d", "#88281b"],
    bone = ["#fff9ed", "#e5cd9a", "#bb915a"],
    sand = ["#eee6d0", "#c2a071", "#957243"],
    teal = ["#488578", "#2f6458", "#173f38"];
  function beam(u, v, w, d, b, h, colors, cap = 1) {
    if (h <= b + 0.04) return;
    let base = [
      [-w, -d],
      [w, -d],
      [w, d],
      [-w, d],
    ];
    let foot = base.map(([x, y]) => p(u + x / 2, v + y / 2, b)),
      top = base.map(([x, y]) => p(u + x * 0.5 * cap, v + y * 0.5 * cap, h));
    poly([foot[0], foot[3], top[3], top[0]], colors[1], colors[1], 0.5);
    poly([foot[3], foot[2], top[2], top[3]], colors[2], colors[2], 0.5);
    poly(top, colors[0], colors[0], 0.4);
  }
  // Laminated, bevelled paper terrain.
  function slab(ps, b, h, fill, side, light, offset = 0) {
    const foot = flat(ps, b),
      top = flat(ps, h);
    for (let j = 0; j < ps.length; j++) {
      let k = (j + 1) % ps.length;
      if (top[j][0] <= top[k][0]) continue;
      let edge = ps[k][1] - ps[j][1],
        col = edge > 4 ? light : side;
      poly([foot[j], foot[k], top[k], top[j]], col, col, 0.6);
      if (offset) lines([foot[j], foot[k]], "#46351d33", offset);
    }
    poly(top, fill, "#fffbe18f", 0.9);
  }
  const map = [
    [-425, -84],
    [-354, -158],
    [-214, -173],
    [235, -173],
    [346, -148],
    [415, -72],
    [429, 63],
    [360, 136],
    [267, 172],
    [-209, 172],
    [-342, 152],
    [-420, 78],
  ];
  shade(() => poly(flat(map, -124), "#9d8c68"), 8, 13, 13, "#60462e46");
  slab(map, -124, -117, "#fbf1d4", "#b69a69", "#d9c196", 1);
  slab(map, -117, -111, "#e9dbc0", "#d0b990", "#e5d2ab", 1);
  slab(
    map,
    -111,
    -100,
    grad([-180, -50], [153, 205], ["#1d5e58", "#3d8d7c", "#86bc9e"]),
    "#2f7166",
    "#518577",
    1,
  );
  // River channels, reflections and wakes, all clipped to the cut edge.
  c.save();
  path(flat(map, -99.9));
  c.clip();
  for (let j = 0; j < 11; j++) {
    const u = (j - 5) * 42,
      vs = [];
    for (let k = 0; k < 30; k++) {
      let v = -185 + 13 * k;
      vs.push(p(u + 24 * Math.sin(0.017 * v + 0.57 * j), v, -99.8));
    }
    lines(vs, j % 2 ? "#0d584c36" : "#b7edcf30", j % 2 ? 18 : 9);
  }
  for (let j = 0; j < 112; j++) {
    const u = -216 + ((j * 97.8) % 433),
      v = ((j * 43.6 + t * 7.5) % 366) - 193;
    lines(
      [p(u, v, -99), p(u + 1.7, v + 3 + (12 * (j % 9)) / 9, -99)],
      j % 3 ? "#d6fbe760" : "#effff4b0",
      1.3 + (j % 3) * 0.38,
    );
  }
  const pi = 149,
    side = 43;
  const f = ease(3.08, 4.82),
    tall = ease(4.44, 7.56),
    road = ease(4.75, 8.1),
    rope = ease(7.5, 9.36);
  if (f > 0)
    for (let s of [-1, 1]) {
      let u = s * pi;
      poly(
        flat(
          [
            [u - 17, -60],
            [u + 17, -62],
            [u + 35, 38 + 89 * tall],
            [u + 21, 106 + 84 * tall],
            [u - 15, 56],
          ],
          -99.3,
        ),
        "rgba(17,69,57," + f * 0.298 + ")",
      );
    }
  if (road > 0.04)
    for (let s of [-1, 1]) {
      let end = blend(280, -3, road);
      poly(
        flat(
          [
            [s * 370, 12],
            [s * end, 12],
            [s * end + 16, 98],
            [s * 370, 98],
          ],
          -99.6,
        ),
        "#073f3a3a",
      );
    }
  c.restore();
  const shore = [
    [-425, -84],
    [-354, -158],
    [-214, -173],
    [-206, -146],
    [-196, -121],
    [-170, -101],
    [-185, -67],
    [-181, -41],
    [-200, -1],
    [-192, 26],
    [-201, 41],
    [-192, 76],
    [-163, 102],
    [-166, 134],
    [-209, 172],
    [-342, 152],
    [-420, 78],
  ];
  const bank = (s, index) => {
    let pts = shore.map(([u, v], j) => {
      let turn = j >= 2 && j <= 14,
        delta = turn ? index * (10 + 3 * Math.cos(4 * j + 0.72 * index + s)) : 0;
      let x = u - delta - (turn && s === 1 ? 11 * Math.sin(j * 2.6) : 0),
        y = v;
      if (j === 2) y += delta * 0.14;
      if (j === 14) y -= delta * 0.14;
      if (j === 6) y += index * 2;
      if (j === 7) y -= index * 0.5;
      return s === 1 ? [-x, -y] : [x, y];
    });
    if (s === 1) {
      pts[0] = [416, 70];
      pts[1] = [356, 138];
      pts[2][1] -= 3;
      pts[14][1] += 4;
      pts[15] = [340, -146];
      pts[16] = [408, -72];
    }
    return pts;
  };
  // Shore depth, thin ochre strata and topographic offsets.
  for (let s of [-1, 1]) {
    let a = bank(s, 0);
    poly(
      flat(
        a.map(([u, v]) => [u - 12 * s, v]),
        -99,
      ),
      "#b2d8b6",
    );
    poly(
      flat(
        a.map(([u, v]) => [u - 5 * s, v]),
        -98,
      ),
      "#dff4d8",
    );
    for (let j = 0; j < 7; j++) {
      let floor = -100 + j * 14,
        ceil = floor + 14;
      slab(
        bank(s, j),
        floor,
        ceil,
        grad([360 * s, -30], [220 * s, 85], ["#fffae9", "#f2e4be"]),
        ["#ac8153", "#b59363", "#c4975f", "#be935b", "#cfa96c", "#d1ab76", "#daba88"][j],
        ["#c4a373", "#d8b77f", "#deb782", "#e4bc87", "#eac793", "#e3c48e", "#edcf9e"][j],
        1.3,
      );
    }
  }
  const hills = [
    [
      [-407, -82],
      [-350, -147],
      [-304, -143],
      [-278, -128],
      [-272, -91],
      [-315, -69],
      [-366, -62],
    ],
    [
      [-374, 77],
      [-337, 60],
      [-293, 68],
      [-268, 101],
      [-286, 124],
      [-321, 138],
      [-350, 122],
    ],
    [
      [274, -91],
      [289, -137],
      [329, -135],
      [385, -91],
      [383, -64],
      [352, -52],
      [303, -67],
    ],
    [
      [292, 89],
      [308, 56],
      [405, 60],
      [355, 124],
      [308, 151],
      [279, 135],
    ],
  ];
  for (const ps of hills)
    for (let n = 0; n <= 1; n++) {
      const mid = ps.reduce((a, v) => [a[0] + v[0] / ps.length, a[1] + v[1] / ps.length], [0, 0]);
      slab(
        ps.map(([x, y]) => [blend(x, mid[0], 0.22 * n), blend(y, mid[1], 0.22 * n)]),
        n * 6 - 2,
        n * 6 + 4,
        n ? "#e9dcad" : "#f6ebc7",
        "#c7a871",
        "#d7bf8c",
        0.8,
      );
    }
  function fir(x, y, h, z = 10, warm = false) {
    let [a, b] = p(x, y, z),
      r = 0.245 * h;
    poly(
      [
        [a - 4, b + 1],
        [a + 2, b - 3],
        [a + h * 0.58, b + h * 0.19],
        [a + h * 0.21, b + h * 0.16],
      ],
      "#52412537",
    );
    lines(
      [
        [a, b],
        [a, b - h * 0.51],
      ],
      "#784a27",
      h * 0.073,
    );
    const pal = warm ? ["#9bb185", "#5b8b65", "#386e56"] : ["#4d9280", "#27695e", "#124d45"];
    for (let i = 0; i < 2; i++) {
      let w = r * (1 - i * 0.18),
        foot = b - h * (0.17 + 0.21 * i),
        tip = [a, b - h * (0.71 + 0.29 * i)],
        left = [a - w, foot - h * 0.03],
        mid = [a, foot + w * 0.33],
        right = [a + w, foot - w * 0.13],
        ridge = [a - w * 0.37, foot + w * 0.11];
      poly([tip, left, ridge], pal[0], pal[0], 0.5);
      poly([tip, ridge, mid], pal[1], pal[1], 0.45);
      poly([tip, mid, right], pal[2], pal[2], 0.5);
    }
  }
  for (const tree of [
    [-382, -113, 46, 4, 1],
    [-362, -107, 77],
    [-331, -88, 53, 10, 1],
    [-288, -104, 37, 5],
    [300, -107, 45, 8, 1],
    [338, -95, 58, 10],
    [369, -85, 34, 6],
  ])
    fir(...tree);
  // Roads leading into the cut, meeting the centre at the last beat.
  for (const s of [-1, 1]) {
    const xl = 413 * s,
      xr = 283 * s;
    poly(
      flat(
        [
          [xl, -36],
          [xr, -36],
          [xr, 36],
          [xl, 36],
        ],
        -1,
      ),
      "#d2c8af",
    );
    lines([p(xl, 0), p(xr, 0)], "#fffbef", 3, [13, 8]);
  }
  // Far-side cable anchor foundations, springs and piers.
  function foundation(s) {
    if (f < 0.001) return;
    let u = s * pi,
      base = -99 + 27 * f;
    for (let v of [-side, side]) {
      for (let j = 0; j < 3; j++)
        lines(
          [p(u - 23 - j * 3, v + 16 + j * 4, -99), p(u + 12, v + 22 + j * 4, -99), p(u + 20, v + 10, -99)],
          "#eff9d39c",
          1.4,
        );
      beam(u, v, 47, 39, -99, base, bone, 0.78);
      beam(u, v, 41, 34, base - 3 * f, base + 3 * f, sand);
      beam(u, v, 32, 28, base + 3 * f, base + 3 * f + 48 * ease(3.78, 5.5), burg, 0.77);
    }
    const level = base + 3 * f + 48 * ease(3.78, 5.5);
    if (t > 4.2) beam(u, 0, 29, side * 2 + 27, level - 8 * ease(4.2, 5.35), level + 5 * ease(4.2, 5.35), red);
  }
  for (const s of [-1, 1]) foundation(s);
  const towerHeight = 168;
  function leg(s, v) {
    if (tall < 0.001) return;
    const u = s * pi,
      ht = -31 + 199 * tall;
    beam(u, v, 22, 20, Math.min(-31, -69 + 48 * ease(3.78, 5.5)), ht, red, 0.79);
    if (ht > 1) lines([p(u - 7, v + 10, 1), p(u - 5, v + 8, ht)], "#ffbc75", 1.5);
    for (let j = 0; j < 3; j++) {
      const a = 48 + j * 54;
      if (ht > a) beam(u, v, 22, 21, a, Math.min(a + 6, ht), burg);
    }
    if (ht > 162) beam(u, v, 24, 22, 162, ht, red);
  }
  function cross(s) {
    let ht = -31 + 199 * tall;
    for (let h of [51, 105, 155]) {
      if (ht <= h - 10) continue;
      let u = s * pi,
        k = clip((ht - h + 10) / 10);
      beam(u, 0, 15, 86, h - 8, h - 8 + 12 * k, burg);
      beam(u, 0, 19, 86, h - 9 + 12 * k, h - 8 + 15 * k, red);
    }
  }
  function cable(v) {
    if (!rope) return;
    const ht = (x) =>
      Math.abs(x) < pi ? 30 + 135 * (x / pi) ** 2 : 165 - (151 * (Math.abs(x) - pi)) / (313 - pi);
    for (let s of [-1, 1]) {
      const pts = [];
      for (let j = 0; j <= 50; j++) {
        let x = s * blend(pi, 0, (j / 50) * rope);
        pts.push(p(x, v, ht(x)));
      }
      lines(pts, "#992b17", 5);
      lines(
        pts.map(([x, y]) => [x, y - 1.15]),
        "#ff8543",
        2.65,
      );
      const xx = blend(pi, 313, rope) * s;
      lines([p(s * pi, v, 165), p(xx, v, ht(xx))], "#a63219", 5);
      lines([p(s * pi, v, 166), p(xx, v, ht(xx) + 1)], "#f56b2f", 2.4);
    }
    for (let j = -15; j <= 15; j++) {
      const x = 19.3 * j,
        a = Math.abs(pi - Math.abs(x)) / pi,
        u = clip(rope * 1.52 - a - 0.05);
      if (u <= 0 || Math.abs(Math.abs(x) - pi) < 11) continue;
      lines([p(x, v, ht(x)), p(x, v, blend(ht(x), 7, u))], v < 0 ? "#a45331" : "#be4b20", 1.35);
    }
    for (const s of [-1, 1]) beam(s * 311, v, 28, 19, -2, 16, bone, 0.52);
  }
  for (let s of [1, -1]) leg(s, -side);
  cable(-side);
  function span(s) {
    let l = 309 * road;
    if (l <= 0.01) return;
    let u = s * (309 - l / 2);
    if (road >= 0.9999) {
      if (s === -1) return;
      u = 0;
      l = 618;
    }
    beam(u, 0, l, 78, -14, 1, burg);
    beam(u, 0, l, 76, 0, 4, bone);
    beam(u, 0, l, 64, 4, 4.5, ["#f4ebcf", "#d5c194", "#cba778"]);
    let a = u - l / 2,
      b = u + l / 2;
    lines([p(a, 0, 5), p(b, 0, 5)], "#9d906a", 2.2, [14, 11]);
    for (let j = 0; j < 31; j++) {
      let x = 309 - j * 20,
        k = Math.min(20, l - j * 20);
      if (k < 1) break;
      lines([p(x * s, 39, -12), p((x - k * 0.5) * s, 39, -2), p((x - k) * s, 39, -12)], "#f6773b", 1.8);
      lines([p(x * s, -37, 4), p(x * s, -37, 14)], "#b5401a", 2.5);
    }
    lines([p(a, 39, -14), p(b, 39, -14)], "#f47133", 2.6);
    lines([p(a, -37, 14), p(b, -37, 14)], "#f1652e", 3);
    lines([p(a, -36, 5), p(b, -36, 5)], "#d95726", 2);
  }
  span(-1);
  span(1);
  if (road > 0.999) {
    for (let s of [-1, 1]) {
      poly(
        flat(
          [
            [s * 145, -31],
            [s * 155, -31],
            [s * 205, 31],
            [s * 186, 31],
          ],
          5,
        ),
        "#8753222b",
      );
      lines([p(s * 296, -31, 5), p(s * 296, 31, 5)], "#c9b58a", 1.6);
    }
  }
  if (t >= 9.7) {
    const drive = (x, v, q, col) => {
      let z = 6;
      poly(
        flat(
          [
            [x - 20, v - 6],
            [x + 19, v - 6],
            [x + 23, v + 12],
            [x - 18, v + 12],
          ],
          4.9,
        ),
        "#674a3157",
      );
      for (let u of [-11, 12]) {
        let [ax, ay] = p(x + u, v + 9, z + 1);
        dot(ax, ay, 4.4, "#2c312a");
        dot(ax, ay, 1.5, "#e9dcba");
      }
      beam(x, v, 35, 17, z + 2, z + 10, col);
      beam(x - q * 2, v, 22, 15, z + 10, z + 18, ["#fff2d0", "#224137", "#152d28"], 0.69);
      beam(x - q * 2, v, 15, 11, z + 18, z + 19, col);
      lines([p(x - 2 * q, v + 7, z + 10), p(x - 2 * q, v + 5, z + 18)], col[0], 1.5);
    };
    const v = ease(9.7, 10.25);
    c.save();
    c.globalAlpha *= v;
    drive(327 - 378 * ease(10, 15.4), -16, -1, teal);
    drive(-327 + 676 * ease(10.6, 16.8), 16, 1, red);
    c.restore();
  }
  if (road > 0.001)
    for (let s of [-1, 1]) {
      for (let j = 0; j < 16 && j * 20 < 310 * road; j++)
        lines([p(s * (309 - j * 20), 37, 4), p(s * (309 - j * 20), 37, 13)], "#b4401c", 2.2);
      lines([p(s * 309, 37, 13), p(s * (309 - 310 * road), 37, 13)], "#ec5e26", 3.1);
    }
  for (let s of [1, -1]) {
    cross(s);
    leg(s, side);
  }
  cable(side);
  for (const tree of [
    [-346, 91, 67, 10],
    [-309, 78, 43, 10, 1],
    [-289, 104, 61],
    [-251, 129, 41, 0, 1],
    [295, 98, 48, 10, 1],
    [326, 97, 72, 10],
    [362, 79, 50, 10, 1],
    [350, 119, 37, 7],
  ])
    fir(...tree);
  c.restore();
}
