import Image from "next/image";
import Link from "next/link";
import content from "./content.json";
import { Header } from "./Header";
import { StoryCard } from "./StoryCard";
import { TrendingStories } from "./TrendingStories";
import styles from "./sciencenews.module.css";
import { localHref, scienceNewsOrigin } from "./urls";

const unknown = "/article/unknown-territory-science-of-2026";
const sn10 = "/article/2026-sn-10-scientists-to-watch-honors";
const social = [
  ["X", "https://twitter.com/sciencenews", "x"], ["Facebook", "https://facebook.com/sciencenews", "facebook"],
  ["Instagram", "https://www.instagram.com/sciencenewsmagazine/", "instagram"], ["TikTok", "https://www.tiktok.com/@sciencenewsofficial", "tiktok"],
  ["Reddit", "https://www.reddit.com/u/Science_News", "reddit"], ["Threads", "https://www.threads.com/@sciencenewsmagazine", "threads"],
];

function SocialLinks() {
  return <div className={styles.socialLinks}>{social.map(([label, href, icon]) => <a key={label} href={href} aria-label={`Follow Science News on ${label}`} title={label}><Image src={`/sites/sciencenews/icons/${icon}.svg`} width={26} height={26} alt="" unoptimized /></a>)}</div>;
}

export function Footer() {
  const groups = [
    { title: "Subscriber services", links: [["Subscribe", `${scienceNewsOrigin}/subscribe1?key=9MFSUB&utm_source=sciencenews&utm_medium=footer&utm_campaign=sn-footer&tfa_3134=sn-footer`], ["Renew & Customer Service", "https://sfsdata.com/SubscriberServices/AccountStart.html?PUB=SCN"], ["Give a Gift Subscription", `${scienceNewsOrigin}/give-a-gift?key=9MFGIFT&utm_source=link&utm_medium=footer&utm_campaign=gift`]] },
    { title: "More information", links: [["FAQ", "/about-science-news/frequently-asked-questions"], ["Newsletters", "/newsletters"], ["Rights & Permissions", "/permission-republish"], ["Advertise", "/advertise-science-news"], ["Contact", "/about-science-news/contact-us"]] },
    { title: "Society for Science", links: [["About the Society", "https://www.societyforscience.org/"], ["Society Store", "https://www.societyforscience.org/store/"], ["Donate", `${scienceNewsOrigin}/give`], ["Careers", "https://www.societyforscience.org/jobs-and-internships"]] },
  ];
  return <footer className={styles.footer}>
    <div className={styles.footerInner}>
      <div className={styles.footerAbout}>
        <Link href="/" aria-label="Science News home"><Image src="/sites/sciencenews/logo.svg" width={182} height={28} alt="ScienceNews" unoptimized /></Link>
        <p>Science News was founded in 1921 as an independent, nonprofit source of accurate information on the latest news of science, medicine and technology. Today, our mission remains the same: to empower people to evaluate the news and the world around them. It is published by the Society for Science, a nonprofit 501(c)(3) membership organization dedicated to public engagement in scientific research and education (EIN 53-0196483).</p>
        <div><a href="https://www.snexplores.org/">Science News Explores</a><Link href="/learning/">Science News Learning</Link></div>
      </div>
      <div className={styles.footerColumns}>{groups.map((group, index) => <div key={group.title}><h2>{group.title}</h2><ul>{group.links.map(([label, href]) => <li key={label}><a href={localHref(href)}>{label}</a></li>)}</ul>{index === 0 && <SocialLinks />}</div>)}</div>
      <div className={styles.copyright}><p>© Society for Science &amp; the Public 2000–2026. All rights reserved.</p><p>1776 Massachusetts Ave NW, Washington, DC 20036 <a href="tel:2027852255">202.785.2255</a> <Link href="/terms-of-service">Terms of Service</Link> <Link href="/privacy-policy">Privacy Policy</Link></p></div>
    </div>
  </footer>;
}

