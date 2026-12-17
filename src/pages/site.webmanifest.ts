import type { APIRoute } from "astro";
import { site } from "../lib/content";

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      name: site.seo.title,
      short_name: site.profile.name,
      description: site.seo.description,
      start_url: "/",
      display: "browser",
      background_color: "#f7f7f7",
      theme_color: "#f5f5f5",
      icons: [
        { src: "/favicon.svg", sizes: "any", type: "image/svg+xml" },
        { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
    }),
    { headers: { "Content-Type": "application/manifest+json" } },
  );
