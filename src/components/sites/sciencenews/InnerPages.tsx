/* eslint-disable @next/next/no-img-element */
import { notFound } from "next/navigation";
import Link from "next/link";
import { Header } from "./Header";
import { Footer } from "./ScienceNewsHome";
import { cleanHtml, formatDate, plainText } from "./content-utils";
import {
  featuredMedia,
  getCollection,
  getItem,
  getPageByPath,
  getPostsByIds,
  getTopic,
  getTopics,
  itemTerms,
  type WpItem,
  type WpTerm,
} from "./sn-api";
import { localHref, sourceHref } from "./urls";
import styles from "./inner-pages.module.css";

type SearchValues = Record<string, string | string[] | undefined>;

function titleOf(item: WpItem) {
  return plainText(item.title.rendered);
}

function excerptOf(item: WpItem) {
  return plainText(item.excerpt?.rendered);
}

function authorOf(item: WpItem) {
  const authors = item.parsely?.meta?.author;
  if (Array.isArray(authors)) {
    const names = authors.map((author) => typeof author === "string" ? author : author?.name).filter(Boolean);
    if (names.length) return names.join(" and ");
  }
  const creators = item.parsely?.meta?.creator;
  return Array.isArray(creators) ? creators.filter(Boolean).join(" and ") : "Science News Staff";
}

function topicOf(item: WpItem) {
  const terms = itemTerms(item, "topic");
  const section = item.parsely?.meta?.articleSection;
  return terms.find((term) => term.name === section) ?? terms[0];
}

function asString(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function matchesPath(item: WpItem, pathname: string) {
  try { return new URL(item.link).pathname.replace(/\/$/, "") === pathname.replace(/\/$/, ""); } catch { return false; }
}

function pageNumber(searchParams: SearchValues) {
  const value = Number(asString(searchParams.page));
  return Number.isInteger(value) && value > 0 ? value : 1;
}

function ItemCard({ item, prominent = false }: { item: WpItem; prominent?: boolean }) {
  const media = featuredMedia(item);
  const topic = topicOf(item);
  return <article className={`${styles.itemCard} ${prominent ? styles.prominentCard : ""}`}>
    {media.url && <a className={styles.itemImage} href={localHref(item.link)} tabIndex={-1} aria-hidden="true">
      <img src={media.url} alt={media.alt} loading="lazy" />
    </a>}
    <div className={styles.itemCopy}>
      {topic && <a className={styles.eyebrow} href={`/topic/${topic.slug}`}>{topic.name}</a>}
      <h2><a href={localHref(item.link)}>{titleOf(item)}</a></h2>
      {excerptOf(item) && <p className={styles.summary}>{excerptOf(item)}</p>}
      <p className={styles.byline}>By {authorOf(item)} <span aria-hidden="true">·</span> <time dateTime={item.date}>{formatDate(item.date)}</time></p>
    </div>
  </article>;
}

function Newsletter() {
  return <section className={styles.newsletter} aria-labelledby="inner-newsletter-title">
    <h2 id="inner-newsletter-title">✉ Sign up for our newsletter</h2>
    <p>We summarize the week&apos;s scientific breakthroughs every Thursday.</p>
    <form action="/newsletters" method="get"><label className={styles.srOnly} htmlFor="inner-email">Email</label><input id="inner-email" name="email" type="email" placeholder="Email" required /><button type="submit">Sign up</button></form>
    <small>By subscribing, you agree to our <Link href="/terms-of-service">Terms</Link> &amp; <Link href="/privacy-policy">Privacy Policy</Link>. You must be 13 or older to sign up.</small>
  </section>;
}

function Pager({ pathname, current, totalPages, query }: { pathname: string; current: number; totalPages: number; query?: string }) {
  if (totalPages <= 1) return null;
  const values = [...new Set([1, Math.max(1, current - 1), current, Math.min(totalPages, current + 1), totalPages])];
  const href = (page: number) => `${pathname}?${query ? `${query}&` : ""}page=${page}`;
  return <nav className={styles.pager} aria-label="Pagination Navigation">
    {current > 1 && <a href={href(current - 1)} aria-label="Previous page">‹</a>}
    {values.map((page, index) => <span key={page}>
      {index > 0 && page - values[index - 1] > 1 && <i aria-hidden="true">…</i>}
      <a href={href(page)} aria-current={page === current ? "page" : undefined}>{page}</a>
    </span>)}
    {current < totalPages && <a href={href(current + 1)} aria-label="Next page">›</a>}
  </nav>;
}

function PageShell({ children }: { children: React.ReactNode }) {
  return <><Header />{children}<Footer /></>;
}

async function ArticlePage({ item }: { item: WpItem }) {
  const media = featuredMedia(item);
  const topic = topicOf(item);
  const deck = typeof item.meta?.deck === "string" ? item.meta.deck : excerptOf(item);
  const access = typeof item.meta?.access === "string" ? item.meta.access : "";
  const restricted = Boolean(access);
  const citations = typeof item.meta?.article_citations === "string" ? cleanHtml(item.meta.article_citations) : "";
  const body = cleanHtml(item.content?.rendered);

  return <PageShell>
    <main id="content" className={styles.articlePage}>
      {media.url && <figure className={styles.articleHero}>
        <img src={media.url} alt={media.alt} />
        {(media.caption || media.credit) && <figcaption><span dangerouslySetInnerHTML={{ __html: cleanHtml(media.caption) }} /><span dangerouslySetInnerHTML={{ __html: cleanHtml(media.credit) }} /></figcaption>}
      </figure>}
      <header className={styles.articleHeader}>
        {topic && <a className={styles.eyebrow} href={`/topic/${topic.slug}`}>{topic.name}</a>}
        <h1>{titleOf(item)}</h1>
        {deck && <p className={styles.deck}>{plainText(deck)}</p>}
        <p className={styles.articleByline}>By {authorOf(item)}</p>
        <time dateTime={item.date}>{formatDate(item.date)} at {new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(item.date))}</time>
      </header>
      <div className={styles.articleLayout}>
        <article className={styles.richText}>
          {restricted ? <div className={styles.accessNotice}>
            <h2>Subscriber access</h2>
            <p>This story is marked as subscriber-only by Science News. The local clone does not bypass account or payment access.</p>
            {excerptOf(item) && <p>{excerptOf(item)}</p>}
            <a href={sourceHref(new URL(item.link).pathname)}>Open the original story</a>
          </div> : <div dangerouslySetInnerHTML={{ __html: body }} />}
          {!restricted && citations && <section className={styles.citations}><h2>Citations</h2><div dangerouslySetInnerHTML={{ __html: citations }} /></section>}
        </article>
        <aside className={styles.articleAside}><h2>Science News</h2><p>Independent journalism about science, medicine and technology since 1921.</p><Link href="/all-stories/">Browse more stories</Link></aside>
      </div>
    </main>
  </PageShell>;
}

