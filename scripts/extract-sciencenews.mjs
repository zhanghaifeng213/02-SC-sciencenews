import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH });
const page = await browser.newPage();
await page.route("**/*", (route) => route.abort());
await page.setContent(fs.readFileSync(process.env.SOURCE_HTML, "utf8"), { waitUntil: "domcontentloaded" });
const extracted = await page.evaluate(() => {
  const text = (node) => node?.textContent?.replace(/\s+/g, " ").trim() || "";
  const story = (node) => {
    const heading = node.querySelector("h3, h4");
    const image = node.querySelector("img");
    const category = node.querySelector('[class*="eyebrow"]');
    return {
      title: text(heading), href: heading?.querySelector("a")?.href || "",
      category: text(category), categoryHref: category?.href || "",
      author: [...node.querySelectorAll(".byline-link")].map(text).join(" and "),
      date: text(node.querySelector("time")), excerpt: text(node.querySelector('[class*="excerpt"]')),
      image: image?.getAttribute("data-orig-file") || image?.getAttribute("srcset")?.split(" ")[0] || image?.src || "", alt: image?.alt || "",
      video: node.classList.contains("play-icon"),
    };
  };
  return {
    featured: [...document.querySelectorAll('[class*="featured-articles__list"] article')].map(story),
    trending: [...document.querySelectorAll('[class*="carousel__wrapper"]')].map(story),
    scientists: [...document.querySelectorAll('[class*="featured-media__list"] article')].map(story),
    groups: [...document.querySelectorAll('[class*="term-river-grid__group"]')].map((node) => ({
      category: text(node.querySelector("header")), categoryHref: node.querySelector("header a")?.href || "",
      stories: [...node.querySelectorAll("li")].map(story),
    })),
    logo: document.querySelector('svg[viewBox="0 0 330 50"]').outerHTML,
    social: [...document.querySelectorAll('[class*="follow-us__wrapper"] a')].map((a) => ({ label: a.getAttribute("aria-label") || text(a), href: a.href })),
  };
});
const mappings = fs.readFileSync("scripts/download-sciencenews-assets.ps1", "utf8");
const assets = [...mappings.matchAll(/'([^']+\.jpg)' = '([^']+)'/g)];
function localize(story) {
  const match = assets.find(([, , url]) => url.split("?")[0] === story.image.split("?")[0]);
  if (story.image && !match) throw new Error(`Missing local asset: ${story.image}`);
  return { ...story, image: match ? `/sites/sciencenews/images/${match[1]}` : "" };
}
const data = {
  featured: extracted.featured.map(localize), trending: extracted.trending.map(localize),
  scientists: extracted.scientists.map(localize),
  groups: extracted.groups.map((group) => ({ ...group, stories: group.stories.map(localize) })),
  social: extracted.social,
};
fs.mkdirSync("src/components/sites/sciencenews", { recursive: true });
fs.mkdirSync("agent_memory/archive", { recursive: true });
fs.writeFileSync("src/components/sites/sciencenews/content.json", JSON.stringify(data, null, 2) + "\n");
fs.writeFileSync("public/sites/sciencenews/logo.svg", extracted.logo);
console.log({ featured: data.featured.length, trending: data.trending.length, scientists: data.scientists.length, groups: data.groups.length });
await browser.close();
