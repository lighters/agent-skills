let exposure;
function photograph(t, cc) {
  surface(t, cc.x, cc.y, cc.z, cc.r);
  world(t, cc);
}
window.seekTo = (t) => {
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  let cc = cam(t);
  const shutter = window.flightCamera?.shutter(t) || 0;
  if (shutter > 0.00018) {
    // Accumulate only opaque world samples. Start fresh on every seek.
    if (!exposure) {
      const buffer = document.createElement("canvas");
      buffer.width = W;
      buffer.height = H;
      exposure = buffer.getContext("2d", { alpha: false });
    }
    for (let j = -1; j <= 1; j++) {
      const time = t + j * shutter;
      photograph(time, cam(time));
      exposure.globalAlpha = 1 / (j + 2);
      exposure.drawImage(c.canvas, 0, 0);
    }
    c.drawImage(exposure.canvas, 0, 0);
  } else photograph(t, cc);
  for (let [x, y, r, k] of dust) {
    let xx = ((((x - cc.x * 1.45 + t * k * 5) % 2300) + 2300) % 2300) - 142,
      yy = ((((y - cc.y * 1.45 + t * r * 3) % 1470) + 1470) % 1470) - 146;
    dot(xx, yy, 0.64 + r * 1.43, "#9e7b492f");
  }
  hud(t);
  finishPaper();
  c.restore();
};

// Direct file preview: scene.html#12.5. The renderer seeks explicitly.
function previewAtHash() {
  window.seekTo(Number(location.hash.slice(1)) || 0);
}
window.addEventListener("hashchange", previewAtHash);
document.fonts.ready.then(previewAtHash);
