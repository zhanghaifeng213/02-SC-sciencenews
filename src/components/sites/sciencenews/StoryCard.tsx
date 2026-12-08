import Image from "next/image";
import content from "./content.json";
import styles from "./sciencenews.module.css";
import { localHref } from "./urls";

export type Story = (typeof content.featured)[number];

export function StoryCard({ story, className = "", showCategory = true, showMeta = true }: {
  story: Story; className?: string; showCategory?: boolean; showMeta?: boolean;
}) {
  return (
    <article className={`${styles.story} ${className}`}>
      {story.image && <a href={localHref(story.href)} className={styles.storyImage} tabIndex={-1} aria-hidden="true">
        <Image src={story.image} width={680} height={383} alt={story.alt} unoptimized />
        {story.video && <span className={styles.play} aria-hidden="true">▶</span>}
      </a>}
      <div className={styles.storyContent}>
        {showCategory && story.category && <a className={styles.category} href={localHref(story.categoryHref)}>{story.category}</a>}
        <h3><a href={localHref(story.href)}>{story.title}</a></h3>
        {story.excerpt && <p className={styles.excerpt}>{story.excerpt}</p>}
        {showMeta && story.author && <p className={styles.meta}>By {story.author}<span aria-hidden="true"> · </span><time>{story.date}</time></p>}
      </div>
    </article>
  );
}
