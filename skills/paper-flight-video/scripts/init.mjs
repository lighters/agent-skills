// Combine the shared paper stage and the editorial files into an editable episode.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const [dest, example = "bridge", ...extra] = process.argv.slice(2);
if (!dest || extra.length || !["bridge", "fde", "ridge", "continuous", "inside", "world"].includes(example))
  throw Error("Usage: node scripts/init.mjs NEW_DIRECTORY [bridge|fde|ridge|continuous|inside|world]");
const folder = path.resolve(dest);
fs.mkdirSync(path.dirname(folder), { recursive: true });
fs.mkdirSync(folder); // Deliberately refuse to reuse an existing project.
for (const part of ["templates", "examples/" + example]) {
  for (const file of fs.readdirSync(path.join(root, part))) {
    fs.copyFileSync(path.join(root, part, file), path.join(folder, file), fs.constants.COPYFILE_EXCL);
  }
}
console.log(folder);
