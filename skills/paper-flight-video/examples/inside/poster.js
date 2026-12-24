const portrait = W < H;
document.querySelector(".eyebrow").textContent = "PAPER FLIGHT    /    流程示意";
document.querySelector(".title").innerHTML = '功能上线了，<br/>团队<span class="accent">用上</span>了吗？';
document.querySelector(".title").style.fontSize = portrait ? "105px" : "100px";
document.querySelector(".subtitle").textContent = "三根指针里的时差";
c.lineJoin = c.lineCap = "round";
group(...(portrait ? [546, 687, 0.304] : [1391, 576, 0.344]), -0.21, 1, () => {
  c.scale(1, 0.89);
  pocketWatch(5, watchState(5));
});
