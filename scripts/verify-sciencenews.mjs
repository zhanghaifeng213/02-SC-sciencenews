import fs from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
const baseUrl = process.env.PREVIEW_URL || "http://127.0.0.1:3001";
const result = [];
try {
  for (const [name, width, height] of [["desktop", 1440, 1000], ["mobile", 390, 844], ["wide", 1920, 1080], ["tablet", 820, 1180]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
    const errors = [];
    const failed = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => { if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`); });
    await page.goto(baseUrl, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => {
      document.querySelectorAll("img").forEach((image) => { image.loading = "eager"; });
    });
    await page.waitForFunction(() => [...document.images].every((image) => image.complete));
    await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => {}))));
    const brokenImages = await page.evaluate(() => [...document.images].filter((image) => image.naturalWidth === 0).map((image) => image.src));
    assert.deepEqual(brokenImages, [], `${name}: broken images`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, `${name}: horizontal overflow`);
    const geometry = await page.evaluate(() => [...document.querySelectorAll("main section")].map((section) => ({
      name: section.getAttribute("aria-label") || section.querySelector("h2")?.textContent,
      top: Math.round(section.getBoundingClientRect().top + scrollY), height: Math.round(section.getBoundingClientRect().height),
    })));
    // Capture after every lazy image is decoded, at the original viewport and scroll position.
    await page.screenshot({ path: `docs/design-references/sciencenews/local-${name}-top.png` });
    await page.screenshot({ path: `docs/design-references/sciencenews/local-${name}-full.png`, fullPage: true });
    const rail = page.getByLabel("Trending stories", { exact: true });
    await page.getByRole("button", { name: "Next trending stories", exact: true }).click();
    await page.waitForFunction(() => {
      const rail = document.querySelector('[aria-label="Trending stories"]');
      return rail.scrollLeft > 0;
    });
    const nextPosition = await rail.evaluate((element) => element.scrollLeft);
    assert(nextPosition > 0, `${name}: next carousel control`);
    await page.getByRole("button", { name: "Previous trending stories", exact: true }).click();
    await page.waitForFunction(() => document.querySelector('[aria-label="Trending stories"]').scrollLeft === 0);
    // Exercise keyboard navigation and wrapping back to the last page.
    await rail.focus();
    await rail.press("ArrowLeft");
    await page.waitForFunction(() => document.querySelector('[aria-label="Trending stories"]').scrollLeft > 0);
    await page.evaluate(() => window.scrollTo(0, 0));
    const menu = page.getByRole("button", { name: "Menu", exact: true });
    await menu.click();
    await page.getByRole("navigation", { name: "Expanded navigation", exact: true }).waitFor({ state: "visible" });
    await page.screenshot({ path: `docs/design-references/sciencenews/local-${name}-menu.png` });
    await page.keyboard.press("Escape");
    assert.equal(await page.getByRole("navigation", { name: "Expanded navigation", exact: true }).count(), 0);
    await page.getByRole("button", { name: "Open search", exact: true }).click();
    await page.getByRole("searchbox", { name: "Search Science News", exact: true }).fill("black holes");
    const searchAction = await page.getByRole("search").getAttribute("action");
    assert.equal(searchAction, "https://www.sciencenews.org");
    await page.screenshot({ path: `docs/design-references/sciencenews/local-${name}-search.png` });
    await page.keyboard.press("Escape");
    const email = page.getByRole("textbox", { name: "Email address" });
    await email.fill("not-an-email");
    assert.equal(await email.evaluate((input) => input.checkValidity()), false);
    await email.fill("preview@example.com");
    assert.equal(await email.evaluate((input) => input.checkValidity()), true);
    // Validate the outgoing destination without submitting user information.
    assert.equal(await email.evaluate((input) => input.form.action), "https://www.sciencenews.org/newsletters");
    assert.deepEqual(errors, [], `${name}: runtime errors`);
    assert.deepEqual(failed, [], `${name}: failed HTTP responses`);
    result.push({ viewport: name, width, height, geometry, checks: { images: "pass", overflow: "pass", carousel: "pass", menu: "pass", search: "pass", newsletterValidation: "pass", runtimeErrors: errors, failedResponses: failed } });
    await page.close();
  }
  fs.writeFileSync("docs/research/sciencenews/verification.json", JSON.stringify(result, null, 2) + "\n");
  console.log(JSON.stringify(result, null, 2));
} finally {
  await browser.close();
}
execFileSync(process.execPath, ["scripts/compress-sciencenews-screenshots.mjs"], { stdio: "inherit" });
