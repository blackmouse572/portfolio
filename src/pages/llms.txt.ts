import type { APIRoute } from "astro";
import { getProjects } from "../lib/derive";
import { llmsTxt } from "../lib/llms";

// https://llmstxt.org: a short, Markdown map of the site for AI assistants.
export const GET: APIRoute = async () =>
  new Response(llmsTxt(await getProjects()), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