async function TopicPage({ term, searchParams }: { term: WpTerm; searchParams: SearchValues }) {
  const current = pageNumber(searchParams);
  const result = await getCollection("posts", { topic: term.id, page: current, per_page: 12 });
  const featured = current === 1 ? result.items.slice(0, 3) : [];
  const stories = current === 1 ? result.items.slice(3) : result.items;
  return <PageShell>
    <main id="content" className={styles.listPage}>
      <header className={styles.listHeader}><h1>{term.name}</h1>{term.description && <p>{plainText(term.description)}</p>}</header>
      {featured.length > 0 && <section className={styles.topicFeatured} aria-label={`Featured ${term.name} stories`}>
        <ItemCard item={featured[0]} prominent />
        <div>{featured.slice(1).map((item) => <ItemCard key={item.id} item={item} />)}</div>
      </section>}
      {current === 1 && <Newsletter />}
      <section className={styles.storyListing} aria-labelledby="more-stories-title">
        <h2 id="more-stories-title">More Stories in {term.name}</h2>
        <div>{stories.map((item) => <ItemCard key={item.id} item={item} />)}</div>
      </section>
      <Pager pathname={`/topic/${term.slug}`} current={current} totalPages={result.totalPages} />
    </main>
  </PageShell>;
}

async function CollectionPage({ endpoint, title, pathname, searchParams, filter }: {
  endpoint: string; title: string; pathname: string; searchParams: SearchValues; filter?: Record<string, string | number | undefined>;
}) {
  const current = pageNumber(searchParams);
  const result = await getCollection(endpoint, { page: current, per_page: 15, ...filter });
  return <PageShell>
    <main id="content" className={styles.listPage}>
      <header className={styles.listHeader}><h1>{title}</h1></header>
      <div className={styles.collectionGrid}>{result.items.map((item) => <ItemCard key={item.id} item={item} />)}</div>
      {!result.items.length && <p className={styles.emptyState}>No matching stories were found.</p>}
      <Pager pathname={pathname} current={current} totalPages={result.totalPages} />
    </main>
  </PageShell>;
}

async function TopicsIndex() {
  const topics = await getTopics();
  const parents = topics.filter((topic) => !topic.parent);
  return <PageShell>
    <main id="content" className={styles.listPage}>
      <header className={styles.listHeader}><h1>All Topics</h1><p>Explore the latest Science News coverage across every field.</p></header>
      <div className={styles.topicGrid}>{parents.map((topic) => <article key={topic.id}>
        <h2><a href={`/topic/${topic.slug}`}>{topic.name}</a></h2>
        {topic.description && <p>{plainText(topic.description)}</p>}
        <a href={`/topic/${topic.slug}`}>View {topic.count ?? ""} stories</a>
      </article>)}</div>
    </main>
  </PageShell>;
}

