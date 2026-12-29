const vertical = W < H;
const style = document.createElement("style");
style.textContent =
  ".copy,.left-col{z-index:2}.title{color:#fff6dc}.title .accent{color:#ffd585}.eyebrow,.subtitle,.watermark{color:#b4c8ce}.watermark svg{stroke:#b4c8ce}";
document.head.append(style);
document.querySelector(".eyebrow").textContent = "PAPER FLIGHT   /   冬港";
document.querySelector(".title").innerHTML = '两盏灯，<br/>照见了<span class="accent">谁</span>？';
document.querySelector(".subtitle").textContent = "雪夜里的微缩世界";
c.lineJoin = c.lineCap = "round";
outer(1);
const z = vertical ? 0.768 : 0.79;
group(...(vertical ? [540, 565, z] : [1370, 533, z]), -0.037, 1, () => globe(14, { x: 0, y: 0, z }));
