import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { SITE } from "@/config";

export const BLOG_PATH = "src/data/blog";

const blog = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: `./${BLOG_PATH}` }),
  schema: ({ image }) =>
    z.object({
      author: z.string().default(SITE.author),
      pubDatetime: z.date(),
      modDatetime: z.date().optional().nullable(),
      title: z.string(),
      featured: z.boolean().optional(),
      draft: z.boolean().optional(),
      tags: z.array(z.string()).default(["others"]),
      ogImage: image().or(z.string()).optional(),
      description: z.string(),
      canonicalURL: z.string().optional(),
      hideEditPost: z.boolean().optional(),
      timezone: z.string().optional(),
      heroImage: z.string().optional(),
      // Lingua principale del post
      lang: z.enum(["it", "en"]).default("it"),
      // Titolo/descrizione della traduzione (testo dopo <!-- translation -->)
      translation: z
        .object({
          title: z.string(),
          description: z.string().optional(),
        })
        .optional(),
    }),
});

export const GALLERY_PATH = "src/data/gallery";

const gallery = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: "./src/data/gallery" }),
  schema: z.object({
    title: z.string(),
    pubDatetime: z.date(),
    image: z.string().optional(),
    video: z.string().optional(),
    description: z.string().optional(),
    location: z.string().optional(),
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { blog, gallery };
