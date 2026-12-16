# Jaden Nguyen · Portfolio

Personal site built from the Doop design ["Minimal Portfolio — Skeuo × HeroUI"](https://doop.design/c/rm6H_iqNvi).

- **Astro 7**, static output. React islands only where something is interactive (the booking card).
- **Keystatic** as a git-based CMS: content lives in this repo as Markdown and JSON.
- HeroUI v3 colours (light and dark), SF / Geist Serif / Fira Code, Gravity UI icons.

## Run it

```bash
bun install
bun run dev        # http://localhost:4321, CMS at http://127.0.0.1:4321/keystatic
bun run build      # static site in dist/
bun run check      # type and content checks
bun run lint       # oxlint (config in .oxlintrc.json); bun run lint:fix to auto-fix
```

## Editing content

Open `/keystatic` while `bun run dev` is running. Saving writes straight to the files below; commit them like code.

| What | File | Notes |
| --- | --- | --- |
| Projects | `src/content/projects/*.md` | One file per project. Frontmatter holds the card, facts and cover; the Markdown body is the case study. |
| Experience | `src/content/experience.json` | Jobs, awards and community roles. |
| Everything else | `src/content/site.json` | Profile, landing copy, How it works, booking settings, links. |

### Things that are worked out for you

Never type these by hand; they come from `src/lib/derive.ts`:

- Project years (`2025 — now`, `2026`) from `start`, `end` and `ongoing`.
- Experience years (`2024 —`, `2021–24`), the `Team of N` column and the header line (`2020 — now · US · worldwide · Japan`).
- Landing stats: years shipping (since the first job), the largest team, the featured project's contributors, and the number of LLM providers.
- The `Works 05` count in the nav, `Case study · 02 / 05` and the next project.
- The case study's **On this page** list, built from the body's `##` headings.
- The "Now" date, the © year and the `GMT+7` label (from the profile's time zone).

### Case study bodies

- Each `## Heading` becomes an entry in **On this page**.
- Screenshots are written as `![alt text](/images/projects/file.png "Caption")`. Each one renders as a numbered figure (the cover is Fig. 1, so body figures start at Fig. 2).
- Results carry a kind: `real`, `target` or `modelled`. The case study labels them from the kind, so estimates never read as shipped results.

### Covers

A project's cover is built from its `cover` fields: a background (`mesh`, `dither`, `ascii`, `grid`), a layout (`screen`, `screen-phone`, `screen-stats`, or `agent-chat` for Ecbot's chat scene), a desktop screenshot (16:10, at least 1600×1000), an optional phone screenshot (390 wide), and crop focus and zoom. Window titles use the mono font, which has no Vietnamese tone marks (Đ, ơ, ư are fine; ễ, ấ, ạ are not).

## To do before launch

- **Images still load from the Doop canvas** (`https://doop.design/a/…`). Download them into `public/images/projects/` and change the paths. The CMS shows remote images as plain text in the editor; local paths show as images.
- **Links are empty** in `site.json`: `email`, `linkedin`, `cv` and `calLink`. Each button stays hidden (or the booking card's Confirm stays disabled) until its link is set.
- **Booking**: the card shows bookable weekdays and the time slots from `site.json`. Confirm opens your Cal.com page for the chosen day (`calLink`, e.g. `jaden/intro`), or an email draft when only `email` is set. It does not read live availability from Cal.

## Structure

```
src/
  components/    Astro ports of the Doop components (NestedCard, Stage, Button, …) and BookingWidget.tsx
  content/       Content files edited in Keystatic
  layouts/       Base page shell, fonts and theme bootstrapping
  lib/           Content validation (content.ts), derived values (derive.ts), the ASCII field, the figure plugin
  pages/         / (all four sections) and /work/[slug]/ (case studies)
  scripts/       Theme toggle, ASCII spotlight, copy email, On this page highlight
  styles/        tokens.css (Doop tokens), components.css, stage.css, base.css, responsive.css
```

## Deploying

`bun run build` produces a static site, so any static host works (Vercel, Netlify, Cloudflare Pages, GitHub Pages). Set `site` in `astro.config.mjs` to the final domain. Keystatic only runs in development; to edit from a hosted `/keystatic`, switch its storage to `github` mode and add a server adapter.
