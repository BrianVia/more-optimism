import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const articles = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/articles" }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        description: z.string(),
        date: z.coerce.date(),
        updated: z.coerce.date().optional(),
        section: z.enum([
          "ai",
          "data-centers",
          "technology",
          "science",
          "health",
          "work",
          "society",
        ]),
        keyFacts: z.array(z.string()).max(4).optional(),
        author: z.string().optional(),
        authorUrl: z.url().optional(),
        image: image().optional(),
        imageAlt: z.string().optional(),
        imageCaption: z.string().optional(),
      })
      .refine((data) => !data.image || data.imageAlt, {
        message: "An article with an image needs imageAlt",
      }),
});

export const collections = { articles };
