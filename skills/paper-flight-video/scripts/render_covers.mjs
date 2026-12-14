import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";

const DEFAULT_CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

function parseArgs(argv) {
  const opts = {
    workDir: process.cwd(),
    out16x9: null,
    out9x16: null,
    file16x9: "cover-16x9.html",
    file9x16: "cover-9x16.html",
    chrome: DEFAULT_CHROME,
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--work-dir") opts.workDir = path.resolve(argv[++i]);
    else if (k === "--out-16x9") opts.out16x9 = path.resolve(argv[++i]);
    else if (k === "--out-9x16") opts.out9x16 = path.resolve(argv[++i]);
    else if (k === "--file-16x9") opts.file16x9 = argv[++i];
    else if (k === "--file-9x16") opts.file9x16 = argv[++i];
    else if (k === "--chrome") opts.chrome = argv[++i];
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv);
  const baseSlug = path.basename(opts.workDir).replace(/-src$/, "");
  const parentDir = path.dirname(opts.workDir);

  const covers = [
    {
      file: path.join(opts.workDir, opts.file16x9),
      out: opts.out16x9 || path.join(parentDir, `${baseSlug}-cover-16x9.png`),
      width: 1920,
      height: 1080,
    },
    {
      file: path.join(opts.workDir, opts.file9x16),
      out: opts.out9x16 || path.join(parentDir, `${baseSlug}-cover-9x16.png`),
      width: 1080,
      height: 1920,
    },
  ];

  const browser = await puppeteer.launch({
    executablePath: opts.chrome,
    headless: true,
    args: ["--disable-dev-shm-usage", "--font-render-hinting=none"],
  });

  try {
    for (const cov of covers) {
      if (!fs.existsSync(cov.file)) {
        throw new Error(`Missing cover template: ${cov.file}`);
      }
      fs.mkdirSync(path.dirname(cov.out), { recursive: true });
      const page = await browser.newPage();
      const errors = [];
      page.on("pageerror", (err) => errors.push(err));
      page.on("requestfailed", (req) => errors.push(Error(req.url())));
      await page.setViewport({ width: cov.width, height: cov.height, deviceScaleFactor: 1 });
      await page.goto(pathToFileURL(cov.file).href, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      if (errors.length) throw errors[0];
      await page.evaluate(() => {
        const title = document.querySelector(".title");
        if (!title?.innerText.trim()) throw Error("Missing poster title");
        const box = title.getBoundingClientRect();
        const lines = box.height / parseFloat(getComputedStyle(title).lineHeight);
        if (lines > 2.05 || title.scrollWidth > title.clientWidth + 1) throw Error("Poster title overflow");
        if (
          innerWidth === 1080 &&
          (box.top < 260 || document.querySelector(".subtitle").getBoundingClientRect().bottom > 1535)
        )
          throw Error("Vertical copy outside feed crop");
      });
      await page.screenshot({ path: cov.out, type: "png" });
      await page.close();
      console.log(`Rendered ${cov.out} (${cov.width}x${cov.height})`);
    }
  } finally {
    await browser.close();
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
