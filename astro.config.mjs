// @ts-check
import { readdirSync, readFileSync } from "node:fs";
import sitemap from "@astrojs/sitemap";
import { defineConfig, fontProviders } from "astro/config";

// Astro config cannot read content collections, so sitemap dates come straight from frontmatter.
const articlesDir = "./src/content/articles";
const lastModified = new Map(
  readdirSync(articlesDir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const frontmatter = readFileSync(`${articlesDir}/${file}`, "utf8").split("---")[1];
      const date = /^updated:\s*(\S+)/m.exec(frontmatter) ?? /^date:\s*(\S+)/m.exec(frontmatter);
      return [file.slice(0, -3), date?.[1]];
    }),
);

export default defineConfig({
  site: "https://more-optimism.com",
  trailingSlash: "always",
  build: { inlineStylesheets: "always" },
  integrations: [
    sitemap({
      serialize(item) {
        const id = /\/articles\/([^/]+)\/$/.exec(item.url)?.[1];
        const date = id && lastModified.get(id);
        return date ? { ...item, lastmod: new Date(date).toISOString() } : item;
      },
    }),
  ],
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Schibsted Grotesk",
      cssVariable: "--font-sans",
      weights: [400, 500, 600, 700, 900],
      styles: ["normal", "italic"],
    },
  ],
});
