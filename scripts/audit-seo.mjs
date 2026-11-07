// Fails when any built page is missing SEO basics. Runs after `astro build` in `pnpm check`.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const SITE = "https://more-optimism.com";
const problems = [];
const seen = { title: new Map(), description: new Map() };

const attr = (html, name) =>
  new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`).exec(html)?.[1];
const toDistPath = (url) => join("dist", new URL(url).pathname);

async function checkShareImage(page, url) {
  if (!url?.startsWith(`${SITE}/`)) return problems.push(`${page}: bad og:image ${url}`);
  if (!existsSync(toDistPath(url))) return problems.push(`${page}: missing file ${url}`);
  const { width, height } = await sharp(toDistPath(url)).metadata();
  if (width !== 1200 || height !== 630) problems.push(`${page}: og:image is ${width}x${height}`);
}

function checkHeadings(page, html) {
  const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((match) => Number(match[1]));
  if (levels.filter((level) => level === 1).length !== 1) problems.push(`${page}: needs one h1`);
  levels.forEach((level, index) => {
    if (index > 0 && level > levels[index - 1] + 1) problems.push(`${page}: heading skips a level`);
  });
}

function checkSchema(page, html) {
  const block = /<script type="application\/ld\+json">(.*?)<\/script>/s.exec(html)?.[1];
  if (!block) return problems.push(`${page}: no JSON-LD`);
  const types = JSON.parse(block)["@graph"].map((node) => node["@type"]);
  const required = page.startsWith("articles/") ? ["NewsArticle", "BreadcrumbList"] : [];
  if (page.startsWith("section/")) required.push("BreadcrumbList");
  if (page === "index.html") required.push("WebSite");
  for (const type of required) {
    if (!types.includes(type)) problems.push(`${page}: JSON-LD missing ${type}`);
  }
}

const pages = readdirSync("dist", { recursive: true })
  .filter((file) => file.endsWith(".html"))
  .map(String);
const sitemap = readFileSync("dist/sitemap-0.xml", "utf8");

for (const page of pages) {
  const html = readFileSync(join("dist", page), "utf8");
  const title = /<title>(.*?)<\/title>/.exec(html)?.[1];
  const description = attr(html, "description");
  const robots = attr(html, "robots");
  const canonical = /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1];

  if (html.includes("](http")) problems.push(`${page}: unrendered Markdown link`);
  if (!title) problems.push(`${page}: no title`);
  if (!description) problems.push(`${page}: no description`);
  for (const tag of [
    "og:title",
    "og:description",
    "og:image:alt",
    "twitter:card",
    "twitter:image",
  ]) {
    if (!attr(html, tag)) problems.push(`${page}: no ${tag}`);
  }
  await checkShareImage(page, attr(html, "og:image"));
  checkHeadings(page, html);
  checkSchema(page, html);

  if (page === "404.html") {
    if (robots !== "noindex") problems.push("404.html: must be noindex");
    continue;
  }

  const path = `/${page.replace(/index\.html$/, "")}`;
  if (canonical !== `${SITE}${path}`) problems.push(`${page}: canonical is ${canonical}`);
  if (!robots?.includes("max-image-preview:large")) problems.push(`${page}: weak robots meta`);
  if (!sitemap.includes(`<loc>${SITE}${path}</loc>`)) problems.push(`${page}: not in sitemap`);
  for (const [key, value] of [
    ["title", title],
    ["description", description],
  ]) {
    if (seen[key].has(value)) problems.push(`${page}: same ${key} as ${seen[key].get(value)}`);
    seen[key].set(value, page);
  }
}

for (const file of ["robots.txt", "rss.xml", "news-sitemap.xml", "sitemap-index.xml"]) {
  if (!existsSync(join("dist", file))) problems.push(`missing ${file}`);
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`SEO audit passed for ${pages.length} pages.`);
