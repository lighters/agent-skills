const portrait = W < H;
document.querySelector(".eyebrow").textContent = "PAPER FLIGHT    /    ANTHROPIC INSTITUTE";
document.querySelector(".title").innerHTML = '一群智能体，<br/>怎样一起<span class="accent">探路</span>？';
document.querySelector(".subtitle").textContent = "Parallel exploration";
const relief = makeRelief();
group(...(portrait ? [540, 76, 0.86] : [1395, 0, 0.86]), 0, 1, () => {
  const view = relief({ pitch: 0.27, scale: 1, cx: 0, cy: 925, focus: 0, lines: 0.4 });
  view.draw();
  pshape(-175, 674, 0.44, -0.52, 0.25);
});
// Let the relief dissolve into the actual cover stock, including under the title.
c.globalCompositeOperation = "destination-in";
const mask = portrait ? c.createLinearGradient(0, 875, 0, 1080) : c.createLinearGradient(735, 0, 1070, 0);
mask.addColorStop(0, portrait ? "black" : "transparent");
mask.addColorStop(1, portrait ? "transparent" : "black");
c.fillStyle = mask;
c.fillRect(0, 0, W, H);
c.fillStyle = grd(0, 760, 0, 924, "black", "transparent");
c.fillRect(0, 0, W, H);
c.globalCompositeOperation = "source-over";