export function ScienceNewsHome() {
  return <>
    <Header />
    <main id="content" className={styles.main}>
      <h1 className={styles.srOnly}>Science News — Independent journalism since 1921</h1>
      <div className={styles.container}>
        <section className={styles.featured} aria-label="Featured Stories">
          <StoryCard story={content.featured[0]} className={styles.leadStory} />
          <div className={styles.featuredMiddle}>{content.featured.slice(1, 3).map((story) => <StoryCard key={story.href} story={story} />)}</div>
          <div className={styles.featuredSide}>{content.featured.slice(3).map((story) => <StoryCard key={story.href} story={story} />)}</div>
        </section>
        <TrendingStories />
        <section className={styles.newsletter} aria-labelledby="newsletter-title">
          <h2 id="newsletter-title"><span aria-hidden="true">✉</span> Sign up for our newsletter</h2>
          <p>We summarize the week&apos;s scientific breakthroughs every Thursday.</p>
          <form action="/newsletters" method="get"><label className={styles.srOnly} htmlFor="newsletter-email">Email address</label><input id="newsletter-email" name="email" type="email" placeholder="Email" required /><button type="submit">Sign up</button></form>
          <small>By subscribing, you agree to our <Link href="/terms-of-service">Terms</Link> &amp; <Link href="/privacy-policy">Privacy Policy</Link>. You must be 13 or older to sign up.</small>
        </section>
        <section className={styles.spotlight} aria-labelledby="spotlight-title">
          <h2 id="spotlight-title">Spotlight on Health in 2026</h2>
          <div className={styles.spotlightBody}>
            <a href={unknown}><Image src="/sites/sciencenews/images/spotlight-health.jpg" width={800} height={450} alt="An illustration of a microscope and science glassware sliding off of a desk." unoptimized /></a>
            <div className={styles.spotlightCopy}>
              <h3><a href={unknown}>Unknown territory</a></h3><p>After decades of progress, U.S. science faces growing headwinds.</p>
              <p className={styles.meta}>By Nancy Shute and Science News Staff · November 21, 2026</p>
              <Link href="/article/public-health-2026-outbreaks-measles">Cracks in public health grew in 2026</Link>
              <Link href="/article/fixing-american-science-priorities">American science is broken. Meet the people fixing it</Link>
            </div>
          </div>
        </section>
        <section className={styles.magazineSection} aria-label="Science News Magazine and Investors Lab">
          <div className={styles.magazine}>
            <h2>Science News Magazine</h2>
            <div className={styles.magazineBody}>
              <Link href="/sn-magazine/december-2026"><Image src="/sites/sciencenews/images/magazine-cover.jpg" width={445} height={575} alt="December 2026 cover of Science News" unoptimized /></Link>
              <div><p className={styles.issueMeta}>December 1, 2026 · Vol. 208 · No. 12</p><h3><a href={unknown}>Unknown territory</a></h3><p className={styles.meta}>By Nancy Shute and Science News Staff</p><hr /><h3><a href={sn10}>Introducing the 2026 SN 10: Scientists to Watch</a></h3><p className={styles.meta}>By Karen Kwon, Anna Mattson and Science News Staff</p><a className={styles.coralButton} href={`${scienceNewsOrigin}/subscription/`}>Subscribe</a></div>
            </div>
          </div>
          <div className={styles.investors}>
            <h2><span>From Science News</span>Investors lab</h2>
            <div><Link href="/investors-lab/the-dark-matter-in-your-dinner"><Image src="/sites/sciencenews/images/investors.jpg" width={330} height={186} alt="Giulia Menichetti, featured in Science News Investors Lab" unoptimized /></Link>{[["The dark matter in your dinner", "the-dark-matter-in-your-dinner"], ["Skipping the scope with liquid biopsies", "skipping-the-scope-with-liquid-biopsies"], ["How biomedical engineers keep thrills on track", "how-biomedical-engineers-keep-thrills-on-track"]].map(([title, path]) => <h3 key={path}><a href={`/investors-lab/${path}`}>{title}</a></h3>)}</div>
          </div>
        </section>
      </div>
      <section className={styles.scientists} aria-labelledby="scientists-title"><div className={styles.container}>
        <h2 id="scientists-title">SN 10 — Scientists to Watch 2026</h2>
        <div className={styles.scientistGrid}>{content.scientists.map((story) => <StoryCard key={story.href} story={story} showMeta={false} showCategory={false} />)}</div>
        <a className={styles.blueButton} href={sn10}>Meet this year&apos;s SN 10</a>
      </div></section>
      <div className={styles.container}>
        <section className={styles.follow} aria-label="Follow Science News"><div><h2>Follow Science News</h2><SocialLinks /></div></section>
        <section className={styles.moreStories} aria-labelledby="more-title"><h2 id="more-title">More Stories</h2><div className={styles.moreGrid}>
          {content.groups.map((group) => <div className={styles.storyGroup} key={group.category}><h3 className={styles.groupTitle}><a href={localHref(group.categoryHref)}>{group.category}</a></h3>{group.stories.map((story) => <StoryCard key={story.href} story={story} showCategory={false} />)}</div>)}
        </div></section>
      </div>
    </main>
    <Footer />
  </>;
}
