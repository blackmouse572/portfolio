import type { APIRoute } from "astro";
import { getProjects } from "../lib/derive";
import { llmsFullTxt } from "../lib/llms";

export const GET: APIRoute = async () =>
  new Response(llmsFullTxt(await getProjects()), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