type IssueSettings = {
  electronic_edition?: string;
  cover_story?: number;
  issue_features?: number[];
  editors_note?: number;
  feature?: number[];
  "reviews-and-previews"?: number;
  "science-visualized"?: number;
  "column-heading"?: string;
  "column-article"?: number;
  articles?: number[];
  volume?: string;
  edition?: string;
};

function issueSettings(item: WpItem) {
  const raw = item.meta?.["magazine-issue-settings"];
  return raw && typeof raw === "object" ? raw as IssueSettings : {};
}

function MagazineGroup({ heading, items }: { heading: string; items: WpItem[] }) {
  if (!items.length) return null;
  return <section className={styles.magazineGroup}><h2>{heading}</h2><div>{items.map((item) => <ItemCard key={item.id} item={item} />)}</div></section>;
}

async function MagazinePage({ item }: { item: WpItem }) {
  const settings = issueSettings(item);
  const ids = [settings.cover_story, settings.editors_note, ...(settings.issue_features ?? []), ...(settings.feature ?? []), settings["reviews-and-previews"], settings["science-visualized"], settings["column-article"], ...(settings.articles ?? [])].filter((id): id is number => typeof id === "number");
  const posts = await getPostsByIds([...new Set(ids)]);
  const byId = new Map(posts.map((post) => [post.id, post]));
  const select = (values: Array<number | undefined>) => values.map((id) => id ? byId.get(id) : undefined).filter((post): post is WpItem => Boolean(post));
  const media = featuredMedia(item);
  const featured = select([settings.cover_story, settings.editors_note, ...(settings.issue_features ?? [])]);
  return <PageShell>
    <main id="content" className={styles.magazinePage}>
      <header className={styles.magazineHeader}>
        <div><h1>Current Issue</h1><p>{titleOf(item)} {settings.volume && <>· Vol. {settings.volume}</>} {settings.edition && <>· No. {settings.edition}</>}</p></div>
        <div>{settings.electronic_edition && <a className={styles.outlineButton} href={settings.electronic_edition}>Download PDF</a>}<Link className={styles.outlineButton} href="/sn-magazine">Archive issues</Link></div>
      </header>
      <section className={styles.issueLead}>
        {media.url && <img src={media.url} alt={media.alt || `${titleOf(item)} cover of Science News`} />}
        <div>{featured.map((post, index) => <ItemCard key={post.id} item={post} prominent={index === 0} />)}<a className={styles.subscribeButton} href="https://www.sciencenews.org/subscription/">Subscribe</a></div>
      </section>
      <div className={styles.magazineTriptych}>
        <MagazineGroup heading="Reviews & Previews" items={select([settings["reviews-and-previews"]])} />
        <MagazineGroup heading="Science Visualized" items={select([settings["science-visualized"]])} />
        <MagazineGroup heading={settings["column-heading"] || "Column"} items={select([settings["column-article"]])} />
      </div>
      <MagazineGroup heading="Features" items={select(settings.feature ?? [])} />
      <MagazineGroup heading={`More Stories from the ${titleOf(item)} issue`} items={select(settings.articles ?? [])} />
    </main>
  </PageShell>;
}

async function MagazineArchive({ searchParams }: { searchParams: SearchValues }) {
  const current = pageNumber(searchParams);
  const result = await getCollection("magazine_issue", { page: current, per_page: 12 });
  return <PageShell>
    <main id="content" className={styles.listPage}>
      <header className={styles.listHeader}><h1>Science News Magazine</h1><p>Browse current and past issues.</p></header>
      <div className={styles.issueGrid}>{result.items.map((issue) => {
        const media = featuredMedia(issue);
        return <article key={issue.id}>{media.url && <a href={localHref(issue.link)}><img src={media.url} alt={media.alt || `${titleOf(issue)} cover`} /></a>}<h2><a href={localHref(issue.link)}>{titleOf(issue)}</a></h2></article>;
      })}</div>
      <Pager pathname="/sn-magazine" current={current} totalPages={result.totalPages} />
    </main>
  </PageShell>;
}

async function StandardPage({ item }: { item: WpItem }) {
  const media = featuredMedia(item);
  return <PageShell>
    <main id="content" className={styles.standardPage}>
      <h1>{titleOf(item)}</h1>
      {media.url && <img className={styles.standardHero} src={media.url} alt={media.alt} />}
      <article className={styles.richText} dangerouslySetInnerHTML={{ __html: cleanHtml(item.content?.rendered) }} />
    </main>
  </PageShell>;
}

