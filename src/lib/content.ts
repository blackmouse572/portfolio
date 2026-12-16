// Site text and experience are Keystatic singletons stored as JSON. They are validated here.
import { z } from "astro/zod";
import siteJson from "../content/site.json";
import experienceJson from "../content/experience.json";

const text = z.string().nullish().transform((v) => (v && v.trim() ? v.trim() : ""));

const siteSchema = z.object({
  profile: z.object({
    name: z.string(),
    nativeName: text,
    initials: z.string(),
    role: z.string(),
    location: text,
    timezone: z.string().default("Asia/Ho_Chi_Minh"),
    github: text,
    email: text,
    linkedin: text,
    cv: text,
    calLink: text,
    available: z.boolean().default(true),
    availableLabel: text,
    workModes: text,
  }),
  seo: z.object({
    url: z.url(),
    title: z.string(),
    description: z.string(),
    keywords: z.array(z.string()).default([]),
  }),
  hero: z.object({
    badge: text,
    headline: z.string(),
    headlineMuted: text,
    intro: z.string(),
    nowText: text,
    nowDate: text,
    llmProviders: z.array(z.string()).default([]),
  }),
  process: z.object({
    title: z.string(),
    description: z.string(),
    steps: z.array(z.object({ title: z.string(), when: z.string(), body: z.string(), output: z.string() })).length(4),
    waysEyebrow: text,
    waysTitle: text,
    waysBody: text,
    included: z.array(z.string()).default([]),
  }),
  works: z.object({ title: z.string(), description: z.string() }),
  booking: z.object({
    title: z.string(),
    description: z.string(),
    callTitle: z.string(),
    callBody: z.string(),
    meeting: z.string(),
    durations: z.array(z.number().int().positive()).min(1),
    defaultDuration: z.number().int().positive(),
    times: z.array(z.string().regex(/^\d{2}:\d{2}$/)).min(1),
    workdays: z.array(z.string()).default(["1", "2", "3", "4", "5"]),
    closingTitle: z.string(),
    closingMuted: text,
  }),
  caseStudy: z.object({ ctaTitle: z.string(), ctaBody: z.string() }),
  cv: z
    .object({
      summary: text,
      skills: z.array(z.object({ label: z.string(), items: z.array(z.string()).default([]) })).default([]),
      education: z
        .array(z.object({ school: z.string(), degree: text, start: text, end: text }))
        .default([]),
    })
    .default({ summary: "", skills: [], education: [] }),
});

const entrySchema = z.object({
  title: z.string(),
  kind: z.enum(["job", "award", "community"]),
  role: text,
  region: text,
  start: z.string().regex(/^\d{4}(-\d{2})?$/, "Use YYYY or YYYY-MM"),
  end: z
    .string()
    .nullish()
    .transform((v) => (v && v.trim() ? v.trim() : ""))
    .refine((v) => v === "" || /^\d{4}(-\d{2})?$/.test(v), "Use YYYY or YYYY-MM"),
  stack: z.array(z.string()).default([]),
  detail: text,
  teamSize: z.number().int().positive().nullish().transform((v) => v ?? undefined),
  url: text,
});

export const site = siteSchema.parse(siteJson);
export const experience = z.object({ entries: z.array(entrySchema) }).parse(experienceJson).entries;

export type Site = z.infer<typeof siteSchema>;
export type ExperienceEntry = z.infer<typeof entrySchema>;

/** Download CV: the file set in Keystatic, else the PDF generated at build time. */
export const cvHref = site.profile.cv || "/cv.pdf";
