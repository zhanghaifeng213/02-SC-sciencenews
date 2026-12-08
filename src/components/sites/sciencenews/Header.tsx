"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import styles from "./sciencenews.module.css";
import { localHref, scienceNewsOrigin } from "./urls";

const topics = [
  ["All Topics", "/topics/"], ["Health", "/topic/health-medicine"], ["Humans", "/topic/humans"],
  ["Life", "/topic/life"], ["Earth", "/topic/earth"], ["Physics", "/topic/physics"], ["Space", "/topic/space"],
];
const subtopics: Record<string, string[]> = {
  "All Topics": ["Animals", "Astronomy", "Chemistry", "Climate", "Health & Medicine", "Math", "Science & Society", "Technology"],
  Humans: ["Anthropology", "Archaeology", "Neuroscience", "Psychology"],
  Life: ["Animals", "Microbes", "Plants", "Genetics", "Evolution"],
  Earth: ["Climate", "Environment", "Oceans"], Physics: ["Particle Physics", "Quantum Physics", "Space"],
  Space: ["Astronomy", "Planetary Science", "Cosmology"],
};
const utility = [["Magazine", "/sn-magazine"], ["About", "/about-science-news"], ["SN Explores", "https://www.snexplores.org/"], ["Our Store", "https://www.societyforscience.org/store/"]];
export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [topicOpen, setTopicOpen] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false); setSearchOpen(false); setTopicOpen(null);
        menuRef.current?.focus();
      }
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, []);
  const toggleMenu = () => { setMenuOpen(!menuOpen); setSearchOpen(false); setTopicOpen(null); };
  return <>
    <a className={styles.skipLink} href="#content">Skip to content</a>
    <div className={styles.adSpace} aria-hidden="true" />
    <div className={styles.subscriptionBar}>
      <div><strong>Subscribe today</strong><span>Every print subscription comes with full digital access</span></div>
      <a className={styles.coralButton} href={`${scienceNewsOrigin}/subscription/`}>Subscribe now</a>
    </div>
    <header className={styles.header}>
      <nav className={styles.utilityNav} aria-label="Main navigation">
        <Link href="/sn-magazine">Magazine</Link>
        <button onClick={toggleMenu} aria-expanded={menuOpen} aria-controls="site-menu">Menu <ChevronDown size={14} /></button>
        {utility.slice(1).map(([label, href]) => <a key={label} href={localHref(href.startsWith("http") ? href : scienceNewsOrigin + href)}>{label}</a>)}
        <button className={styles.desktopSearch} onClick={() => { setSearchOpen(!searchOpen); setMenuOpen(false); }} aria-expanded={searchOpen} aria-controls="site-search" aria-label={searchOpen ? "Close search" : "Open search"}>{searchOpen ? <X size={19} /> : <Search size={19} />}</button>
        <a className={styles.signIn} href={`${scienceNewsOrigin}/sign-in`}>Sign in</a>
        <a className={styles.donate} href={`${scienceNewsOrigin}/give?key=9MDONBUT`}>Donate</a>
      </nav>
      <div className={styles.mainNav}>
        <button ref={menuRef} className={styles.mobileMenuButton} onClick={toggleMenu} aria-expanded={menuOpen} aria-controls="site-menu" aria-label={menuOpen ? "Close menu" : "Menu"}>{menuOpen ? <X /> : <Menu />}</button>
        <Link className={styles.brand} href="/" aria-label="Science News home">
          <Image src="/sites/sciencenews/logo.svg" width={300} height={46} alt="ScienceNews" unoptimized priority />
          <span>Independent journalism since 1921</span>
        </Link>
        <nav className={styles.topicNav} aria-label="Science topics">
          {topics.map(([label, href]) => <div className={styles.topicItem} key={label} onMouseEnter={() => setTopicOpen(label)} onMouseLeave={() => setTopicOpen(null)}>
            <a href={href}>{label}</a>
            {subtopics[label] && <button aria-label={`Open ${label} topics`} aria-expanded={topicOpen === label} onClick={() => setTopicOpen(topicOpen === label ? null : label)}><ChevronDown size={13} /></button>}
            {topicOpen === label && subtopics[label] && <div className={styles.topicDropdown}>{subtopics[label].map((topic) => <a key={topic} href={`/topic/${topic.toLowerCase().replaceAll(" & ", "-").replaceAll(" ", "-")}`}>{topic}</a>)}</div>}
          </div>)}
        </nav>
        <a className={styles.mobileSignIn} href={`${scienceNewsOrigin}/sign-in`}>Sign in</a>
        <button className={styles.mobileSearch} onClick={() => { setSearchOpen(!searchOpen); setMenuOpen(false); }} aria-expanded={searchOpen} aria-controls="site-search" aria-label={searchOpen ? "Close search" : "Open search"}>{searchOpen ? <X size={20} /> : <Search size={20} />}</button>
      </div>
      {menuOpen && <nav className={styles.menuPanel} id="site-menu" aria-label="Expanded navigation">
        <div>{topics.map(([label, href]) => <a key={label} href={href}>{label}</a>)}</div>
        <div>{utility.map(([label, href]) => <a key={label} href={localHref(href.startsWith("http") ? href : scienceNewsOrigin + href)}>{label}</a>)}<Link href="/newsletters">Newsletters</Link><Link href="/all-stories/">All Stories</Link></div>
      </nav>}
      {searchOpen && <form id="site-search" className={styles.searchPanel} action="/search" method="get" role="search">
        <label htmlFor="search-query">Search Science News</label>
        <div><input ref={searchRef} id="search-query" name="s" type="search" placeholder="Search" required /><button className={styles.blueButton} type="submit">Search</button></div>
      </form>}
    </header>
  </>;
}
