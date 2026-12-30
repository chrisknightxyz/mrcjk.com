// Turns the example websites in this folder into the pictures in public/examples:
//   node examples/render.cjs [name ...]     needs Playwright, cwebp or sharp, and the network for fonts
const { chromium } = require("playwright");
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");
const out = path.join(__dirname, "../public/examples");
const names = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(__dirname).filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5));
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const name of names)
    for (const [suffix, width, height, scale, max] of [["", 1440, 900, 1.25, 3300], ["-phone", 390, 844, 1.75, 3000]]) {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
      await page.goto(`file://${__dirname}/${name}.html`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      const full = await page.evaluate(() => [document.body.scrollHeight, document.documentElement.scrollWidth]);
      const shot = await page.screenshot({ clip: { x: 0, y: 0, width, height: Math.min(max, full[0]) }, fullPage: true });
      const info = await sharp(shot).webp({ quality: 78 }).toFile(path.join(out, `${name}${suffix}.webp`));
      console.log(name + suffix, `${info.width}x${info.height}`, Math.round(info.size / 1024) + "KB", "page", full.join("x"));
      await page.close();
    }
  await browser.close();
})();
