import { SITE_NAME, SITE_URL, TAGLINE, type Article, articlePath } from "./site";

const absolute = (path: string) => new URL(path, SITE_URL).href;

const organization = {
  "@type": "NewsMediaOrganization",
  "@id": absolute("/#organization"),
  name: SITE_NAME,
  url: absolute("/"),
  logo: { "@type": "ImageObject", url: absolute("/logo.png"), width: 512, height: 512 },
};

export const websiteNode = () => ({
  "@type": "WebSite",
  "@id": absolute("/#website"),
  url: absolute("/"),
  name: SITE_NAME,
  description: TAGLINE,
  inLanguage: "en",
  publisher: { "@id": organization["@id"] },
});

export const breadcrumbNode = (crumbs: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map(({ name, path }, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name,
    item: absolute(path),
  })),
});

export function articleNode(article: Article, images: string[]) {
  const { title, description, date, updated, author, authorUrl } = article.data;
  const url = absolute(articlePath(article));
  return {
    "@type": "NewsArticle",
    "@id": `${url}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: title,
    description,
    image: images.map(absolute),
    datePublished: date.toISOString(),
    dateModified: (updated ?? date).toISOString(),
    author: author
      ? { "@type": "Person", name: author, ...(authorUrl && { url: authorUrl }) }
      : { "@id": organization["@id"] },
    publisher: { "@id": organization["@id"] },
    inLanguage: "en",
  };
}

// The organization rides along on every page. "<" is escaped so content cannot close the script tag.
export const jsonLd = (nodes: object[]) =>
  JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [organization, ...nodes],
  }).replaceAll("<", "\\u003c");