async function SearchPage({ searchParams }: { searchParams: SearchValues }) {
  const query = asString(searchParams.s)?.trim() ?? "";
  if (!query) return <PageShell><main id="content" className={styles.listPage}><header className={styles.listHeader}><h1>Search Science News</h1></header><form className={styles.largeSearch} action="/search"><input name="s" type="search" placeholder="Search" aria-label="Search Science News" required /><button type="submit">Search</button></form></main></PageShell>;
  return <CollectionPage endpoint="posts" title={`Search results for “${query}”`} pathname="/search" searchParams={searchParams} filter={{ search: query }} />;
}

async function findGenericContent(pathname: string, slug: string) {
  const page = await getPageByPath(pathname);
  if (page) return page;
  const endpoints = ["sn_interactive", "educators_guide", "investors_lab", "sponsored_content", "milestone", "sn-theme"];
  const matches = await Promise.all(endpoints.map((endpoint) => getItem(endpoint, slug).catch(() => null)));
  return matches.find((item) => {
    if (!item) return false;
    try { return new URL(item.link).pathname.replace(/\/$/, "") === pathname.replace(/\/$/, ""); } catch { return false; }
  }) ?? null;
}

export async function ScienceNewsInnerPage({ segments, searchParams }: { segments: string[]; searchParams: SearchValues }) {
  const [section, ...rest] = segments;
  const slug = segments.at(-1);
  const hasNestedPath = rest.length > 0;
  const pathname = `/${segments.join("/")}`;

  if (section === "search") return <SearchPage searchParams={searchParams} />;
  if (section === "topics") return <TopicsIndex />;
  if (section === "all-stories") return <CollectionPage endpoint="posts" title="All Stories" pathname="/all-stories/" searchParams={searchParams} />;
  if (section === "sn-magazine" && !hasNestedPath) return <MagazineArchive searchParams={searchParams} />;
  if (section === "sn-magazine" && hasNestedPath && slug) {
    const item = await getItem("magazine_issue", slug);
    if (item && matchesPath(item, pathname)) return <MagazinePage item={item} />;
  }
  if (section === "topic" && !hasNestedPath) return <TopicsIndex />;
  if (section === "topic" && hasNestedPath && slug) {
    const term = await getTopic(slug);
    if (term) return <TopicPage term={term} searchParams={searchParams} />;
  }
  if ((section === "article" || section === "archive" || section === "blog" || section === "investors-lab") && !hasNestedPath) {
    const endpoint = section === "article" ? "posts" : section === "investors-lab" ? "investors_lab" : section;
    const title = section === "article" ? "All Stories" : section === "investors-lab" ? "Investors Lab" : section === "blog" ? "Blogs" : "Science News Archive";
    return <CollectionPage endpoint={endpoint} title={title} pathname={`/${section}`} searchParams={searchParams} />;
  }
  if (slug && hasNestedPath && section === "article") {
    const item = await getItem("posts", slug);
    if (item && matchesPath(item, pathname)) return <ArticlePage item={item} />;
  }
  if (slug && hasNestedPath && section === "archive") {
    const item = await getItem("archive", slug);
    if (item && matchesPath(item, pathname)) return <ArticlePage item={item} />;
  }
  if (slug && hasNestedPath && section === "blog") {
    const item = await getItem("blog", slug);
    if (item && matchesPath(item, pathname)) return <ArticlePage item={item} />;
  }
  if (slug && hasNestedPath && section === "investors-lab") {
    const item = await getItem("investors_lab", slug);
    if (item && matchesPath(item, pathname)) return <ArticlePage item={item} />;
  }
  if (slug) {
    const item = await findGenericContent(pathname, slug);
    if (item) return item.type === "page" ? <StandardPage item={item} /> : <ArticlePage item={item} />;
  }
  notFound();
}

export async function getInnerTitle(segments: string[]) {
  const [section, ...rest] = segments;
  const slug = segments.at(-1);
  const hasNestedPath = rest.length > 0;
  if (!hasNestedPath && ["topics", "all-stories", "sn-magazine", "search", "article", "archive", "blog", "investors-lab", "topic"].includes(section)) {
    const labels: Record<string, string> = { topics: "All Topics", "all-stories": "All Stories", "sn-magazine": "Science News Magazine", search: "Search Science News" };
    return labels[section] ?? "Science News";
  }
  if (section === "topic" && slug) {
    const term = await getTopic(slug);
    return term?.name ?? "Science News";
  }
  const endpoint = section === "article" ? "posts" : section === "sn-magazine" ? "magazine_issue" : section === "investors-lab" ? "investors_lab" : section === "archive" || section === "blog" ? section : null;
  const pathname = `/${segments.join("/")}`;
  const item = endpoint && slug ? await getItem(endpoint, slug) : await getPageByPath(pathname);
  return item && matchesPath(item, pathname) ? titleOf(item) : "Science News";
}
