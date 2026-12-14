const Q = Math.PI,
  TAU = Q * 2,
  sin = Math.sin,
  cos = Math.cos,
  lim = (x, l = 0, h = 1) => Math.max(l, Math.min(h, x)),
  mix = (a, b, x) => a + (b - a) * x,
  cl = (x) => lim(x),
  ss = (t) => cl(t) ** 2 * (3 - 2 * cl(t)),
  e = (t, a, b) => ss((t - a) / (b - a)),
  ease = (t) => cl(t) ** 3 * (10 - 15 * cl(t) + 6 * cl(t) ** 2),
  cut = (t, a, b) => ease((t - a) / (b - a)),
  sq = Math.sqrt,
  deg = Q / 180;
const ink = "#1c2927",
  black = "#142a2a",
  shadow = "#66351533",
  green = "#165649",
  mal = "#337969",
  dark = "#0f3733",
  orange = "#e95626",
  red = "#b63618",
  gold = "#e9ac54",
  milk = "#fff9e8",
  warm = "#ebdec2",
  muted = "#605b4d",
  fine = "#a7987e";
const serif = '"Songti SC","STSong","Noto Serif CJK SC",Georgia,serif',
  sans = '"PingFang SC","Noto Sans CJK SC","Helvetica Neue",sans-serif',
  mono = "Menlo,monospace",
  display = 'Georgia,"Times New Roman",serif';
let c = document
    .getElementById("film")
    .getContext("2d", { alpha: document.body.hasAttribute("data-poster") }),
  W = c.canvas.width,
  H = c.canvas.height;
const rnd = (s) => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
function group(x, y, scale, rot, opacity, cb) {
  if (opacity < 0.0001 || scale < 0.00001) return;
  c.save();
  c.globalAlpha *= cl(opacity);
  c.translate(x, y);
  if (rot) c.rotate(rot);
  if (scale !== 1) c.scale(scale, scale);
  cb();
  c.restore();
}
function fade(op, cb) {
  if (op <= 0) return;
  c.save();
  c.globalAlpha *= cl(op);
  cb();
  c.restore();
}
function tex(text, x, y, size, col = ink, font = sans, wt = 600, align = "center") {
  c.font = wt + " " + size + "px " + font;
  c.textBaseline = "middle";
  c.textAlign = align;
  c.fillStyle = col;
  c.fillText(text, x, y);
}
function grd(x, y, x2, y2, ...colors) {
  let g = c.createLinearGradient(x, y, x2, y2);
  colors.forEach((h, i) => g.addColorStop(i / (colors.length - 1), h));
  return g;
}
function paint(f, s, w = 1, p = null) {
  if (f) {
    c.fillStyle = f;
    if (p) c.fill(p);
    else c.fill();
  }
  if (s && w) {
    c.lineWidth = w;
    c.strokeStyle = s;
    if (p) c.stroke(p);
    else c.stroke();
  }
}
function path(d, f, s, w) {
  paint(f, s, w, new Path2D(d));
}
function poly(pts, f, s, w = 1, close = true) {
  c.beginPath();
  for (let i = 0; i < pts.length; i++) i ? c.lineTo(...pts[i]) : c.moveTo(...pts[i]);
  if (close) c.closePath();
  paint(f, s, w);
}
function ln(x, y, u, v, color, w = 1, dash = []) {
  if (dash.length) c.setLineDash(dash);
  poly(
    [
      [x, y],
      [u, v],
    ],
    null,
    color,
    w,
    false,
  );
  if (dash.length) c.setLineDash([]);
}
function rr(x, y, w, h, r, col, st, l) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  paint(col, st, l);
}
function el(x, y, rx, ry, col, s, w) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  paint(col, s, w);
}
function dot(x, y, r, f, s, w) {
  el(x, y, r, r, f, s, w);
}
function arc(x, y, r, a, b, col, w) {
  c.beginPath();
  c.arc(x, y, r, a, b);
  paint(null, col, w);
}
function ao(x, y, w, h, opacity = 0.24, angle = 0) {
  group(x, y, 1, angle, opacity, () => {
    c.scale(w, h);
    let g = c.createRadialGradient(0, 0, 0.03, 0, 0, 1);
    g.addColorStop(0, "#40250e");
    g.addColorStop(0.57, "#43250994");
    g.addColorStop(1, "#4c2d0c00");
    dot(0, 0, 1, g);
  });
}
function cast(blur, x, y, al, fn) {
  c.save();
  c.shadowColor = "rgba(66,39,9," + al + ")";
  c.shadowOffsetX = x;
  c.shadowOffsetY = y;
  c.shadowBlur = blur;
  fn();
  c.restore();
}
function bevel(x, y, w, h, r, col, d = 7, edge = "#977457") {
  rr(x + 1, y + d, w, h, r, edge);
  rr(x, y, w, h, r, col, "#37231338", 1.2);
  ln(x + r, y + 1, x + w - r, y + 1, "#fffef5ba", 2);
}
function star(x, y, s, k = red) {
  group(x, y, s, 0, 1, () => {
    for (let i = 0; i < 4; i++) {
      c.rotate(Q / 4);
      ln(0, -11, 0, 11, k, 3.2);
    }
  });
}
function pshape(x, y, size, rot, wing = 0, al = 1, shade = true) {
  group(x, y, size, rot, al, () => {
    let tip = [208, 0],
      a = [-152, -124 + 64 * wing],
      b = [-157, 129 + 49 * wing],
      mid = [-84, -10 + wing * 20],
      low = [-103, 64 + wing * 15],
      edge = [-54, 22 + wing * 20];
    if (shade) ao(-12, 76, 221, 77, 0.24, -0.06);
    poly([a, tip, mid], grd(-91, -153, 4, 10, "#fffdf5", "#f9e4c0", "#d8ac7b"), "#bd78463d", 1.5);
    poly([mid, tip, low], grd(-83, 0, -80, 45, "#6a2519", "#c14019"));
    poly([edge, tip, low], "#9f2c13");
    poly([edge, tip, b], grd(39, 6, 66, 124, "#ff8a3d", "#ec5720", "#c2320f"), "#98391e66", 1);
    poly([edge, [-126, 95], b], "#bf3714");
    ln(...a, ...tip, "#fffdf8", 3);
    ln(...edge, ...tip, "#ffbb79", 2.5);
    ln(...mid, ...tip, "#fff1c0", 1.7);
    group(-109, -85 + 47 * wing, 0.98, -0.11, 0.87, () => {
      c.transform(0.83, 0.22, 0.06, 0.78, 0, 0);
      dot(0, 0, 13, red);
      dot(0, 0, 5.5, milk);
    });
    ln(-135, 111 + 49 * wing, -93, 96 + 45 * wing, "#f6b85c", 3);
  });
}
