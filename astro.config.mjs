// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import keystatic from "@keystatic/astro";
import { unified } from "@astrojs/markdown-remark";
import { rehypeFigures } from "./src/lib/rehype-figures.mjs";
import siteContent from "./src/content/site.json" with { type: "json" };

// Keystatic's admin UI (/keystatic) runs with `npm run dev` and writes straight to the
// content files in this repo. The production build stays fully static, so no server
// adapter is needed. See README for switching Keystatic to GitHub mode later.
const isDev = process.argv.includes("dev");

// The production domain lives in one place: `seo.url` in src/content/site.json (editable in
// Keystatic under Site text → Search and AI). A SITE_URL env var overrides it, e.g. for previews.
// Canonical links, the sitemap, robots.txt, llms.txt, social cards and JSON-LD all use it.
const site = (process.env.SITE_URL || siteContent.seo.url).replace(/\/+$/, "");

export default defineConfig({
  site,
  trailingSlash: "ignore",
  // English at /, Vietnamese at /vi/. Pages under src/pages/vi render the same templates;
  // the language is read from the URL (src/i18n).
  i18n: { locales: ["en", "vi"], defaultLocale: "en", routing: { prefixDefaultLocale: false } },
  integrations: [react(), ...(isDev ? [keystatic()] : [])],
  markdown: {
    processor: unified({ rehypePlugins: [rehypeFigures] }),
  },
});
