import type { APIRoute } from "astro";
import { touchIcon } from "../lib/og";

export const GET: APIRoute = async () => new Response(await touchIcon(), { headers: { "Content-Type": "image/png" } });
