// Everything the site shows that can be worked out from the content is worked out here,
// so years, counts and stats never need typing by hand.
import { getCollection, type CollectionEntry } from "astro:content";
import { getExperience, getSite, type ExperienceEntry } from "./content";
import { ui, type Locale } from "../i18n";

export type Project = CollectionEntry<"projects">;

const now = new Date();
export const CURRENT_YEAR = now.getFullYear();

/** Projects in display order: the featured one first, then by `order`, then newest.
 *  In Vietnamese, each project uses its translation when there is one. Order, years, stack,
 *  links and images always come from the English entry. */
export async function getProjects(locale: Locale = "en"): Promise<Project[]> {
  const en = await getCollection("projects");
  const all = locale === "vi" ? await withTranslations(en) : en;
  return all.toSorted(
    (a, b) =>
      Number(b.data.featured) - Number(a.data.featured) ||
      a.data.order - b.data.order ||
      b.data.start - a.data.start,
  );
}

async function withTranslations(en: Project[]): Promise<Project[]> {
  const vi = new Map((await getCollection("projectsVi")).map((e) => [e.id, e]));
  return en.map((base) => {
    const t = vi.get(base.id);
    if (!t) return base;
    const b = base.data;
    return {
      ...t,
      data: {
        ...t.data,
        order: b.order,
        featured: b.featured,
        start: b.start,
        end: b.end,
        ongoing: b.ongoing,
        stack: b.stack,
        repo: b.repo,
        live: b.live,
        contributors: b.contributors,
        cover: {
          ...t.data.cover,
          pattern: b.cover.pattern,
          layout: b.cover.layout,
          screen: b.cover.screen,
          phone: b.cover.phone,
          focus: b.cover.focus,
          zoom: b.cover.zoom,
          phoneSide: b.cover.phoneSide,
        },
      },
    } as unknown as Project;
  });
}

/** "2025 — now", "2026", "2021–24". */
export function projectYears(p: Project["data"], locale: Locale = "en"): string {
  if (p.ongoing) return `${p.start} — ${ui[locale].experience.now}`;
  if (p.end && p.end !== p.start) return `${p.start}–${String(p.end).slice(-2)}`;
  return String(p.start);
}

const yearOf = (v: string) => Number(v.slice(0, 4));

/** "2024 —", "2021–24", "2022". */
export function experienceYears(e: ExperienceEntry): string {
  const s = yearOf(e.start);
  if (e.kind === "job" && !e.end) return `${s} —`;
  if (!e.end) return String(s);
  const end = yearOf(e.end);
  return end === s ? String(s) : `${s}–${String(end).slice(-2)}`;
}

/** The right-hand column of an experience row. */
export function experienceMetric(e: ExperienceEntry, locale: Locale = "en"): string {
  const t = ui[locale].experience;
  if (e.kind === "award") return t.award;
  if (e.kind === "community") return t.community;
  return e.teamSize ? t.teamOf(e.teamSize) : e.role;
}

export function experienceDetail(e: ExperienceEntry): string {
  return e.detail || e.stack.join(", ");
}

/** Experience sorted newest first: ongoing jobs, then by end or start. */
const sortKey = (e: ExperienceEntry) => (e.kind === "job" && !e.end ? "9999" : e.end || e.start);
const kindRank = (e: ExperienceEntry) => (e.kind === "job" ? 0 : 1);

export function sortedExperience(locale: Locale = "en"): ExperienceEntry[] {
  return getExperience(locale).toSorted((a, b) => {
    return kindRank(a) - kindRank(b) || sortKey(b).localeCompare(sortKey(a)) || b.start.localeCompare(a.start);
  });
}

const jobs = () => getExperience("en").filter((e) => e.kind === "job");

export function firstYear(): number {
  return Math.min(...jobs().map((e) => yearOf(e.start)));
}

/** "2020 — now · US · Japan · worldwide" */
export function experienceHeader(locale: Locale = "en"): string {
  const ongoing = jobs().some((e) => !e.end);
  const regions: string[] = [];
  for (const e of sortedExperience(locale)) {
    if (e.kind !== "job" || !e.region) continue;
    const r = ["worldwide", "toàn cầu"].includes(e.region.toLowerCase()) ? e.region.toLowerCase() : e.region;
    if (!regions.includes(r)) regions.push(r);
  }
  return [`${firstYear()} — ${ongoing ? ui[locale].experience.now : CURRENT_YEAR}`, ...regions].join(" · ");
}

export function listJoin(items: string[]): string {
  return items.join(", ");
}

export interface Metric {
  value: string;
  label: string;
}

export async function landingMetrics(locale: Locale = "en"): Promise<Metric[]> {
  const t = ui[locale].metrics;
  const metrics: Metric[] = [];
  const since = firstYear();
  metrics.push({ value: `${CURRENT_YEAR - since}+`, label: t.years(since) });
  const largest = Math.max(0, ...jobs().map((e) => e.teamSize ?? 0));
  if (largest) metrics.push({ value: String(largest), label: t.team });
  const featured = (await getProjects(locale)).find((p) => p.data.featured && p.data.contributors);
  if (featured) metrics.push({ value: String(featured.data.contributors), label: t.contributors(featured.data.title) });
  const llms = getSite(locale).hero.llmProviders;
  if (llms.length) metrics.push({ value: String(llms.length), label: t.llms(llmList(llms)) });
  return metrics;
}

function llmList(items: string[]) {
  return items.join(", ");
}

/** "Dec 2026" (or "Tháng 12, 2026") from "2026-12-01". */
export function monthYear(iso: string, locale: Locale = "en"): string {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00Z`);
  if (locale === "vi") return `Tháng ${d.getUTCMonth() + 1}, ${d.getUTCFullYear()}`;
  return d.toLocaleString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

/** "GMT+7" for an IANA time zone. */
export function gmtLabel(tz: string): string {
  try {
    const part = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "shortOffset" })
      .formatToParts(now)
      .find((p) => p.type === "timeZoneName");
    return part?.value ?? tz;
  } catch {
    return tz;
  }
}

export const pad2 = (n: number) => String(n).padStart(2, "0");

/** Label for a project's results, from their kinds. */
export function outcomesLabel(outcomes: Project["data"]["outcomes"], locale: Locale = "en"): string {
  const t = ui[locale].outcomes;
  const kinds = new Set(outcomes.map((o) => o.kind));
  if (kinds.size === 1 && kinds.has("modelled")) return t.modelled;
  if (kinds.size === 1 && kinds.has("target")) return t.target;
  if (kinds.size === 1 && kinds.has("real")) return t.real;
  return t.mixed;
}
