import type { APIRoute } from "astro";
import { absUrl } from "../lib/seo";

// Search engines and AI assistants are welcome: being read and cited is the point of a portfolio.
// The named AI crawlers are listed explicitly so a host-level default can't be mistaken for intent.
const aiCrawlers = [
  // OpenAI: search index, live browsing for ChatGPT users, model training
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  // Anthropic: Claude search, live fetches for Claude users, training
  "Claude-SearchBot",
  "Claude-User",
  "ClaudeBot",
  // Perplexity
  "PerplexityBot",
  "Perplexity-User",
  // Google Gemini and AI Overviews grounding, Apple Intelligence
  "Google-Extended",
  "Applebot-Extended",
  // Others that power assistants and answer engines
  "Bingbot",
  "DuckAssistBot",
  "MistralAI-User",
  "meta-externalagent",
  "Amazonbot",
  "CCBot",
];

export const GET: APIRoute = () => {
  const lines = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /keystatic",
    "Disallow: /api/",
    "",
    ...aiCrawlers.map((ua) => `User-agent: ${ua}`),
    "Allow: /",
    "",
    `Sitemap: ${absUrl("/sitemap.xml")}`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
