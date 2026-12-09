/* eslint-disable @next/next/no-img-element */
import { notFound } from "next/navigation";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Header } from "./Header";
import { Footer } from "./ScienceNewsHome";
import { cleanHtml, formatDate, plainText } from "./content-utils";
import {
  featuredMedia,
  getCollection,
  getCollectionItems,
  getCoauthor,
  getCoauthors,
  getItem,
  getPageByPath,
  getPostsByIds,
  getTopic,
  getTopics,
  request,
  itemTerms,
  type WpItem,
  type WpTerm,
} from "./sn-api";
import { localHref, scienceNewsOrigin, sourceHref } from "./urls";
import content from "./content.json";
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

function authorsOf(item: WpItem) {
  const authors = item.parsely?.meta?.author;
  if (!Array.isArray(authors)) return [];
  return authors.flatMap((author) => {
    if (typeof author === "string") return [{ name: author, slug: "" }];
    if (!author?.name) return [];
    return [{ name: author.name, slug: author.slug || author.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") }];
  });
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

function termCount(term: WpTerm) {
  return term.count ?? 0;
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
      <p className={styles.byline}>By {authorsOf(item).length ? authorsOf(item).map((author, index) => <span key={`${author.slug}-${index}`}>{index > 0 && " and "}{author.slug ? <Link href={`/author/${author.slug}`}>{author.name}</Link> : author.name}</span>) : authorOf(item)} <span aria-hidden="true">·</span> <time dateTime={item.date}>{formatDate(item.date)}</time></p>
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

function ShareButtons({ title, url }: { title: string; url: string }) {
  const encoded = encodeURIComponent(url);
  const text = encodeURIComponent(title);
  const links = [
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encoded}` },
    { label: "X", href: `https://twitter.com/intent/tweet?url=${encoded}&text=${text}` },
    { label: "Reddit", href: `https://www.reddit.com/submit?url=${encoded}&title=${text}` },
    { label: "Email", href: `mailto:?subject=${text}&body=${encoded}` },
  ];
  return <div className={styles.shareButtons}>
    <span>Share this:</span>
    {links.map((link) => <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${link.label}`}>{link.label}</a>)}
  </div>;
}

function PopularStories() {
  const popular = content.trending.slice(0, 5);
  return <div className={styles.popularStories}>
    <h2>Popular Stories</h2>
    <ol>{popular.map((story, index) => <li key={story.href}>
      <a href={localHref(story.href)}><span className={styles.popularNumber}>{index + 1}</span>{story.title}</a>
    </li>)}</ol>
  </div>;
}

async function MoreOnTopic({ topic }: { topic: WpTerm }) {
  const result = await getCollection("posts", { topic: topic.id, per_page: 4 });
  if (!result.items.length) return null;
  return <section className={styles.moreOnTopic} aria-label={`More stories from ${topic.name}`}>
    <h2>More Stories from Science News on <a href={`/topic/${topic.slug}`}>{topic.name}</a></h2>
    <div>{result.items.map((item) => <ItemCard key={item.id} item={item} />)}</div>
  </section>;
}

async function AuthorBio({ item }: { item: WpItem }) {
  const authors = authorsOf(item);
  const first = authors[0];
  if (!first?.slug) return null;
  const author = await getCoauthor(first.slug);
  if (!author) return null;
  const displayName = author.name.split("-").map((part) => part ? `${part[0].toUpperCase()}${part.slice(1)}` : part).join(" ");
  return <div className={styles.authorBio}>
    <div className={styles.authorBioInner}>
      <div className={styles.authorBioCopy}>
        <h2>About <Link href={`/author/${author.slug.replace(/^cap-/, "")}`}>{displayName}</Link></h2>
        {author.description && <p>{plainText(author.description)}</p>}
      </div>
    </div>
  </div>;
}

async function ArticlePage({ item }: { item: WpItem }) {
  const media = featuredMedia(item);
  const topic = topicOf(item);
  const deck = typeof item.meta?.deck === "string" ? item.meta.deck : excerptOf(item);
  const access = typeof item.meta?.access === "string" ? item.meta.access : "";
  const restricted = Boolean(access);
  const citations = typeof item.meta?.article_citations === "string" ? cleanHtml(item.meta.article_citations) : "";
  const body = cleanHtml(item.content?.rendered);
  const articleUrl = `${scienceNewsOrigin}${new URL(item.link).pathname}`;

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
        <p className={styles.articleByline}>By {authorsOf(item).length ? authorsOf(item).map((author, index) => <span key={`${author.slug}-${index}`}>{index > 0 && " and "}{author.slug ? <Link href={`/author/${author.slug}`}>{author.name}</Link> : author.name}</span>) : authorOf(item)}</p>
        <time dateTime={item.date}>{formatDate(item.date)} at {new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(item.date))}</time>
      </header>
      <div className={styles.articleLayout}>
        <div>
          <article className={styles.richText}>
            {restricted ? <div className={styles.accessNotice}>
              <h2>Subscriber access</h2>
              <p>This story is marked as subscriber-only by Science News. The local clone does not bypass account or payment access.</p>
              {excerptOf(item) && <p>{excerptOf(item)}</p>}
              <a href={sourceHref(new URL(item.link).pathname)}>Open the original story</a>
            </div> : <div dangerouslySetInnerHTML={{ __html: body }} />}
            {!restricted && citations && <section className={styles.citations}><h2>Citations</h2><div dangerouslySetInnerHTML={{ __html: citations }} /></section>}
          </article>
          <ShareButtons title={titleOf(item)} url={articleUrl} />
          {!restricted && <AuthorBio item={item} />}
        </div>
        <aside className={styles.articleSidebar}>
          <div className={styles.sidebarSticky}>
            <div className={styles.sidebarAbout}><h2>Science News</h2><p>Independent journalism about science, medicine and technology since 1921.</p><Link href="/all-stories/">Browse more stories</Link></div>
            <PopularStories />
          </div>
        </aside>
      </div>
      {topic && <MoreOnTopic topic={topic} />}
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
      <div className={styles.topicListing}>
        <section className={styles.storyListing} aria-labelledby="more-stories-title">
          <h2 id="more-stories-title">More Stories in {term.name}</h2>
          <div>{stories.map((item) => <ItemCard key={item.id} item={item} />)}</div>
          <Pager pathname={`/topic/${term.slug}`} current={current} totalPages={result.totalPages} />
        </section>
        <aside className={styles.topicSidebar}><PopularStories /></aside>
      </div>
    </main>
  </PageShell>;
}

async function AuthorPage({ author, searchParams }: { author: WpTerm; searchParams: SearchValues }) {
  const current = pageNumber(searchParams);
  const result = await getCollection("posts", {
    coauthors: author.id,
    page: current,
    per_page: 12,
  });
  const displayName = author.name
    .split("-")
    .map((part) => part ? `${part[0].toUpperCase()}${part.slice(1)}` : part)
    .join(" ");
  return <PageShell>
    <main id="content" className={styles.listPage}>
      <header className={styles.authorHeader}>
        <p className={styles.eyebrow}>Science News Staff</p>
        <h1>{displayName}</h1>
        <p>{termCount(author)} stories published on Science News.</p>
      </header>
      <div className={styles.collectionGrid}>{result.items.map((item) => <ItemCard key={item.id} item={item} />)}</div>
      {!result.items.length && <p className={styles.emptyState}>No published stories were found for this author.</p>}
      <Pager pathname={`/author/${author.slug.replace(/^cap-/, "")}`} current={current} totalPages={result.totalPages} />
    </main>
  </PageShell>;
}

async function AuthorsIndex() {
  const authors = await getCoauthors();
  const published = authors.filter((author) => termCount(author) > 0);
  return <PageShell>
    <main id="content" className={styles.listPage}>
      <header className={styles.listHeader}><h1>Science News Authors</h1><p>Browse the journalists and contributors behind Science News.</p></header>
      <div className={styles.topicGrid}>{published.map((author) => <article key={author.id}>
        <h2><Link href={`/author/${author.slug.replace(/^cap-/, "")}`}>{author.name.split("-").map((part) => part ? `${part[0].toUpperCase()}${part.slice(1)}` : part).join(" ")}</Link></h2>
        <p>{termCount(author)} published stories</p>
      </article>)}</div>
    </main>
  </PageShell>;
}

async function EditorsPickPage({ term, searchParams }: { term: WpTerm; searchParams: SearchValues }) {
  const current = pageNumber(searchParams);
  const endpoint = "posts";
  const [postResult, archiveResult, blogResult] = await Promise.all([
    getCollection(endpoint, { "editors-picks": term.id, page: current, per_page: 12 }),
    getCollection("archive", { "editors-picks": term.id, page: current, per_page: 12 }),
    getCollection("blog", { "editors-picks": term.id, page: current, per_page: 12 }),
  ]);
  const items = [...postResult.items, ...archiveResult.items, ...blogResult.items];
  return <PageShell>
    <main id="content" className={styles.listPage}>
      <header className={styles.listHeader}><p className={styles.eyebrow}>Editors&apos; Picks</p><h1>{term.name}</h1>{term.description && <p>{plainText(term.description)}</p>}</header>
      <div className={styles.collectionGrid}>{items.map((item) => <ItemCard key={`${item.type}-${item.id}`} item={item} />)}</div>
      {!items.length && <p className={styles.emptyState}>This collection currently has no published stories.</p>}
      <Pager pathname={`/collections/${term.slug}`} current={current} totalPages={Math.max(postResult.totalPages, archiveResult.totalPages, blogResult.totalPages)} />
    </main>
  </PageShell>;
}

async function CollectionsIndex() {
  const result = await getCollectionItems<WpTerm>("editors-picks", { per_page: 100 });
  return <PageShell>
    <main id="content" className={styles.listPage}>
      <header className={styles.listHeader}><h1>Collections</h1><p>Explore curated collections of Science News reporting.</p></header>
      <div className={styles.topicGrid}>{result.items.map((term) => <article key={term.id}>
        <h2><Link href={`/collections/${term.slug}`}>{term.name}</Link></h2>
        {term.description && <p>{plainText(term.description)}</p>}
        <Link href={`/collections/${term.slug}`}>View {termCount(term)} stories</Link>
      </article>)}</div>
    </main>
  </PageShell>;
}

async function LearningIndex() {
  return <PageShell>
    <main id="content" className={styles.standardPage}>
      <header className={styles.listHeader}><h1>Science News Learning</h1><p>Classroom resources and educator guides built around Science News journalism.</p></header>
      <div className={styles.topicGrid}>
        <article><h2><Link href="/learning/guide">Educator Guides</Link></h2><p>Lesson plans and discussion prompts for the classroom.</p></article>
        <article><h2><Link href="/learning/guide/component">Learning Components</Link></h2><p>Interactive reading aids and data-literacy exercises.</p></article>
        <article><h2><Link href="/learning/category">Learning Categories</Link></h2><p>Browse classroom resources by subject and activity.</p></article>
        <article><h2><Link href="/learning/search">Search Learning</Link></h2><p>Search the complete Science News Learning library.</p></article>
      </div>
    </main>
  </PageShell>;
}

async function LearningCollection({ title, endpoint, filter, pathname, searchParams }: {
  title: string; endpoint: string; filter?: Record<string, string | number | undefined>; pathname: string; searchParams: SearchValues;
}) {
  const current = pageNumber(searchParams);
  const result = await getCollection(endpoint, { page: current, per_page: 15, ...filter });
  return <PageShell>
    <main id="content" className={styles.listPage}>
      <header className={styles.listHeader}><p className={styles.eyebrow}>Science News Learning</p><h1>{title}</h1></header>
      <div className={styles.collectionGrid}>{result.items.map((item) => <ItemCard key={item.id} item={item} />)}</div>
      {!result.items.length && <p className={styles.emptyState}>No learning resources were found.</p>}
      <Pager pathname={pathname} current={current} totalPages={result.totalPages} />
    </main>
  </PageShell>;
}

async function LearningCategory({ term, searchParams }: { term: WpTerm; searchParams: SearchValues }) {
  const current = pageNumber(searchParams);
  const [guides, components] = await Promise.all([
    getCollection("educators_guide", { "snhs-category": term.id, page: current, per_page: 12 }),
    getCollection("eg_component", { "snhs-category": term.id, page: current, per_page: 12 }),
  ]);
  const items = [...guides.items, ...components.items];
  return <PageShell>
    <main id="content" className={styles.listPage}>
      <header className={styles.listHeader}><p className={styles.eyebrow}>Science News Learning</p><h1>{term.name}</h1>{term.description && <p>{plainText(term.description)}</p>}</header>
      <div className={styles.collectionGrid}>{items.map((item) => <ItemCard key={`${item.type}-${item.id}`} item={item} />)}</div>
      {!items.length && <p className={styles.emptyState}>No resources were found in this category.</p>}
      <Pager pathname={`/learning/category/${term.slug}`} current={current} totalPages={Math.max(guides.totalPages, components.totalPages)} />
    </main>
  </PageShell>;
}

async function LearningSearch({ searchParams }: { searchParams: SearchValues }) {
  const query = asString(searchParams.s)?.trim() ?? "";
  const current = pageNumber(searchParams);
  const response = query ? await request("search", { search: query, subtype: "eg_component", page: current, per_page: 15 }) : null;
  const items = response ? await response.json() as Array<{ id: number; title: string; url: string; subtype: string }> : [];
  const totalPages = Number(response?.headers.get("x-wp-totalpages") ?? 0);
  return <PageShell>
    <main id="content" className={styles.listPage}>
      <header className={styles.listHeader}><p className={styles.eyebrow}>Science News Learning</p><h1>Search Learning</h1></header>
      <form className={styles.largeSearch} action="/learning/search"><input name="s" type="search" defaultValue={query} placeholder="Search classroom resources" aria-label="Search Science News Learning" required /><button type="submit">Search</button></form>
      {query && <div className={styles.collectionGrid}>{items.map((item) => <article className={styles.itemCard} key={item.id}><div className={styles.itemCopy}><h2><Link href={localHref(item.url)}>{plainText(item.title)}</Link></h2><p className={styles.byline}>{item.subtype.replaceAll("_", " ")}</p></div></article>)}</div>}
      {query && !items.length && <p className={styles.emptyState}>No matching learning resources were found.</p>}
      <Pager pathname="/learning/search" current={current} totalPages={totalPages} query={`s=${encodeURIComponent(query)}`} />
    </main>
  </PageShell>;
}

async function TaxonomyPage({ taxonomy, term, title, endpoint, filter, pathname, searchParams }: {
  taxonomy?: string;
  term?: WpTerm;
  title: string;
  endpoint: string;
  filter: Record<string, string | number | undefined>;
  pathname: string;
  searchParams: SearchValues;
}) {
  const current = pageNumber(searchParams);
  const result = await getCollection(endpoint, { page: current, per_page: 15, ...filter });
  return <PageShell>
    <main id="content" className={styles.listPage}>
      <header className={styles.listHeader}>
        {taxonomy && <p className={styles.eyebrow}>{taxonomy}</p>}
        <h1>{term?.name || title}</h1>
        {term?.description && <p>{plainText(term.description)}</p>}
      </header>
      <div className={styles.collectionGrid}>{result.items.map((item) => <ItemCard key={`${item.type}-${item.id}`} item={item} />)}</div>
      {!result.items.length && <p className={styles.emptyState}>No matching stories were found.</p>}
      <Pager pathname={pathname} current={current} totalPages={result.totalPages} />
    </main>
  </PageShell>;
}

async function getTerm(endpoint: string, slug: string) {
  const response = await request(endpoint, { slug, per_page: 5 });
  if (!response) return null;
  const terms = await response.json() as WpTerm[];
  return terms[0] ?? null;
}

async function CenturyConnections() {
  const result = await getCollectionItems<WpTerm>("sn-connection", { per_page: 100 });
  return <PageShell>
    <main id="content" className={styles.listPage}>
      <header className={styles.listHeader}><p className={styles.eyebrow}>Century of Science</p><h1>Connections</h1><p>Explore cross-cutting ideas across a century of scientific discovery.</p></header>
      <div className={styles.topicGrid}>{result.items.map((term) => <article key={term.id}><h2><Link href={`/century/connection/${term.slug}`}>{term.name}</Link></h2>{term.description && <p>{plainText(term.description)}</p>}<Link href={`/century/connection/${term.slug}`}>View {termCount(term)} stories</Link></article>)}</div>
    </main>
  </PageShell>;
}

async function CenturyMilestones({ searchParams }: { searchParams: SearchValues }) {
  const current = pageNumber(searchParams);
  const result = await getCollection("milestone", { page: current, per_page: 24 });
  return <PageShell>
    <main id="content" className={styles.listPage}>
      <header className={styles.listHeader}><p className={styles.eyebrow}>Century of Science</p><h1>Milestones</h1><p>Landmark moments in scientific discovery.</p></header>
      <div className={styles.collectionGrid}>{result.items.map((item) => <ItemCard key={item.id} item={item} />)}</div>
      <Pager pathname="/century/milestones" current={current} totalPages={result.totalPages} />
    </main>
  </PageShell>;
}

async function LearningStandards({ kind, term, searchParams }: { kind: "ngss" | "cc-ela"; term: WpTerm; searchParams: SearchValues }) {
  const current = pageNumber(searchParams);
  const filter = { [kind]: term.id };
  const [guides, components] = await Promise.all([
    getCollection("educators_guide", { page: current, per_page: 12, ...filter }),
    getCollection("eg_component", { page: current, per_page: 12, ...filter }),
  ]);
  const items = [...guides.items, ...components.items];
  return <PageShell>
    <main id="content" className={styles.listPage}>
      <header className={styles.listHeader}><p className={styles.eyebrow}>Science News Learning</p><h1>{term.name}</h1>{term.description && <p>{plainText(term.description)}</p>}</header>
      <div className={styles.collectionGrid}>{items.map((item) => <ItemCard key={`${item.type}-${item.id}`} item={item} />)}</div>
      {!items.length && <p className={styles.emptyState}>No resources were found for this standard.</p>}
      <Pager pathname={`/learning/guide/${kind}/${term.slug}`} current={current} totalPages={Math.max(guides.totalPages, components.totalPages)} />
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
  if (section === "collections" && !hasNestedPath) return <CollectionsIndex />;
  if (section === "learning" && !hasNestedPath) return <LearningIndex />;
  if (section === "newsletters" && hasNestedPath && slug) {
    const page = await getPageByPath(pathname);
    if (page) return <StandardPage item={page} />;
  }
  if (section === "newsletters" && !hasNestedPath) {
    const page = await getPageByPath("/newsletters");
    if (page) return <StandardPage item={page} />;
  }
  if (section === "learning" && segments[1] === "search") return <LearningSearch searchParams={searchParams} />;
  if (section === "learning" && segments[1] === "guide" && (segments[2] === "ngss" || segments[2] === "cc-ela") && segments[3]) {
    const kind = segments[2];
    const term = await getTerm(kind, segments[3]);
    if (term) return <LearningStandards kind={kind} term={term} searchParams={searchParams} />;
  }
  if (section === "learning" && segments[1] === "guide" && !segments[2]) return <LearningCollection title="Educator Guides" endpoint="educators_guide" pathname="/learning/guide" searchParams={searchParams} />;
  if (section === "learning" && segments[1] === "guide" && segments[2] === "component" && !segments[3]) return <LearningCollection title="Learning Components" endpoint="eg_component" pathname="/learning/guide/component" searchParams={searchParams} />;
  if (section === "learning" && segments[1] === "category" && !segments[2]) {
    const categories = await getCollectionItems<WpTerm>("snhs-category", { per_page: 100 });
    return <PageShell><main id="content" className={styles.listPage}><header className={styles.listHeader}><p className={styles.eyebrow}>Science News Learning</p><h1>Learning Categories</h1></header><div className={styles.topicGrid}>{categories.items.map((term) => <article key={term.id}><h2><Link href={`/learning/category/${term.slug}`}>{term.name}</Link></h2>{term.description && <p>{plainText(term.description)}</p>}</article>)}</div></main></PageShell>;
  }
  if (section === "collections" && hasNestedPath && slug) {
    const response = await request("editors-picks", { slug, per_page: 5 });
    const terms = response ? await response.json() as WpTerm[] : [];
    const term = terms[0];
    if (term) return <EditorsPickPage term={term} searchParams={searchParams} />;
  }
  if (section === "author" && hasNestedPath && slug) {
    const author = await getCoauthor(slug);
    if (author) {
      const canonicalSlug = author.slug.replace(/^cap-/, "");
      if (slug !== canonicalSlug) redirect(`/author/${canonicalSlug}`);
      return <AuthorPage author={author} searchParams={searchParams} />;
    }
  }
  if (section === "authors" && !hasNestedPath) return <AuthorsIndex />;
  if (section === "learning" && segments[1] === "guide" && segments[2] === "component" && slug && segments.length === 4) {
    const item = await getItem("eg_component", slug);
    if (item && matchesPath(item, pathname)) return <ArticlePage item={item} />;
  }
  if (section === "learning" && segments[1] === "guide" && slug && segments.length === 3) {
    const item = await getItem("educators_guide", slug);
    if (item && matchesPath(item, pathname)) return <ArticlePage item={item} />;
  }
  if (section === "learning" && segments[1] === "category" && slug && segments.length === 3) {
    const response = await request("snhs-category", { slug, per_page: 5 });
    const terms = response ? await response.json() as WpTerm[] : [];
    if (terms[0]) return <LearningCategory term={terms[0]} searchParams={searchParams} />;
  }
  if (section === "century" && !hasNestedPath) {
    const themes = await getCollection("sn-theme", { per_page: 100 });
    return <PageShell><main id="content" className={styles.listPage}><header className={styles.listHeader}><p className={styles.eyebrow}>Century of Science</p><h1>Century of Science</h1><p>A century of scientific discovery, examined through the themes that shaped modern research.</p></header><div className={styles.topicGrid}>{themes.items.map((theme) => <article key={theme.id}>{featuredMedia(theme).url && <Link href={localHref(theme.link)}><img src={featuredMedia(theme).url} alt={featuredMedia(theme).alt || titleOf(theme)} loading="lazy" /></Link>}<h2><Link href={localHref(theme.link)}>{titleOf(theme)}</Link></h2>{excerptOf(theme) && <p>{excerptOf(theme)}</p>}</article>)}</div></main></PageShell>;
  }
  if (section === "century" && segments[1] === "connections" && !segments[2]) return <CenturyConnections />;
  if (section === "century" && segments[1] === "milestones" && !segments[2]) return <CenturyMilestones searchParams={searchParams} />;
  if (section === "century" && segments[1] === "milestone" && slug) {
    const item = await getItem("milestone", slug);
    if (item && matchesPath(item, pathname)) return <ArticlePage item={item} />;
  }
  if (section === "century" && segments[1] === "connection" && slug) {
    const item = await getItem("sn-connection", slug);
    if (item && matchesPath(item, pathname)) return <ArticlePage item={item} />;
  }
  if (section === "century" && hasNestedPath && slug) {
    const item = await getItem("sn-theme", slug);
    if (item && matchesPath(item, pathname)) return <ArticlePage item={item} />;
  }
  if (section === "blog" && segments[1] && !segments[2]) {
    const term = await getTerm("blog_term", segments[1]);
    if (term) return <TaxonomyPage taxonomy="Science News Blog" term={term} title={term.name} endpoint="blog" filter={{ blog_term: term.id }} pathname={`/blog/${term.slug}`} searchParams={searchParams} />;
  }
  if (section === "article-type" && slug) {
    const term = await getTerm("article-type", slug);
    if (term) return <TaxonomyPage taxonomy="Article Type" term={term} title={term.name} endpoint="posts" filter={{ "article-type": term.id }} pathname={`/article-type/${term.slug}`} searchParams={searchParams} />;
  }
  if (section === "component-type" && slug) {
    const term = await getTerm("component-type", slug);
    if (term) return <TaxonomyPage taxonomy="Learning Component" term={term} title={term.name} endpoint="eg_component" filter={{ "component-type": term.id }} pathname={`/component-type/${term.slug}`} searchParams={searchParams} />;
  }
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
  const pathname = `/${segments.join("/")}`;
  if (!hasNestedPath && ["topics", "all-stories", "sn-magazine", "search", "article", "archive", "blog", "investors-lab", "topic", "collections", "learning", "authors", "century"].includes(section)) {
    const labels: Record<string, string> = {
      topics: "All Topics",
      "all-stories": "All Stories",
      "sn-magazine": "Science News Magazine",
      search: "Search Science News",
      article: "All Stories",
      archive: "Science News Archive",
      blog: "Science News Blogs",
      "investors-lab": "Investors Lab",
      collections: "Collections",
      learning: "Science News Learning",
      authors: "Science News Authors",
      century: "Century of Science",
    };
    return labels[section] ?? "Science News";
  }
  if (section === "newsletters") {
    const page = await getPageByPath(pathname);
    if (page) return titleOf(page);
  }
  if (section === "article-type" && slug) return (await getTerm("article-type", slug))?.name ?? "Article Type";
  if (section === "component-type" && slug) return (await getTerm("component-type", slug))?.name ?? "Learning Component";
  if (section === "blog" && segments[1] && !segments[2]) return (await getTerm("blog_term", segments[1]))?.name ?? "Science News Blog";
  if (section === "century" && segments[1] === "connections" && !segments[2]) return "Century Connections";
  if (section === "century" && segments[1] === "milestones" && !segments[2]) return "Milestones";
  if (section === "learning" && segments[1] === "guide" && (segments[2] === "ngss" || segments[2] === "cc-ela") && segments[3]) {
    return (await getTerm(segments[2], segments[3]))?.name ?? "Learning Standards";
  }
  if (section === "collections" && slug) {
    const response = await request("editors-picks", { slug, per_page: 5 });
    return response ? (await response.json() as WpTerm[])[0]?.name ?? "Collections" : "Collections";
  }
  if (section === "author" && slug) {
    const author = await getCoauthor(slug);
    return author?.name.split("-").map((part) => part ? `${part[0].toUpperCase()}${part.slice(1)}` : part).join(" ") ?? "Authors";
  }
  if (section === "learning" && segments[1] === "guide" && !segments[2]) return "Educator Guides";
  if (section === "learning" && segments[1] === "guide" && segments[2] === "component" && !segments[3]) return "Learning Components";
  if (section === "learning" && segments[1] === "search") return "Search Learning";
  if (section === "learning" && segments[1] === "category" && slug) {
    const response = await request("snhs-category", { slug, per_page: 5 });
    return response ? (await response.json() as WpTerm[])[0]?.name ?? "Learning Categories" : "Learning Categories";
  }
  if (section === "learning" && segments[1] === "guide" && segments[2] === "component" && slug) {
    const item = await getItem("eg_component", slug);
    return item ? titleOf(item) : "Learning Components";
  }
  if (section === "learning" && segments[1] === "guide" && slug) {
    const item = await getItem("educators_guide", slug);
    return item ? titleOf(item) : "Educator Guides";
  }
  if (section === "century" && segments[1] === "milestone" && slug) {
    const item = await getItem("milestone", slug);
    return item ? titleOf(item) : "Century of Science";
  }
  if (section === "century" && segments[1] === "connection" && slug) {
    const item = await getItem("sn-connection", slug);
    return item ? titleOf(item) : "Century of Science";
  }
  if (section === "century" && hasNestedPath && slug) {
    const item = await getItem("sn-theme", slug);
    return item ? titleOf(item) : "Century of Science";
  }
  if (section === "topic" && slug) {
    const term = await getTopic(slug);
    return term?.name ?? "Science News";
  }
  const endpoint = section === "article" ? "posts" : section === "sn-magazine" ? "magazine_issue" : section === "investors-lab" ? "investors_lab" : section === "archive" || section === "blog" ? section : null;
  const item = endpoint && slug ? await getItem(endpoint, slug) : await getPageByPath(pathname);
  return item && matchesPath(item, pathname) ? titleOf(item) : "Science News";
}
