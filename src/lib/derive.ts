// Everything the site shows that can be worked out from the content is worked out here,
// so years, counts and stats never need typing by hand.
import { getCollection, type CollectionEntry } from "astro:content";
import { experience, site, type ExperienceEntry } from "./content";

export type Project = CollectionEntry<"projects">;

const now = new Date();
export const CURRENT_YEAR = now.getFullYear();

/** Projects in display order: the featured one first, then by `order`, then newest. */
export async function getProjects(): Promise<Project[]> {
  const all = await getCollection("projects");
  return all.toSorted(
    (a, b) =>
      Number(b.data.featured) - Number(a.data.featured) ||
      a.data.order - b.data.order ||
      b.data.start - a.data.start,
  );
}

/** "2025 — now", "2026", "2021–24". */
export function projectYears(p: Project["data"]): string {
  if (p.ongoing) return `${p.start} — now`;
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
export function experienceMetric(e: ExperienceEntry): string {
  if (e.kind === "award") return "Award";
  if (e.kind === "community") return "Community";
  return e.teamSize ? `Team of ${e.teamSize}` : e.role;
}

export function experienceDetail(e: ExperienceEntry): string {
  return e.detail || e.stack.join(", ");
}

/** Experience sorted newest first: ongoing jobs, then by end or start. */
const sortKey = (e: ExperienceEntry) => (e.kind === "job" && !e.end ? "9999" : e.end || e.start);
const kindRank = (e: ExperienceEntry) => (e.kind === "job" ? 0 : 1);

export function sortedExperience(): ExperienceEntry[] {
  return experience.toSorted((a, b) => {
    return kindRank(a) - kindRank(b) || sortKey(b).localeCompare(sortKey(a)) || b.start.localeCompare(a.start);
  });
}

const jobs = () => experience.filter((e) => e.kind === "job");

export function firstYear(): number {
  return Math.min(...jobs().map((e) => yearOf(e.start)));
}

/** "2020 — now · US · Japan · worldwide" */
export function experienceHeader(): string {
  const ongoing = jobs().some((e) => !e.end);
  const regions: string[] = [];
  for (const e of sortedExperience()) {
    if (e.kind !== "job" || !e.region) continue;
    const r = e.region.toLowerCase() === "worldwide" ? "worldwide" : e.region;
    if (!regions.includes(r)) regions.push(r);
  }
  return [`${firstYear()} — ${ongoing ? "now" : CURRENT_YEAR}`, ...regions].join(" · ");
}

export function listJoin(items: string[]): string {
  return items.join(", ");
}

export interface Metric {
  value: string;
  label: string;
}

export async function landingMetrics(): Promise<Metric[]> {
  const metrics: Metric[] = [];
  const since = firstYear();
  metrics.push({ value: `${CURRENT_YEAR - since}+`, label: `years shipping production software, since ${since}` });
  const largest = Math.max(0, ...jobs().map((e) => e.teamSize ?? 0));
  if (largest) metrics.push({ value: String(largest), label: "people on the largest team I’ve shipped with" });
  const featured = (await getProjects()).find((p) => p.data.featured && p.data.contributors);
  if (featured)
    metrics.push({
      value: String(featured.data.contributors),
      label: `contributors on ${featured.data.title}, which I founded`,
    });
  const llms = site.hero.llmProviders;
  if (llms.length) metrics.push({ value: String(llms.length), label: `LLM providers integrated: ${llmList(llms)}` });
  return metrics;
}

function llmList(items: string[]) {
  return items.join(", ");
}

/** "Dec 2026" from "2026-12-01". */
export function monthYear(iso: string): string {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00Z`);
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
export function outcomesLabel(outcomes: Project["data"]["outcomes"]): string {
  const kinds = new Set(outcomes.map((o) => o.kind));
  if (kinds.size === 1 && kinds.has("modelled")) return "Modelled";
  if (kinds.size === 1 && kinds.has("target")) return "Targets";
  if (kinds.size === 1 && kinds.has("real")) return "Results";
  return "Results and estimates";
}
