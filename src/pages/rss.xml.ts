import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { render } from "astro:content";
import {
  SECTIONS,
  SITE_NAME,
  SITE_URL,
  TAGLINE,
  articlePath,
  getArticles,
  type Article,
} from "../lib/site";

const container = await AstroContainer.create();

// article.rendered.html leaves image placeholders, so render through Astro. Feed readers need
// absolute URLs.
async function fullHtml(article: Article) {
  const { Content } = await render(article);
  const html = await container.renderToString(Content);
  return html.replaceAll(/(src|href)="\//g, `$1="${SITE_URL}/`);
}

export async function GET(context: APIContext) {
  const articles = await getArticles();
  return rss({
    title: SITE_NAME,
    description: TAGLINE,
    site: context.site!,
    customData: "<language>en-us</language>",
    trailingSlash: true,
    items: await Promise.all(
      articles.map(async (article) => ({
        title: article.data.title,
        description: article.data.description,
        pubDate: article.data.date,
        link: articlePath(article),
        categories: [SECTIONS[article.data.section].label],
        content: await fullHtml(article),
      })),
    ),
  });
}
