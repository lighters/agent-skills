// Physical strip edges stay put as the camera follows each free end.
const pitch = 80;
function strip(x, y, w, h, color) {
  const vertical = h > w;
  const stops = vertical ? [x, y, x + w, y] : [x, y, x, y + h];
  const paper = grd(...stops, ...color);
  rr(x + 3, y + 6, w, h, 2, "#4e311934");
  rr(x, y + 3, w, h, 2, color.at(-1));
  rr(x, y, w, h, 2, paper, "#60351633", 1);
  ln(x + 1, y + 1, x + w - 1, y + 1, "#ffffff88", 1.5);
  ln(x + 2, y + 2, x + 2, y + h - 2, "#ffffff66", 1);
}
function progressAt(row, t) {
  if (row === 0) return e(t, 3, 11);
  if (row === 1) return e(t, 10.4, 16.6);
  return e(t, 15.8 + (row - 2) * 0.79, 17.9 + (row - 2) * 0.79);
}
function weave(t) {
  const warp = ["#fdf9ed", "#fffdf6", "#e4d6b9"];
  const teal = ["#307869", "#206351", "#114237"];
  const vermilion = ["#ee7744", "#db532c", "#b53517"];
  ao(16, 45, 537, 519, 0.19);
  for (let i = -4; i <= 4; i++) {
    const y = -415 + 21 * sin(i * 2);
    strip(i * pitch - 35, y, 70, 838 + 25 * cos(i * 4), warp);
    for (const h of [y + 24, y + 813 + 25 * cos(i * 4)])
      ln(i * pitch - 18, h, i * pitch + 18, h, "#b09a773d", 1.5, [3, 4]);
  }
  for (let row = 0; row < 7; row++) {
    const y = (row - 3) * pitch, fromRight = row % 2;
    const u = progressAt(row, t);
    const tail = mix(row ? 560 : 522, 430, u);
    const tip = mix(row ? -560 : -323, 430, u);
    const start = fromRight ? -tip : -tail, size = tail + tip;
    if (!size) continue;
    c.save();
    c.beginPath();
    c.rect(-1000, y - 60, 2000, 120);
    for (let i = -4; i <= 4; i++) {
      if ((i + row) % 2 === 0) c.rect(i * pitch - 35, y - 51, 70, 102);
    }
    c.clip("evenodd");
    strip(start, y - 34, size, 68, row === 0 || row === 6 ? vermilion : teal);
    c.beginPath();
    c.rect(start, y - 34, size, 70);
    c.clip();
    for (let i = -4; i <= 4; i++) {
      if ((i + row) % 2 !== 0) continue;
      for (const side of [-1, 1]) {
        const x = i * pitch + side * 35;
        c.fillStyle = grd(x, 0, x + side * 17, 0, "#3e251352", "#39221300");
        c.fillRect(x, y - 34, side * 17, 70);
      }
    }
    c.restore();
  }
}
