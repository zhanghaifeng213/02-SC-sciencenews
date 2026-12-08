const scienceNewsHosts = new Set(["sciencenews.org", "www.sciencenews.org"]);
const servicePaths = [
  "/sign-in",
  "/login",
  "/give",
  "/donatenow",
  "/subscription",
  "/subscribe1",
  "/renewal",
  "/courtesy-subscribe",
  "/subscribe-courtesy",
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
  "/access-denied",
  "/explores",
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
