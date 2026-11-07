## Publishing an article

Articles arrive in any form. Turn each one into `src/content/articles/<slug>.md`. The slug is the URL. Keep the author's words. Do not invent facts, quotes, or a byline.

```md
---
title: Headline
description: One or two sentence summary. Shown under the headline and in share cards.
date: 2026-11-06
updated: 2026-11-07 # optional, only when the story really changed
section: ai # ai, data-centers, technology, science, health, work, or society
keyFacts: # optional, 4 at most, shown above the story. Keep every source qualifier.
  - One short fact from the story
author: Name # optional
authorUrl: https://example.com/name # optional
image: ../../assets/articles/<slug>.jpg # optional, at least 1600px wide
imageAlt: What the image shows # required when image is set
imageCaption: Caption and credit # optional
---

Body in Markdown. Start with text, not an H1. The title is the H1.
```

Use a lowercase slug. The newest article becomes the lead story. A section appears in the nav once it has an article. To add a section, add it to the enum in `src/content.config.ts`.

Run `pnpm format`, `pnpm check`, then `pnpm run deploy`. Plain `pnpm deploy` is a different, built-in pnpm command.

`keyFacts` and `imageCaption` support `[text](https://...)` links. The caption shows wherever the image appears, so it must carry any required credit. Licensed images need the author, source link, and license link, and the site crops images, so never call one unaltered.

## X embeds

Put the post where it belongs in the Markdown as a `figure.x-embed` holding a `blockquote.twitter-tweet`, with the post text and a link to it. See the Harwood article. That quote is the fallback when X is blocked. The caption must say who posted it and whether they are an interested party. `src/pages/articles/[id].astro` loads X's script only when the embed nears the screen.

## SEO

`pnpm check` ends with `scripts/audit-seo.mjs`, which fails the build on any missing or broken SEO tag. Every page must keep its own title, description, canonical, share image, and JSON-LD. Articles without a photo get a generated card from `src/pages/og/[...path].png.ts`. JSON-LD lives in `src/lib/schema.ts`.

## Type checking

The repo is on TypeScript 7. `astro check` does not support it, so `pnpm typecheck` covers `.ts` files only and not `.astro` frontmatter. Keep logic in `src/lib/site.ts`. Revisit with `@astrojs/ts-content-mapper` once on TypeScript 7.1 or later.

## Install layout

`.npmrc` sets `node-linker=hoisted`. Astro's build output imports `cookie` and `zod` from the project root, so pnpm's strict layout fails or picks up a stray copy from a parent folder.

## Design context

See `.impeccable.md`.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
