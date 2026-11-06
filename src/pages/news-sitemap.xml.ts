import { SITE_NAME, SITE_URL, articlePath, getArticles } from "../lib/site";

const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1000;
const escapeXml = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

// Google News only reads the last two days of stories. The window is measured at build time.
export async function GET() {
  const articles = await getArticles();
  const recent = articles.filter(
    (article) => Date.now() - article.data.date.getTime() <= TWO_DAYS_MS,
  );
  const urls = recent.map(
    (article) => `<url>
<loc>${new URL(articlePath(article), SITE_URL).href}</loc>
<news:news>
<news:publication><news:name>${SITE_NAME}</news:name><news:language>en</news:language></news:publication>
<news:publication_date>${article.data.date.toISOString()}</news:publication_date>
<news:title>${escapeXml(article.data.title)}</news:title>
</news:news>
</url>`,
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls.join("\n")}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml" } });
}
