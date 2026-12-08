import { execFileSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const baseUrl = process.env.BASE_URL ?? "http://127.0.0.1:3003";
const chromePath = process.env.CHROME_PATH;
if (!chromePath) throw new Error("CHROME_PATH is required");

const routes = [
  "/",
  "/article/theoretical-physics-ai-calculation",
  "/topic/physics",
  "/topic/physics?page=2",
  "/sn-magazine/december-2026",
  "/sn-magazine",
  "/all-stories/",
  "/archive/2-million-year-old-man-speaks",
  "/blog/context/murray-gell-mann-totalitarian-principle-modern-plato-plenitude",
  "/investors-lab/the-dark-matter-in-your-dinner",
  "/about-science-news",
  "/search?s=physics",
  "/topics/",
  "/authors/",
  "/author/nikk-ogasa",
  "/collections/",
  "/collections/voyager",
  "/learning/",
  "/learning/guide/",
  "/learning/guide/t-rex-footprints-and-antibiotic-resistance",
  "/learning/guide/component/turning-down-the-heat",
  "/learning/category/data-analysis",
  "/century/",
  "/century/space-galaxy-exoplanets-solar-system",
  "/century/milestone/touching-the-sun",
  "/century/milestones/",
  "/century/connections/",
  "/blog/context/",
  "/article-type/50-years-ago",
  "/newsletters/",
  "/newsletters/archive-coronavirus-update",
  "/bad-route-no-such-content",
];
const viewports = [["desktop", { width: 1440, height: 900 }], ["mobile", { width: 390, height: 844 }]];
const screenshotRoutes = new Set([
  "/article/theoretical-physics-ai-calculation",
  "/topic/physics",
  "/sn-magazine/december-2026",
  "/about-science-news",
]);
const output = path.resolve("docs/design-references/sciencenews/inner-pages");
await mkdir(output, { recursive: true });

const browser = await chromium.launch({ headless: true, executablePath: chromePath });
const results = [];
for (const [viewportName, viewport] of viewports) {
  const page = await browser.newPage({ viewport });
  for (const route of routes) {
    const pageErrors = [];
    const failedRequests = [];
    const onError = (error) => pageErrors.push(error.message);
    const onFailed = (request) => {
      const reason = request.failure()?.errorText ?? "failed";
      if (reason !== "net::ERR_ABORTED") failedRequests.push(`${request.method()} ${request.url()} ${reason}`);
    };
    page.on("pageerror", onError);
    page.on("requestfailed", onFailed);
    try {
      const response = await page.goto(`${baseUrl}${route}`, { waitUntil: "domcontentloaded", timeout: 60_000 });
      await page.waitForTimeout(1_500);
      const result = await page.evaluate(() => ({
        title: document.title,
        h1: document.querySelector("h1")?.textContent?.trim().replace(/\s+/g, " ") ?? "",
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        localInternalLinks: [...document.querySelectorAll("a[href]")].filter((link) => {
          try { return new URL(link.href).origin === location.origin; } catch { return false; }
        }).length,
        sourceInternalLinks: [...document.querySelectorAll("a[href^='https://www.sciencenews.org']")].map((link) => link.getAttribute("href")).filter(Boolean),
      }));
      results.push({ viewportName, route, status: response?.status(), ...result, pageErrors, failedRequests });
      if (screenshotRoutes.has(route)) {
        await page.evaluate(async () => {
          for (let y = 0; y < document.documentElement.scrollHeight; y += Math.max(500, window.innerHeight * .8)) {
            window.scrollTo(0, y);
            await new Promise((resolve) => setTimeout(resolve, 40));
          }
          window.scrollTo(0, 0);
        });
        await page.waitForTimeout(500);
        const safe = route.slice(1).replaceAll("/", "-");
        await page.screenshot({ path: path.join(output, `local-${safe}-${viewportName}.png`), fullPage: true });
      }
    } catch (error) {
      results.push({ viewportName, route, failure: error.message, pageErrors, failedRequests });
    } finally {
      page.off("pageerror", onError);
      page.off("requestfailed", onFailed);
    }
  }
  await page.close();
}
await browser.close();
execFileSync(process.execPath, ["scripts/compress-sciencenews-screenshots.mjs"], { stdio: "inherit" });
await writeFile(path.join(output, "local-verification.json"), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));

const failures = results.filter((result) => result.failure || result.overflow || result.pageErrors?.length || result.failedRequests?.length || (result.route === "/bad-route-no-such-content" ? result.status !== 404 : result.status !== 200));
if (failures.length) {
  console.error(`Verification failures: ${failures.length}`);
  process.exitCode = 1;
}
