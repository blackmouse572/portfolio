import type { APIRoute } from "astro";
import { execFileSync } from "node:child_process";
import { getProjects } from "../lib/derive";
import { absUrl, ogImagePath } from "../lib/seo";
import { localeMeta, localePath, locales } from "../i18n";

/** Last commit date of a file, so lastmod only moves when the content does. */
function lastModified(file: string): string | undefined {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cI", "--", file], { encoding: "utf8" }).trim();
    return out || undefined;
  } catch {
    return undefined;
  }
}

const latest = (dates: (string | undefined)[]) => dates.filter(Boolean).toSorted().at(-1);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const GET: APIRoute = async () => {
  const projects = await getProjects();
  const projectDates = projects.map((p) =>
    latest([lastModified(`src/content/projects/${p.id}.md`), lastModified(`src/content/vi/projects/${p.id}.md`)]),
  );
  const pages = [
    {
      path: "/",
      lastmod: latest([
        lastModified("src/content/site.json"),
        lastModified("src/content/experience.json"),
        lastModified("src/content/vi/site.json"),
        lastModified("src/content/vi/experience.json"),
        ...projectDates,
      ]),
      image: absUrl(ogImagePath("home")),
      priority: "1.0",
    },
    ...projects.map((p, i) => ({
      path: `/work/${p.id}/`,
      lastmod: projectDates[i],
      image: absUrl(ogImagePath(`work/${p.id}`)),
      priority: p.data.featured ? "0.9" : "0.8",
    })),
  ];
  // Each page is listed once per language, with hreflang links to the other versions.
  const urls = locales.flatMap((locale) =>
    pages.map((pg) => ({
      ...pg,
      loc: absUrl(localePath(locale, pg.path)),
      alternates: [
        ...locales.map((l) => ({ hreflang: localeMeta[l].lang, href: absUrl(localePath(l, pg.path)) })),
        { hreflang: "x-default", href: absUrl(pg.path) },
      ],
    })),
  );
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls
  .map(
    (u) => `  <url>
    <loc>${esc(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ""}
${u.alternates.map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${esc(a.href)}" />`).join("\n")}
    <priority>${u.priority}</priority>
    <image:image><image:loc>${esc(u.image)}</image:loc></image:image>
  </url>`,
  )
  .join("\n")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
