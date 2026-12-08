import "server-only";

const apiRoot = "https://www.sciencenews.org/wp-json/wp/v2";
const detailFields = [
  "id", "date", "slug", "type", "link", "title", "content", "excerpt", "featured_media",
  "meta", "parsely", "jetpack_featured_media_url", "_links", "_embedded",
].join(",");
const listFields = [
  "id", "date", "slug", "type", "link", "title", "excerpt", "featured_media",
  "parsely", "jetpack_featured_media_url", "_links", "_embedded",
].join(",");

export type WpRendered = { rendered?: string };
export type WpMedia = {
  source_url?: string;
  alt_text?: string;
  caption?: WpRendered;
  sn_credit?: string;
};
export type WpTerm = {
  id: number;
  name: string;
  slug: string;
  taxonomy: string;
  description?: string;
  count?: number;
  parent?: number;
};
export type WpItem = {
  id: number;
  date: string;
  slug: string;
  type: string;
  link: string;
  title: WpRendered;
  content?: WpRendered;
  excerpt?: WpRendered;
  featured_media?: number;
  jetpack_featured_media_url?: string;
  meta?: Record<string, unknown>;
  parsely?: { meta?: { author?: Array<{ name?: string }> | string[]; creator?: string[]; articleSection?: string } };
  _embedded?: {
    "wp:featuredmedia"?: WpMedia[];
    "wp:term"?: WpTerm[][];
  };
};

type CollectionResult<T> = { items: T[]; total: number; totalPages: number };

function apiUrl(endpoint: string, params: Record<string, string | number | undefined>) {
  const url = new URL(`${apiRoot}/${endpoint}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  });
  return url;
}

async function request(endpoint: string, params: Record<string, string | number | undefined>) {
  const response = await fetch(apiUrl(endpoint, params), {
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(15_000),
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    if (response.status === 400 || response.status === 404) return null;
    throw new Error(`Science News API returned ${response.status}`);
  }
  return response;
}

export async function getItem(endpoint: string, slug: string) {
  const response = await request(endpoint, { slug, _embed: 1, _fields: detailFields, per_page: 5 });
  if (!response) return null;
  const items = await response.json() as WpItem[];
  return items[0] ?? null;
}

export async function getPageByPath(pathname: string) {
  const slug = pathname.split("/").filter(Boolean).at(-1);
  if (!slug) return null;
  const response = await request("pages", { slug, _embed: 1, _fields: detailFields, per_page: 10 });
  if (!response) return null;
  const items = await response.json() as WpItem[];
  const normalized = pathname.replace(/\/$/, "") || "/";
  return items.find((item) => {
    try { return new URL(item.link).pathname.replace(/\/$/, "") === normalized; } catch { return false; }
  }) ?? null;
}

export async function getCollection(endpoint: string, params: Record<string, string | number | undefined> = {}): Promise<CollectionResult<WpItem>> {
  const response = await request(endpoint, { per_page: 12, page: 1, _embed: 1, _fields: listFields, ...params });
  if (!response) return { items: [], total: 0, totalPages: 0 };
  return {
    items: await response.json() as WpItem[],
    total: Number(response.headers.get("x-wp-total") ?? 0),
    totalPages: Number(response.headers.get("x-wp-totalpages") ?? 0),
  };
}

export async function getTopic(slug: string) {
  const response = await request("topic", { slug, per_page: 5 });
  if (!response) return null;
  const items = await response.json() as WpTerm[];
  return items[0] ?? null;
}

export async function getTopics() {
  const response = await request("topic", { per_page: 100, hide_empty: 1, orderby: "name" });
  return response ? await response.json() as WpTerm[] : [];
}

export async function getPostsByIds(ids: number[]) {
  if (!ids.length) return [];
  const result = await getCollection("posts", {
    include: ids.join(","),
    per_page: Math.min(ids.length, 100),
    orderby: "include",
  });
  return result.items;
}

export function featuredMedia(item: WpItem) {
  const media = item._embedded?.["wp:featuredmedia"]?.[0];
  return {
    url: media?.source_url || item.jetpack_featured_media_url || "",
    alt: media?.alt_text || "",
    caption: media?.caption?.rendered || "",
    credit: media?.sn_credit || "",
  };
}

export function itemTerms(item: WpItem, taxonomy?: string) {
  return (item._embedded?.["wp:term"] ?? []).flat().filter((term) => !taxonomy || term.taxonomy === taxonomy);
}
