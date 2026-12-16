const portrait = W < H;
document.querySelector(".eyebrow").textContent = "PAPER FLIGHT    /    PLAIN WEAVE";
document.querySelector(".title").innerHTML = '散开的纸条，<br/>怎样<span class="accent">织成一片</span>？';
document.querySelector(".subtitle").textContent = "平纹编织";
c.lineJoin = c.lineCap = "round";
group(...(portrait ? [540, 657, 0.81] : [1392, 538, 0.87]), -0.12, 1, () => weave(21));
