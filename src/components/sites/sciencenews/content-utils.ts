import "server-only";
import * as cheerio from "cheerio";
import sanitizeHtml from "sanitize-html";
import { localHref } from "./urls";

export function plainText(html = "") {
  return cheerio.load(html).text().replace(/\s+/g, " ").trim();
}

export function cleanHtml(html = "") {
  const $ = cheerio.load(html, null, false);
  $("script, style, form, noscript, aside.sn-conversion").remove();
  $("iframe").each((_, element) => {
    const src = $(element).attr("src");
    const title = $(element).attr("title") || "interactive or archived source";
    if (src) $(element).replaceWith(`<p class="embedded-reference"><a href="${src}">View ${title}</a></p>`);
    else $(element).remove();
  });
  $("a[href]").each((_, element) => {
    const href = $(element).attr("href");
    if (href) $(element).attr("href", localHref(href));
  });
  $("img").each((_, element) => {
    $(element).removeAttr("srcset").removeAttr("sizes").removeAttr("style");
    $(element).attr("loading", "lazy");
  });

  return sanitizeHtml($.html(), {
    allowedTags: [
      ...sanitizeHtml.defaults.allowedTags,
      "figure", "figcaption", "picture", "source", "img", "section", "div", "span", "time", "mark",
    ],
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      "*": ["class", "id"],
      a: ["href", "target", "rel", "class", "id"],
      img: ["src", "alt", "width", "height", "loading", "decoding", "class"],
      source: ["src", "type", "media"],
      time: ["datetime", "class"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https", "data"] },
    transformTags: {
      a: (_tagName, attribs) => ({
        tagName: "a",
        attribs: attribs.href?.startsWith("http") ? { ...attribs, target: "_blank", rel: "noopener noreferrer" } : attribs,
      }),
    },
  });
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric" }).format(new Date(value));
}
