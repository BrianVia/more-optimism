import { getCollection, type CollectionEntry } from "astro:content";

export const SITE_NAME = "More Optimism";
export const SITE_URL = "https://more-optimism.com";
export const HOME_TITLE = "More Optimism: Positive AI and Technology News";
export const TAGLINE =
  "A publication about AI, technology, and their positive impact on humans and society.";

export type Article = CollectionEntry<"articles">;
export type Section = Article["data"]["section"];

export const SECTIONS: Record<Section, { label: string; description: string }> = {
  ai: {
    label: "AI",
    description: "AI news about the tools and research making life better for people.",
  },
  "data-centers": {
    label: "Data Centers",
    description: "News about the data centers powering AI and the communities around them.",
  },
  technology: {
    label: "Technology",
    description: "Technology news about what is working and who it helps.",
  },
  science: {
    label: "Science",
    description: "Science news about the discoveries moving people forward.",
  },
  health: {
    label: "Health",
    description: "Health news about better care, new treatments, and longer lives.",
  },
  work: {
    label: "Work",
    description: "News about how technology is changing work for the better.",
  },
  society: {
    label: "Society",
    description: "News about how technology is helping communities and society.",
  },
};

export async function getArticles(): Promise<Article[]> {
  const articles = await getCollection("articles");
  return articles.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function getSections(articles: Article[]): Section[] {
  return [...new Set(articles.map((article) => article.data.section))].sort();
}

export function getRelated(article: Article, articles: Article[]): Article[] {
  const others = articles.filter((other) => other.id !== article.id);
  const sameSection = (other: Article) => other.data.section === article.data.section;
  return [...others.filter(sameSection), ...others.filter((other) => !sameSection(other))].slice(
    0,
    3,
  );
}

export const articlePath = (article: Article) => `/articles/${article.id}/`;
export const sectionPath = (section: Section) => `/section/${section}/`;
export const articleCardPath = (article: Article) => `/og/articles/${article.id}.png`;
export const sectionCardPath = (section: Section) => `/og/section/${section}.png`;

// Frontmatter dates parse as UTC midnight. Formatting in any other zone shows the day before.
const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });
export const formatDate = (date: Date) => dateFormat.format(date);

// Key facts and captions are short frontmatter strings, so they only support [text](https://...).
export function inlineLinks(text: string): string {
  const escaped = text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
  return escaped.replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>');
}

export function readingMinutes(article: Article): number {
  const words = article.body?.trim().split(/\s+/).length ?? 0;
  return Math.max(1, Math.round(words / 225));
}
