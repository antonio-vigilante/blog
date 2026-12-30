import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { SITE } from "@/config";

export const BLOG_PATH = "src/data/blog";

const blog = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: `./${BLOG_PATH}` }),
  schema: ({ image }) =>
    z.object({
      author: z.string().default(SITE.author),
      // Pages CMS può salvare la data come testo e lasciare null i campi vuoti
      pubDatetime: z.coerce.date(),
      modDatetime: z.date().optional().nullable(),
      title: z.string(),
      featured: z.boolean().optional(),
      draft: z.boolean().optional(),
      tags: z
        .array(z.string())
        .nullish()
        .transform(tags => tags ?? ["others"]),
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
    // Compilati da Pages CMS (.pages.yml): i campi vuoti possono essere null
    images: z.array(z.string()).nullish(),
    video: z.string().nullish(),
    caption: z.string().nullish(),
    pubDatetime: z.coerce.date(),
    // Facoltativi: solo le schede con un titolo hanno una pagina propria
    title: z.string().optional(),
    description: z.string().optional(),
    location: z.string().optional(),
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { blog, gallery };
