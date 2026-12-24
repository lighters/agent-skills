// Shared by the film and both covers. An empty string hides the signature.
const signature = "Shadow  带你纸上飞行";
const watermark = document.querySelector(".watermark");
if (watermark) {
  if (signature) watermark.querySelector("span").textContent = signature;
  else watermark.remove();
}
