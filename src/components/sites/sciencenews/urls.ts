const scienceNewsHosts = new Set(["sciencenews.org", "www.sciencenews.org"]);
const servicePaths = [
  "/sign-in",
  "/give",
  "/subscription",
  "/subscribe1",
  "/give-a-gift",
  "/wp-admin",
  "/wp-login",
];

export const scienceNewsOrigin = "https://www.sciencenews.org";

export function localHref(href: string) {
  if (!href || href.startsWith("#") || href.startsWith("/") || href.startsWith("mailto:") || href.startsWith("tel:")) {
    return href;
  }

  try {
    const url = new URL(href);
    if (!scienceNewsHosts.has(url.hostname)) return href;
    if (servicePaths.some((path) => url.pathname === path || url.pathname.startsWith(`${path}/`))) return href;
    return `${url.pathname}${url.search}${url.hash}` || "/";
  } catch {
    return href;
  }
}

export function sourceHref(pathname: string) {
  return new URL(pathname, scienceNewsOrigin).toString();
}
