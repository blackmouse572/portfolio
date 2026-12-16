// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import keystatic from "@keystatic/astro";
import { unified } from "@astrojs/markdown-remark";
import { rehypeFigures } from "./src/lib/rehype-figures.mjs";

// Keystatic's admin UI (/keystatic) runs with `npm run dev` and writes straight to the
// content files in this repo. The production build stays fully static, so no server
// adapter is needed. See README for switching Keystatic to GitHub mode later.
const isDev = process.argv.includes("dev");

export default defineConfig({
  site: "https://blackmouse572.github.io",
  integrations: [react(), ...(isDev ? [keystatic()] : [])],
  markdown: {
    processor: unified({ rehypePlugins: [rehypeFigures] }),
  },
});
