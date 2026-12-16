import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Mirrors the `projects` collection in keystatic.config.ts.
const pattern = z.enum(["mesh", "dither", "ascii", "grid"]);
const state = z.enum(["done", "active", "queued"]);
const opt = <T extends z.ZodTypeAny>(t: T) => t.nullish().transform((v) => v ?? undefined);
const optText = z
  .string()
  .nullish()
  .transform((v) => (v && v.trim() ? v : undefined));

const projectSchema = z.object({
    title: z.string(),
    order: z.number().default(10),
    featured: z.boolean().default(false),
    summary: z.string(),
    tags: z.array(z.string()).max(4).default([]),
    start: z.number().int(),
    end: opt(z.number().int()),
    ongoing: z.boolean().default(false),
    role: optText,
    client: optText,
    stack: z.array(z.string()).default([]),
    repo: optText,
    live: optText,
    contributors: opt(z.number().int()),
    outcomes: z
      .array(z.object({ value: z.string(), label: z.string(), kind: z.enum(["real", "target", "modelled"]) }))
      .default([]),
    outcomesNote: optText,
    cover: z.object({
      pattern: pattern.default("mesh"),
      layout: z.enum(["screen", "screen-phone", "screen-stats", "agent-chat"]).default("screen"),
      windowTitle: optText,
      windowMeta: optText,
      screen: optText,
      screenAlt: optText,
      focus: z.enum(["left", "center", "right"]).default("center"),
      zoom: z.enum(["100", "120", "130"]).default("100"),
      phone: optText,
      phoneAlt: optText,
      phoneSide: z.enum(["left", "right"]).default("left"),
      chat: opt(
        z.object({
          channel: optText,
          badge: optText,
          customer: optText,
          reply: optText,
          footLeft: optText,
          footRight: optText,
          toolCalls: z
            .array(z.object({ icon: z.string(), text: z.string(), meta: optText, state: state.default("done") }))
            .default([]),
        }),
      ),
    }),
  });

const projects = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/projects" }),
  schema: projectSchema,
});

// Vietnamese case studies, one file per English project with the same file name.
// A project without one falls back to English on the /vi/ pages.
const projectsVi = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/vi/projects" }),
  schema: projectSchema,
});

export const collections = { projects, projectsVi };
