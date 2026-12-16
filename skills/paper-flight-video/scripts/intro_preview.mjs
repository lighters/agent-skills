// Build a portable, silent reading copy of a self-contained scene. No server needed.
import fs from "node:fs";
import path from "node:path";
const [dir, out] = process.argv.slice(2);
if (!dir || !out) throw Error("Usage: node scripts/intro_preview.mjs PROJECT NEW.html");
const scene = fs.readFileSync(path.join(dir, "scene.html"), "utf8");
const files = [...scene.matchAll(/<script src="([a-zA-Z0-9_.-]+\.js)"><\/script>/g)];
if (!files.some(([, src]) => src === "frame.js")) throw Error("Expected local V7 scene scripts");
const scripts = files.map(([, src]) => {
  const js = fs.readFileSync(path.join(dir, src), "utf8").replace(/<\/script/gi, "<\\/script");
  return "<script>\n" + js + "\n</script>";
});
if (!scripts.some((js) => js.includes("window.flightStory")))
  throw Error("Define window.flightStory in map.js first. See examples/ridge.");
const shell = fs.readFileSync(new URL("intro-player.html", import.meta.url), "utf8");
fs.writeFileSync(
  out,
  shell.replace("<!-- scene -->", () => scripts.join("\n")),
  { flag: "wx" },
);
console.log(path.resolve(out));
