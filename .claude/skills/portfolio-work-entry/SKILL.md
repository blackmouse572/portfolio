---
name: portfolio-work-entry
description: Write or update a project (work) entry for Jaden's portfolio: card copy plus case-study content file for the Astro + Keystatic site.
---
# Writing a portfolio work entry

1. Gather facts, and never invent them.
   - Title, plus a 3-part tagline
   - Client or audience (no names if confidential)
   - What was built
   - Role
   - Stack
   - Start year (and end year, or `ongoing`), stored as numbers
   - Results, each with a kind: `real`, `target` or `modelled`
   - Links: repo, PRs, live site, Doop frames

   Ask Jaden for anything that's missing.
2. Card copy:
   - `summary` under 40 words, leading with the outcome.
   - 2–4 separate `tags` (the schema allows at most 4).
   - `cover.layout`: `screen`, `screen-phone`, `screen-stats`, or `agent-chat` (chat scene, as on Ecbot).
3. Case-study body:
   - Sections under `##` headings: Context, Problem, What I built, How it works, Outcome, What I'd do next. The "On this page" list is built from these headings, so keep them short.
   - Figures as `![alt](src "caption")`; the caption makes it a numbered figure. Put images in `public/images/projects/<slug>/` and link them as `/images/projects/<slug>/<file>`.
   - Under 600 words, first person, no hype words.
5. Polish the copy before you commit, without changing any fact, number, name or result kind:
   - English: draft with `copywriting`, then run `copy-editing` (the sweeps for clarity, specificity and proof) and `stop-slop` (no em dashes, filler adverbs or "not X, it's Y" contrasts). Skip the marketing advice that doesn't fit a portfolio: no invented social proof, urgency or guarantees.
   - Vietnamese: write and check the `vi` file with `viet-nhu-nguoi`. Jaden speaks as "mình" (not "tôi") and the reader is "bạn". Scan it with `python3 -I .claude/skills/viet-nhu-nguoi/scripts/scan.py <file>` and compare it against the previous version with `scripts/check_facts.py <old> <new>`.
   - Product names, UI labels (Send, Accept…) and technical terms people use in English (MCP, guardrail, durable queue) stay in English in both languages.
4. Content file: create or edit `src/content/projects/<slug>.md`. The fields are defined in `keystatic.config.ts` (CMS) and `src/content.config.ts` (zod schema); keep the two in sync if you add a field. Use an existing entry such as `ecbot.md` as the model. Never hand-type years, counts or ordinals in copy: they are derived in `src/lib/derive.ts`. If a modelled result needs context, put it in `outcomesNote`.
   - Vietnamese: also write `src/content/vi/projects/<slug>.md` with the same file name, translating the text fields and the body (natural Vietnamese, product names untouched). Years, stack, links, order and images are read from the English file, so only text matters there.
6. Check:
   - Run `bun run build`, `bun run check` and `bun run lint`.
   - Look at the Works section (`/#works`) and the case-study page (`/work/<slug>`) with `bun run dev`.
   - Never show a target or modelled number as a real result.
