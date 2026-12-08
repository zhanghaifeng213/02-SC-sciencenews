import { execFileSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const chromePath = process.env.CHROME_PATH;
if (!chromePath) throw new Error("CHROME_PATH is required");

const pages = [
  ["article", "https://www.sciencenews.org/article/theoretical-physics-ai-calculation"],
  ["topic", "https://www.sciencenews.org/topic/physics"],
  ["magazine", "https://www.sciencenews.org/sn-magazine/december-2026"],
  ["about", "https://www.sciencenews.org/about-science-news"],
];
const viewports = [
  ["desktop", { width: 1440, height: 1000 }],
  ["mobile", { width: 390, height: 844 }],
];

const output = path.resolve("docs/design-references/sciencenews/inner-pages");
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: chromePath });
const results = [];

for (const [pageName, url] of pages) {
  for (const [viewportName, viewport] of viewports) {
    const page = await browser.newPage({ viewport });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    try {
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45_000 });
      await page.waitForTimeout(2_500);
      const details = await page.evaluate(() => ({
        title: document.title,
        url: location.href,
        h1: document.querySelector("h1")?.textContent?.trim() ?? "",
        headings: [...document.querySelectorAll("main h2")].slice(0, 12).map((node) => node.textContent?.trim()),
        mainText: document.querySelector("main")?.innerText.slice(0, 1200) ?? "",
        bodyHeight: document.documentElement.scrollHeight,
        bodyClasses: document.body.className,
      }));
      await page.screenshot({ path: path.join(output, `${pageName}-${viewportName}.png`), fullPage: true });
      results.push({ pageName, viewportName, ...details, errors });
    } catch (error) {
      results.push({ pageName, viewportName, url, failure: error.message, errors });
    } finally {
      await page.close();
    }
  }
}

await browser.close();
execFileSync(process.execPath, ["scripts/compress-sciencenews-screenshots.mjs"], { stdio: "inherit" });
await writeFile(path.join(output, "inspection.json"), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
