const portrait = W < H;
document.querySelector(".eyebrow").textContent = "PAPER FLIGHT　 /　 STUDY 01";
document.querySelector(".title").innerHTML = '一座纸桥，<br/>怎样<span class="accent">合龙</span>？';
document.querySelector(".subtitle").textContent = "Across the river";
c.lineJoin = c.lineCap = "round";
group(...(portrait ? [540, 712, 0.88] : [1388, 552, 0.85]), 0.01, 1, () => river(9.2));
