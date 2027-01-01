// astro.config.ts
import { defineConfig, envField, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import remarkToc from "remark-toc";
import remarkCollapse from "remark-collapse";
import remarkTranslation from "./src/utils/remarkTranslation";
import remarkCitazioni, {
  leggiBibliografia,
} from "./src/utils/remarkCitazioni";
import stripImageMetadata from "./src/integrations/stripImageMetadata";

import {
  transformerNotationDiff,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from "@shikijs/transformers";

import { transformerFileName } from "./src/utils/transformers/fileName";

import mdx from "@astrojs/mdx";

export default defineConfig({
  site: "https://www.odnikud.it",
  // ⭐ Unico blocco corretto
  integrations: [sitemap({
    entryLimit: 45000,
    // filter: (page) => !page.endsWith("/archives"), // opzionale
  }), mdx(), stripImageMetadata()],

  markdown: {
    remarkPlugins: [
      remarkToc,
      [remarkCollapse, { test: "Table of contents" }],
      remarkTranslation,
      [remarkCitazioni, { bibliografia: leggiBibliografia() }],
    ],
    shikiConfig: {
      themes: { light: "min-light", dark: "night-owl" },
      defaultColor: false,
      wrap: false,
      transformers: [
        transformerFileName({ style: "v2", hideDot: false }),
        transformerNotationHighlight(),
        transformerNotationWordHighlight(),
        transformerNotationDiff({ matchAlgorithm: "v3" }),
      ],
    },
  },

  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: { exclude: ["@resvg/resvg-js"] },
  },

  image: {
    responsiveStyles: true,
    layout: "constrained",
  },

  env: {
    schema: {
      PUBLIC_GOOGLE_SITE_VERIFICATION: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
    },
  },
  experimental: {
    preserveScriptOrder: true,
    fonts: [
      {
        name: "Merriweather",
        cssVariable: "--font-merriweather",
        provider: fontProviders.google(),
        fallbacks: ["serif"],
        weights: [400, 700],
        styles: ["normal", "italic"],
      },
      {
        name: "Google Sans Code",
        cssVariable: "--font-google-sans-code",
        provider: fontProviders.google(),
        fallbacks: ["monospace"],
        weights: [300, 400, 500, 600, 700],
        styles: ["normal", "italic"],
      },
      {
        name: "Raleway",
        cssVariable: "--font-raleway",
        provider: fontProviders.google(),
        fallbacks: ["sans-serif"],
        weights: [300, 400, 500, 600, 700],
        styles: ["normal", "italic"],
      },
      {
        name: "IBM Plex Sans",
        cssVariable: "--font-ibm-plex-sans",
        provider: fontProviders.google(),
        fallbacks: ["sans-serif"],
        weights: [400, 500, 600, 700],
        styles: ["normal", "italic"],
      },
      {
        name: "Inter",
        cssVariable: "--font-inter",
        provider: fontProviders.google(),
        fallbacks: ["sans-serif"],
        weights: [400, 500, 600, 700],
        styles: ["normal", "italic"],
      },
    ],
  },
});
