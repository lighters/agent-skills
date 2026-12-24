// Each rest time gives the reader a composed view, distinct from the cut-in time.
window.flightStory = {
  end: 28,
  body: 21,
  cues: [
    {
      at: 0,
      read: 0,
      tag: "纸上飞行   /   Anthropic Institute",
      lines: ["一群智能体，", "怎样一起探路？"],
      note: "把一次研究，想成翻越一座山。",
    },
    { at: 4, read: 7, tag: "01    /    划定范围", lines: ["人先定下目标。", "哪条路能越过山脊？"] },
    {
      at: 8,
      read: 12.5,
      tag: "02    /    并行探索",
      lines: ["智能体分头试路。", "走不通的，留下记号。"],
      legend: "纸飞机代表智能体，叉号标出死路。",
    },
    {
      at: 13.5,
      read: 17.7,
      tag: "03    /    接力",
      lines: ["沿着走通的路，", "研究者再提出新问题。"],
      legend: "黑点代表研究者，绿线是可行路线。",
    },
    { at: 18, read: 20.4, tag: "04    /    扩大视野", lines: ["如果每座山，", "都有一队智能体呢？"] },
    {
      at: 21,
      read: 26.5,
      tag: "Anthropic    /    2026 年 10 月",
      lines: ["约 4.3 万个智能体", "同时运行。"],
      note: "在 Anthropic 使用最多的内部智能体平台上。",
    },
  ],
};
const relief = makeRelief();
const trails = [
  [
    [-90, 335],
    [-187, 311],
    [-278, 238],
    [-295, 125],
    [-218, 58],
  ],
  [
    [-90, 335],
    [-51, 242],
    [19, 164],
    [-61, 76],
    [-94, -35],
  ],
  [
    [-90, 335],
    [41, 308],
    [168, 209],
    [236, 147],
    [259, 6],
  ],
  [
    [-90, 335],
    [-131, 237],
    [-51, 149],
    [93, 68],
    [64, -45],
    [-1, -137],
    [71, -242],
    [56, -329],
  ],
];
function trace(points, u, project, color, width, dash = []) {
  const n = points.length - 1;
  function pos(v) {
    let i = Math.min(n - 1, Math.floor(cl(v) * n)),
      f = cl(v) * n - i;
    return [0, 1].map((k) => {
      const a = points[Math.max(0, i - 1)][k],
        b = points[i][k],
        d = points[i + 1][k],
        g = points[Math.min(n, i + 2)][k];
      return (
        0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - g) * f * f + (g - a + 3 * (b - d)) * f * f * f)
      );
    });
  }
  let path = [];
  for (let i = 0; i < 100 * u; i++) path.push(project(...pos(i / 100)));
  const end = project(...pos(u));
  path.push(end);
  c.setLineDash(dash);
  poly(path, null, color, width, false);
  c.setLineDash([]);
  const before = project(...pos(u - 0.05));
  const ahead = project(...pos(u + 0.025));
  return [...end, Math.atan2(ahead[1] - before[1], ahead[0] - before[0])];
}
function ridgeView(t) {
  const tilt = cut(t, 3.1, 8.5),
    back = cut(t, 12.2, 19.9),
    map = tilt - back;
  const close = cut(t, 0, 5.5) - cut(t, 6.7, 10);
  const scale =
    1.07 +
    0.16 * close -
    0.16 * back -
    0.17 * cut(t, 12, 16) * (1 - cut(t, 16, 19.8)) +
    0.025 * sin(t * 0.34);
  return relief({
    pitch: 0.23 + 0.87 * map,
    scale,
    cx: 1390 + 32 * close - 40 * back,
    cy: 839 - 270 * map - 33 * back + 66 * cut(t, 12, 16) * (1 - cut(t, 16, 20)),
    focus: map * 101,
    lines: e(t, 5, 9) * 0.86,
  });
}
function ridge(t) {
  const cam = ridgeView(t);
  cam.draw();
  const fog = c.createLinearGradient(410, 0, 1105, 0);
  fog.addColorStop(0, "#fbfaf6");
  fog.addColorStop(0.55, "#fbfaf6e0");
  fog.addColorStop(1, "#fbfaf600");
  c.fillStyle = fog;
  c.fillRect(0, 0, 1920, 1080);
  const project = cam.project;
  const perimeter = Array.from({ length: 45 }, (_, i) => [
    345 * cos((TAU * i) / 44),
    172 + 220 * sin((TAU * i) / 44),
  ]);
  fade(e(t, 4.3, 5) * (1 - e(t, 13.7, 15)), () => {
    trace(perimeter, e(t, 4.3, 6.9), project, "#645f54b0", 2.4, [8, 8]);
    for (let i = 0; i < 44 * e(t, 4.3, 6.9); i += 4) dot(...project(...perimeter[i]), 4, ink);
  });
  fade(e(t, 3, 4.4), () => {
    const [x, y] = project(-90, 335);
    ln(x, y, x, y - 52, ink, 3.6);
    poly(
      [
        [x, y - 52],
        [x + 36, y - 42],
        [x, y - 31],
      ],
      green,
    );
    dot(x, y, 6, ink);
  });
  trails.forEach((p, i) => {
    const win = i === 3,
      u = e(t, 7.7 + i * 0.22, win ? 16 : 11.1 + i * 0.55);
    if (!u) return;
    fade(win ? 1 : 1 - 0.76 * e(t, 13.6, 15.6), () => {
      const [x, y, r] = trace(p, u, project, "#b75533", win ? 3 : 2.6, [6, 7]);
      if (win) fade(e(t, 12.95, 13.7), () => trace(p, u, project, green, 4));
      const departure = cut(t, 19.7, 24.4);
      if ((u < 1 || win) && !(win && departure > 0))
        pshape(
          x,
          y,
          0.14 + (win ? 0.072 * e(t, 12, 16) : 0),
          r,
          0.3 * sin(t * 4),
          win ? 1 : 1 - e(u, 0.9, 1),
          true,
        );
      if (!win)
        fade(e(u, 0.93, 1), () => {
          for (let k of [-1, 1]) ln(x - 9, y - 9 * k, x + 9, y + 9 * k, red, 4);
        });
    });
  });
  fade(e(t, 13, 13.7), () => {
    const [x, y] = trace(trails[3], e(t, 13, 17.5), project, green, 4.4);
    dot(x, y, 12, ink, milk, 3);
    dot(x, y, 4, milk);
  });
  fade(e(t, 17.4, 18.6), () => {
    for (let j of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const p = [
          [j * 330, 284],
          [j * (240 + i * 61), 142],
          [j * (171 + i * 79), -92],
          [j * (185 + 70 * i), -345],
        ];
        const u = e(t, 17.45 + i * 0.28, 20.8 + i * 0.45);
        if (!u) continue;
        const [x, y, r] = trace(p, u, project, "#bd5229", 2, [5, 6]);
        pshape(x, y, 0.077, r, 0.15);
      }
  });
  const veil = grd(0, 910, 0, 1070, "#fbfaf600", "#fbfaf6");
  c.fillStyle = veil;
  c.fillRect(0, 910, 1920, 170);
}
const CAMERA_KEYFRAMES = [
  [0, 960, 540, 1, 0],
  [28, 960, 540, 1, 0],
];
function world(t) {
  const handoff = cut(t, 20.6, 22.9);
  fade(1 - handoff, () => {
    c.fillStyle = "#fbfaf6";
    c.fillRect(0, 0, W, H);
    ridge(t);
  });
  fade(handoff, () => {
    // 43 by 10 folds, each representing around a hundred running agents.
    for (let i = 0; i < 430; i++) {
      const col = i % 43,
        row = Math.floor(i / 43),
        u = cut(t, 21.2 + col * 0.067 + row * 0.075, 22.4 + col * 0.067 + row * 0.075);
      if (!u) continue;
      const x = 977 + col * 19.6,
        y = 392 + row * 36 - 75 * (1 - u) - col * 1.8;
      group(x, y, u, -0.28, u, () => {
        poly(
          [
            [-9, -8],
            [9, 0],
            [-9, 10],
            [-5, 1],
          ],
          green,
        );
        poly(
          [
            [-9, -8],
            [9, 0],
            [-5, 1],
          ],
          "#87a69a",
        );
      });
    }
    fade(e(t, 24.9, 25.8), () => tex("每个折角约代表 100 个智能体", 1386, 800, 28, muted, sans, 400));
  });
  if (t > 19.7 && t < 24.5) {
    const view = ridgeView(t),
      a = view.project(...trails[3].at(-1)),
      u = cut(t, 19.7, 24.5);
    pshape(
      mix(a[0], 2100, u),
      mix(a[1], 578, u) - 145 * sin(u * Q),
      0.2 + 0.35 * sin(u * Q),
      -1.38 + 1.67 * e(u, 0, 0.45),
      0.25,
    );
  }
}
