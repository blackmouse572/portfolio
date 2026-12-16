// Search and AI discoverability: absolute URLs, keywords and schema.org JSON-LD.
// Everything here is built from the content files, so nothing is typed twice.
import { experience, site } from "./content";
import { projectYears, type Project } from "./derive";

const { profile, seo, hero } = site;

/** The production origin, without a trailing slash. Set in site.json → seo.url (or SITE_URL). */
export const SITE_URL = (import.meta.env.SITE ?? seo.url).replace(/\/+$/, "");

export const absUrl = (path: string) => new URL(path, `${SITE_URL}/`).toString();

export const projectPath = (p: Project) => `/work/${p.id}/`;
export const ogImagePath = (slug: string) => `/og/${slug}.png`;

export const githubUrl = profile.github ? `https://github.com/${profile.github}` : "";

/** Profiles that are the same person, for `sameAs` and llms.txt. */
export const sameAs = [githubUrl, profile.linkedin].filter(Boolean) as string[];

/** Skills, from the stacks in experience and projects plus the LLM providers. */
export function knowsAbout(projects: Project[]): string[] {
  const set = new Set<string>(["AI agents", "Model Context Protocol (MCP)", "Full-stack web development"]);
  for (const e of experience) e.stack.forEach((s) => set.add(s));
  for (const p of projects) p.data.stack.forEach((s) => set.add(s));
  hero.llmProviders.forEach((s) => set.add(s));
  return [...set];
}

/** Page keywords: the site's list, plus a project's tags and stack on its case study. */
export function keywordsFor(project?: Project): string[] {
  if (!project) return seo.keywords;
  const p = project.data;
  return [...new Set([p.title, ...p.tags, ...p.stack, profile.name, profile.nativeName].filter(Boolean))];
}

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

type Json = Record<string, unknown>;

export function personSchema(projects: Project[]): Json {
  const award = experience.filter((e) => e.kind === "award").map((e) => `${e.title} (${e.start.slice(0, 4)})`);
  const memberOf = experience
    .filter((e) => e.kind === "community")
    .map((e) => ({ "@type": "Organization", name: e.title, ...(e.role ? { description: e.role } : {}) }));
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: profile.name,
    ...(profile.nativeName ? { alternateName: profile.nativeName } : {}),
    givenName: profile.name.split(" ")[0],
    familyName: profile.name.split(" ").slice(1).join(" "),
    jobTitle: profile.role,
    description: seo.description,
    url: `${SITE_URL}/`,
    image: absUrl(ogImagePath("home")),
    ...(sameAs.length ? { sameAs } : {}),
    ...(profile.email ? { email: `mailto:${profile.email}` } : {}),
    homeLocation: { "@type": "Country", name: profile.location || "Vietnam" },
    nationality: { "@type": "Country", name: "Vietnam" },
    knowsLanguage: ["en", "vi"],
    knowsAbout: knowsAbout(projects),
    ...(award.length ? { award } : {}),
    ...(memberOf.length ? { memberOf } : {}),
    hasOccupation: {
      "@type": "Occupation",
      name: profile.role,
      occupationLocation: { "@type": "Country", name: "Vietnam" },
      skills: knowsAbout(projects).join(", "),
    },
  };
}

export function websiteSchema(): Json {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: profile.name,
    alternateName: [profile.nativeName, `${profile.name} portfolio`].filter(Boolean),
    description: seo.description,
    inLanguage: "en",
    author: { "@id": PERSON_ID },
    publisher: { "@id": PERSON_ID },
  };
}

/** A project as schema.org: source code when it has a public repo, otherwise a creative work. */
export function projectSchema(project: Project): Json {
  const p = project.data;
  const url = absUrl(projectPath(project));
  const base: Json = {
    "@id": `${url}#project`,
    name: p.title,
    description: p.summary,
    url,
    image: absUrl(ogImagePath(`work/${project.id}`)),
    keywords: [...p.tags, ...p.stack].join(", "),
    dateCreated: String(p.start),
    ...(p.ongoing ? {} : p.end ? { dateModified: String(p.end) } : {}),
    creativeWorkStatus: p.ongoing ? "Active" : "Published",
    author: { "@id": PERSON_ID },
    creator: { "@id": PERSON_ID },
    ...(p.role ? { creditText: `${profile.name}: ${p.role}` } : {}),
    inLanguage: "en",
  };
  if (p.repo) {
    return {
      "@type": "SoftwareSourceCode",
      ...base,
      codeRepository: p.repo,
      ...(p.stack.length ? { programmingLanguage: p.stack } : {}),
      ...(p.live ? { sameAs: p.live } : {}),
    };
  }
  return {
    "@type": "CreativeWork",
    ...base,
    genre: "Case study",
    ...(p.live ? { sameAs: p.live } : {}),
  };
}

export function homeGraph(projects: Project[]): Json {
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteSchema(),
      personSchema(projects),
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profile`,
        url: `${SITE_URL}/`,
        name: seo.title,
        description: seo.description,
        inLanguage: "en",
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
        primaryImageOfPage: absUrl(ogImagePath("home")),
        hasPart: projects.map((p) => ({ "@id": `${absUrl(projectPath(p))}#project` })),
      },
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/#works`,
        name: "Selected work",
        itemListElement: projects.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: projectSchema(p),
        })),
      },
    ],
  };
}

export function projectGraph(project: Project, projects: Project[]): Json {
  const url = absUrl(projectPath(project));
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteSchema(),
      personSchema(projects),
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${project.data.title} · ${profile.name}`,
        description: project.data.summary,
        inLanguage: "en",
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": `${url}#project` },
        author: { "@id": PERSON_ID },
        primaryImageOfPage: absUrl(ogImagePath(`work/${project.id}`)),
        breadcrumb: {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: profile.name, item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Work", item: `${SITE_URL}/#works` },
            { "@type": "ListItem", position: 3, name: project.data.title, item: url },
          ],
        },
      },
      projectSchema(project),
    ],
  };
}

/** One line per project for llms.txt. */
export function projectLine(project: Project): string {
  const p = project.data;
  const bits = [p.role, projectYears(p), p.stack.join(", ")].filter(Boolean).join(" · ");
  return `- [${p.title}](${absUrl(projectPath(project))}): ${p.summary.replace(/\s+/g, " ").trim()} (${bits})`;
}
