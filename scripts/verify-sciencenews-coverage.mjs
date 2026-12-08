import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const sitemapIndexUrl = "https://www.sciencenews.org/sitemap_index.xml";
const localBaseUrl = process.env.BASE_URL ?? "http://127.0.0.1:3002";
const samplesPerPattern = Number(process.env.SAMPLES_PER_PATTERN ?? 3);
const headers = { "User-Agent": "Mozilla/5.0", Accept: "application/xml,text/xml,*/*" };

const cacheDirectory = path.resolve(".next", "sciencenews-sitemap-cache");
await mkdir(cacheDirectory, { recursive: true });

async function fetchText(url, attempts = 4) {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, { headers, signal: AbortSignal.timeout(15_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.text();
    } catch (error) {
      if (attempt === attempts) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 1_000));
    }
  }
}

async function fetchSitemap(url) {
  const cacheName = new URL(url).pathname.replace(/[^a-z0-9._-]+/gi, "_");
  const cachePath = path.join(cacheDirectory, cacheName);
  if (!cachePath.startsWith(`${cacheDirectory}${path.sep}`)) throw new Error("Unexpected sitemap cache path");
  try {
    const cached = await readFile(cachePath, "utf8");
    if (cached.includes("<urlset") || cached.includes("<sitemapindex")) return cached;
  } catch {
    // The cache is optional.
  }
  const xml = await fetchText(url);
  await writeFile(cachePath, xml);
  return xml;
}

function sitemapLocations(xml) {
  return [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1].replaceAll("&amp;", "&").trim());
}

function routePattern(url) {
  const segments = new URL(url).pathname.split("/").filter(Boolean);
  const first = segments[0] ?? "";
  if (!first) return "/";
  if (first === "article") return segments[1] === "tag" ? "/article/tag/:slug" : "/article/:slug";
  if (first === "archive") return "/archive/:slug";
  if (first === "blog") return segments.length === 3 ? "/blog/:category/:slug" : segments[1] ? "/blog/:category" : "/blog";
  if (first === "investors-lab") return "/investors-lab/:slug";
  if (first === "article-type") return "/article-type/:slug";
  if (first === "component-type") return "/component-type/:slug";
  if (first === "topic") return "/topic/:slug";
  if (first === "sn-magazine") return segments[1] ? "/sn-magazine/:slug" : "/sn-magazine";
  if (first === "author") return "/author/:slug";
  if (first === "authors") return "/authors";
  if (first === "collections") return segments[1] ? "/collections/:slug" : "/collections";
  if (first === "learning") {
    if (!segments[1]) return "/learning";
    if (segments[1] === "guide" && !segments[2]) return "/learning/guide";
    if (segments[1] === "guide" && segments[2] === "component") return segments[3] ? "/learning/guide/component/:slug" : "/learning/guide/component";
    if (segments[1] === "guide" && ["ngss", "cc-ela"].includes(segments[2])) return `/learning/guide/${segments[2]}/:slug`;
    if (segments[1] === "guide") return "/learning/guide/:slug";
    if (segments[1] === "category") return segments[2] ? "/learning/category/:slug" : "/learning/category";
    if (segments[1] === "search") return "/learning/search";
    return "/learning/:path";
  }
  if (first === "century") {
    if (!segments[1]) return "/century";
    if (segments[1] === "milestone" && segments[2]) return "/century/milestone/:slug";
    if (segments[1] === "connection" && segments[2]) return "/century/connection/:slug";
    return "/century/:theme";
  }
  if (first === "sponsored") return "/sponsored/:slug";
  if (first === "newsletters") return "/newsletters/:slug";
  if (first === "search") return "/search";
  if (first === "topics") return "/topics";
  if (first === "all-stories") return "/all-stories";
  if (segments.length > 1) return `/${first}/:slug`;
  return `/${first}`;
}

