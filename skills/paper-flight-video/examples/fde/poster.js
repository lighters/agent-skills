const portrait = W < H;
document.querySelector(".eyebrow").textContent = "OPENAI　/　FDE　·　COLIN JARVIS";
document.querySelector(".title").innerHTML = '删掉<span class="accent">九成代码</span>，<br/>留下了什么？';
document.querySelector(".subtitle").textContent = "What FDE means at OpenAI";
c.lineJoin = c.lineCap = "round";

group(...(portrait ? [515, 681, 0.82] : [1378, 578, 0.94]), 0, 1, () => {
  let rng = rnd(118);
  c.setLineDash([9, 12]);
  path(
    "M-111 -198 C-487 -175 -450 -378 -293 -365 S-274 -134 -379 -257 S-138 -499 179 -361",
    null,
    "#b9512ac9",
    3.5,
  );
  c.setLineDash([]);
  for (let j = 0; j < 330; j++) {
    let p = rng(),
      z = 1 - p;
    dot(
      -139 + p * 337,
      -354 - 36 * sin(p * Q) + (rng() - 0.5) * z * 163,
      rng() * 2.4 + 0.5,
      [orange, "#ad6222ab", "#ebaa50", green][j % 4],
    );
  }
  drawPress(9.3);
  pshape(236, -348, 1.15, -0.43, -0.32, 1);
});
