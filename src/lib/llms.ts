// Plain-text and Markdown views of the site for AI assistants (llms.txt, llms-full.txt, /work/*.md).
import { experience, site } from "./content";
import { experienceYears, firstYear, outcomesLabel, projectYears, type Project } from "./derive";
import { absUrl, githubUrl, projectLine, projectPath } from "./seo";

const { profile, seo, hero, services, process } = site;

const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

/** Relative links and images in a body become absolute, so the Markdown works anywhere. */
const absolutise = (md: string) => md.replace(/\]\((\/[^)\s]*)/g, (_, path) => `](${absUrl(path)}`);

export function aboutLines(): string[] {
  const links = [
    githubUrl && `- GitHub: ${githubUrl}`,
    profile.linkedin && `- LinkedIn: ${profile.linkedin}`,
    profile.email && `- Email: ${profile.email}`,
  ].filter(Boolean) as string[];
  return [
    `- Name: ${profile.name}${profile.nativeName ? ` (Vietnamese: ${profile.nativeName})` : ""}`,
    `- Role: ${profile.role}. ${hero.badge}`,
    `- Based in: ${profile.location}, ${profile.timezone}. ${profile.workModes}`,
    `- Shipping production software since ${firstYear()}`,
    hero.llmProviders.length ? `- LLM providers integrated: ${hero.llmProviders.join(", ")}` : "",
    profile.available && profile.availableLabel ? `- Availability: ${profile.availableLabel}` : "",
    hero.nowText ? `- Now: ${oneLine(hero.nowText)}` : "",
    ...links,
  ].filter(Boolean);
}

export function experienceLines(): string[] {
  return experience.map((e) => {
    const bits = [e.role, e.region, e.teamSize ? `team of ${e.teamSize}` : "", e.stack.join(", ")].filter(Boolean);
    const years = experienceYears(e).replace(/—$/, "— now");
    return `- ${years} · ${e.title}${bits.length ? `: ${bits.join(" · ")}` : ""}`;
  });
}

export function llmsTxt(projects: Project[]): string {
  return [
    `# ${profile.name}`,
    "",
    `> ${oneLine(seo.description)}`,
    "",
    oneLine(hero.intro),
    "",
    ...aboutLines(),
    "",
    ...(services.items.length
      ? [
          "## Services",
          "",
          ...services.items.map((s) => {
            const proof = s.projects
              .map((slug) => projects.find((p) => p.id === slug))
              .filter((p) => p !== undefined)
              .map((p) => `[${p.data.title}](${absUrl(projectPath(p))})`);
            return `- ${s.name}: ${oneLine(s.problem)} ${oneLine(s.body)}${proof.length ? ` Done in: ${proof.join(", ")}.` : ""}`;
          }),
          "",
        ]
      : []),
    "## Work",
    "",
    ...projects.map(projectLine),
    "",
    "## Case studies in Markdown",
    "",
    ...projects.map((p) => `- [${p.data.title}](${absUrl(`/work/${p.id}.md`)})`),
    "",
    "## Experience",
    "",
    ...experienceLines(),
    "",
    "## How an engagement works",
    "",
    ...(process.description ? [oneLine(process.description), ""] : []),
    ...process.steps.map((s) => `- ${s.title} (${s.when}): ${oneLine(s.body)} Output: ${s.output}.`),
    "",
    "## Optional",
    "",
    `- [Full text of every case study](${absUrl("/llms-full.txt")})`,
    `- [Vietnamese version of this site (Tiếng Việt)](${absUrl("/vi/")})`,
    `- [Sitemap](${absUrl("/sitemap.xml")})`,
    "",
  ].join("\n");
}

export function projectMarkdown(project: Project): string {
  const p = project.data;
  const facts = [
    p.role && `- Role: ${p.role}`,
    p.client && `- Client: ${p.client}`,
    `- When: ${projectYears(p)}`,
    p.stack.length && `- Stack: ${p.stack.join(", ")}`,
    p.tags.length && `- Tags: ${p.tags.join(", ")}`,
    p.repo && `- Code: ${p.repo}`,
    p.live && `- Live: ${p.live}`,
    p.contributors && `- Contributors: ${p.contributors}`,
    `- Case study: ${absUrl(projectPath(project))}`,
    `- Author: ${profile.name}${profile.nativeName ? ` (${profile.nativeName})` : ""}`,
  ].filter(Boolean);
  const outcomes = p.outcomes.length
    ? [
        `## ${outcomesLabel(p.outcomes)}`,
        "",
        ...p.outcomes.map((o) => `- ${o.value}: ${o.label}${o.kind === "real" ? "" : ` (${o.kind})`}`),
        ...(p.outcomesNote ? ["", oneLine(p.outcomesNote)] : []),
        "",
      ]
    : [];
  return [
    `# ${p.title}`,
    "",
    `> ${oneLine(p.summary)}`,
    "",
    ...facts,
    "",
    ...outcomes,
    absolutise((project.body ?? "").trim()),
    "",
  ].join("\n");
}

export function llmsFullTxt(projects: Project[]): string {
  return [
    llmsTxt(projects).trimEnd(),
    "",
    "---",
    "",
    ...projects.flatMap((p) => [projectMarkdown(p).replace(/^# /, "# Case study: ").trimEnd(), "", "---", ""]),
  ].join("\n");
}