function isServiceRoute(url) {
  const pathname = new URL(url).pathname.replace(/\/$/, "");
  return [
    "/login",
    "/sign-in",
    "/give",
    "/donatenow",
    "/subscription",
    "/subscribe1",
    "/renewal",
    "/courtesy-subscribe",
    "/subscribe-courtesy",
    "/access-denied",
    "/explores",
    "/subscribe1-print-digital-offer",
    "/subscribe1-digital-annual",
    "/subscribe-to-science-news-2",
    "/subscribe-sciviz",
    "/subscribe-print",
    "/subscribe-to-explores",
    "/subscription-2",
    "/subscription-3",
    "/two-ways-to-subscribe",
    "/monthly-subscription",
    "/monthly-subscription-2",
    "/monthly-subscription-3",
    "/monthly-subscription-cta",
    "/monthly-subscription-email",
    "/monthly-subscription-paywall",
    "/monthly-mobile",
    "/thank-you",
    "/thank-you-sciviz",
    "/register-faq",
    "/print-subscribers-and-members",
  ].includes(pathname);
}

function isTemplateRoute(pattern) {
  if (pattern === "/") return true;
  if (/^\/[^/]+$/.test(pattern)) return !pattern.includes(":");
  return /^\/[a-z0-9-]+\/(?::[a-z-]+|[^/]+)(?:\/(?::[a-z-]+|[^/]+))?(?:\/(?::[a-z-]+|[^/]+))?(?:\/(?::[a-z-]+|[^/]+))?$/.test(pattern);
}

const index = await fetchSitemap(sitemapIndexUrl);
const shardUrls = sitemapLocations(index);
await writeFile(path.join(cacheDirectory, "_index.json"), JSON.stringify({
  fetchedAt: new Date().toISOString(),
  shardUrls,
}, null, 2));
const urlSet = new Set();
const failures = [];
let completed = 0;

async function worker() {
  while (true) {
    const current = completed;
    completed += 1;
    if (current >= shardUrls.length) return;
    try {
      const xml = await fetchSitemap(shardUrls[current]);
      for (const location of sitemapLocations(xml)) urlSet.add(location);
    } catch (error) {
      failures.push({ url: shardUrls[current], error: error.message });
    }
    if (completed % 50 === 0 || completed === shardUrls.length) {
      console.error(`Read ${completed}/${shardUrls.length} sitemap shards, ${urlSet.size} unique URLs`);
    }
  }
}

await Promise.all(Array.from({ length: 1 }, worker));
const urls = [...urlSet];
const groups = new Map();
for (const url of urls) {
  const pattern = routePattern(url);
  if (!groups.has(pattern)) groups.set(pattern, []);
  groups.get(pattern).push(url);
}

const patterns = [...groups.entries()]
  .map(([pattern, values]) => ({
    pattern,
    count: values.length,
    samples: values.slice(0, samplesPerPattern).map((url) => {
      const parsed = new URL(url);
      return parsed.pathname + parsed.search;
    }),
  }))
  .sort((left, right) => right.count - left.count);
const serviceUrls = urls.filter(isServiceRoute);
const unmapped = patterns.filter(({ pattern, samples }) =>
  !isTemplateRoute(pattern)
  && !isServiceRoute(`https://www.sciencenews.org${samples[0]}`)
);
const report = {
  generatedAt: new Date().toISOString(),
  sitemapShards: shardUrls.length,
  uniqueUrls: urls.length,
  coveredPrimaryUrls: urls.filter((url) => !isServiceRoute(url)).length,
  serviceUrls: serviceUrls.length,
  failures,
  patterns,
  unmapped,
};
await writeFile("docs/research/sciencenews/sitemap-coverage.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));

const routeChecks = [];
for (const group of patterns) {
  if (isServiceRoute(`https://www.sciencenews.org${group.samples[0]}`)) continue;
  for (const sample of group.samples) {
    try {
      const response = await fetch(`${localBaseUrl}${sample}`, {
        redirect: "manual",
        signal: AbortSignal.timeout(180_000),
      });
      const text = await response.text();
      const title = text.match(/<title>(.*?)<\/title>/)?.[1] ?? "";
      const h1 = text.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]
        ?.replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim() ?? "";
      routeChecks.push({
        pattern: group.pattern,
        sample,
        status: response.status,
        location: response.headers.get("location"),
        title,
        h1,
      });
    } catch (error) {
      routeChecks.push({ pattern: group.pattern, sample, failure: error.message });
    }
  }
}
await writeFile(
  "docs/research/sciencenews/sitemap-route-checks.json",
  JSON.stringify(routeChecks, null, 2),
);
console.log(JSON.stringify({ routeChecks }, null, 2));

const routeFailures = routeChecks.filter((result) =>
  result.failure
  || result.status === 500
);
if (failures.length || unmapped.length || routeFailures.length) process.exitCode = 1;
