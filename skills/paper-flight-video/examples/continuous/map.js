// One sheet, one coordinate system. Each key specifies
// [seconds, world X, world Y, zoom, roll, Y compression, screen X, screen Y].
window.flightCamera = makeFlightCamera([
  [0,  -90,   0, 0.98, -0.09, 0.91, 1280, 545],
  [3, -150, -85, 1.09, -0.06, 0.90, 1300, 540],
  [5, -315,-234, 1.74,  0.02, 0.83, 1340, 525],
  [7, -125,-244, 2.05,  0.08, 0.89, 1370, 521],
  [9,  168,-241, 2.24,  0.05, 0.97, 1380, 515],
  [11, 297,-225, 2.03,  0.01, 1.00, 1380, 510],
  [13, 210,-197, 1.98, -0.03, 1.00, 1360, 520],
  [15,-143,-177, 1.73, -0.08, 0.99, 1330, 527],
  [17,-229,-134, 1.44, -0.05, 0.98, 1290, 536],
  [20, -18, -12, 1.07,  0.03, 0.96, 1330, 545],
  [22,   0,   0, 0.99,  0.05, 0.99, 1350, 540],
  [24,   0,   0, 0.98,  0.05, 1.00, 1350, 540],
], { peaks: [4.2, 8.5, 14.4] });

window.flightStory = {
  end: 24, body: 5,
  cues: [
    { at: 0, read: 0, tag: "纸上飞行    /    平纹", lines: ["散开的纸条，", "怎样织成一片？"] },
    { at: 5, read: 8.5, tag: "01    /    穿过", lines: ["第一行，", "挑一根，压一根。"] },
    { at: 11, read: 14, tag: "02    /    换位", lines: ["第二行反过来。", "上一行压住的，", "这回从底下穿。"] },
    { at: 17, read: 21.8, tag: "03    /    平纹", lines: ["相邻两行交错，", "纸条就织成了面。"] },
  ],
};

function world(t, cc) {
  cc.draw(c, () => weave(t));
  // Soften texture under the copy. No scene replacement at a chapter boundary.
  const veil = grd(775, 0, 1010, 0, "#f6efdf", "#f6efdf00");
  c.fillStyle = veil;
  c.fillRect(0, 0, 1010, H);
}
