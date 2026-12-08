"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import content from "./content.json";
import { StoryCard } from "./StoryCard";
import styles from "./sciencenews.module.css";

export function TrendingStories() {
  const rail = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [pages, setPages] = useState(2);
  useEffect(() => {
    const syncPageCount = () => {
      const visible = window.matchMedia("(max-width: 767px)").matches ? 1 : window.matchMedia("(max-width: 1100px)").matches ? 3 : 4;
      setPages(Math.ceil(content.trending.length / visible));
      setActive(0);
      rail.current?.scrollTo({ left: 0 });
    };
    syncPageCount();
    window.addEventListener("resize", syncPageCount);
    return () => window.removeEventListener("resize", syncPageCount);
  }, []);
  const go = (index: number) => {
    if (!rail.current) return;
    const visible = window.matchMedia("(max-width: 767px)").matches ? 1 : window.matchMedia("(max-width: 1100px)").matches ? 3 : 4;
    const pageCount = Math.ceil(content.trending.length / visible);
    const next = (index + pageCount) % pageCount;
    const card = rail.current.children[next * visible] as HTMLElement;
    rail.current.scrollTo({ left: card.offsetLeft - rail.current.offsetLeft, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    setActive(next); setPages(pageCount);
  };
  return <section className={styles.trending} aria-labelledby="trending-title">
    <h2 id="trending-title">Trending Stories</h2>
    <div className={styles.carousel}>
      <button className={styles.previous} aria-label="Previous trending stories" onClick={() => go(active - 1)}><ArrowLeft /></button>
      <div className={styles.carouselRail} ref={rail} tabIndex={0} aria-label="Trending stories" onKeyDown={(event) => { if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); go(active + (event.key === "ArrowRight" ? 1 : -1)); } }} onScroll={() => {
        if (rail.current) {
          const visible = window.matchMedia("(max-width: 767px)").matches ? 1 : window.matchMedia("(max-width: 1100px)").matches ? 3 : 4;
          const card = rail.current.children[0] as HTMLElement;
          setPages(Math.ceil(content.trending.length / visible));
          setActive(Math.round(rail.current.scrollLeft / ((card.offsetWidth + 20) * visible)));
        }
      }}>
        {content.trending.map((story) => <StoryCard key={story.href} story={story} />)}
      </div>
      <button className={styles.next} aria-label="Next trending stories" onClick={() => go(active + 1)}><ArrowRight /></button>
    </div>
    <div className={styles.pagination} aria-label="Choose trending stories page">
      {Array.from({ length: pages }, (_, index) => <button key={index} aria-label={`Trending stories page ${index + 1}`} aria-current={active === index ? "true" : undefined} onClick={() => go(index)} />)}
    </div>
    <Link className={styles.blueButton} href="/all-stories/">More stories</Link>
  </section>;
}
