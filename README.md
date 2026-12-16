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
| Vietnamese | `src/content/vi/` | `site.json`, `experience.json` and `projects/*.md`, shown at `/vi/`. Keystatic: the **Tiếng Việt** group. |

### Vietnamese version

The site has an English version at `/` and a Vietnamese one at `/vi/`, with an EN/VI switch in the nav. Both render the same page templates; the language comes from the URL (`src/i18n`).

- **Content** is translated in `src/content/vi/`. Only text is read from there: links, booking slots, years, stack, order, images and the cover layout always come from the English files, so the two versions can't drift apart.
- **A Vietnamese project** must have the same file name as its English one (`vi/projects/ecbot.md` ↔ `projects/ecbot.md`). A project without a translation shows in English on `/vi/`.
- **Interface text** (buttons, labels, captions, the booking card) is in `src/i18n/ui.ts`.
- **SEO**: every page has `hreflang` links to both versions (x-default is English), `og:locale` follows the page, the sitemap lists both, and JSON-LD carries `inLanguage`. The Vietnamese CV is generated at `/vi/cv.pdf`.
- Fira Code has no Vietnamese glyphs, so `/vi/` sets mono text in Geist Mono (`src/styles/i18n.css`).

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
- **Links are empty** in `site.json`: `email`, `linkedin` and `calLink`. Each button stays hidden (or the booking card's Confirm stays disabled) until its link is set.
- **CV**: `/cv.pdf` is generated at build time (`src/lib/cv-pdf.tsx`, @react-pdf/renderer) from the profile, projects, experience and the `cv` block in `site.json` (summary, skill groups, education). Set `profile.cv` to a file in `public/` only to use your own PDF instead.
- **Booking**: the card shows bookable weekdays and the time slots from `site.json`. Confirm opens your Cal.com event (`calLink`, e.g. `jaden/intro` or the full URL) in a Cal pop-up on the chosen day and duration, styled with the site's colors. The chosen time is passed as `slot`, so Cal opens straight on its booking form; keep your Cal working hours in line with `booking.times` so those slots are really free. Without a Cal link it opens an email draft when `email` is set. For the duration buttons to carry over, turn on multiple durations (15/30/45) on the Cal event.

## Search and AI discoverability

The production domain is **one value**: `seo.url` in `src/content/site.json` (Keystatic: Site text → Search and AI). A `SITE_URL` env var overrides it for previews. Everything below is built from the content at build time:

| Output | What it's for |
| --- | --- |
| `<head>` per page | Title, description, canonical, Open Graph, Twitter card, keywords, `rel="me"` profile links |
| JSON-LD | `Person` (with `alternateName` Nguyễn Tuấn Ngọc, skills, award, community), `WebSite`, `ProfilePage` and an `ItemList` of work on `/`; `WebPage` + `BreadcrumbList` + `SoftwareSourceCode` (projects with a repo) or `CreativeWork` on each case study |
| `/og/home.png`, `/og/work/<slug>.png` | 1200×630 social cards, drawn with Satori + sharp from the same text |
| `/sitemap.xml` | Every page, `lastmod` from the last git commit of its content file, plus the OG image |
| `/robots.txt` | Allows everyone, and names the AI search and assistant crawlers (OpenAI, Anthropic, Perplexity, Google-Extended, Apple, …) explicitly |
| `/llms.txt`, `/llms-full.txt` | [llms.txt](https://llmstxt.org) map of the site, and the full text of every case study, for AI assistants |
| `/work/<slug>.md` | Each case study as plain Markdown |
| `public/_headers` | Long cache for hashed assets, correct types for the text files |

Keywords (English and Vietnamese) live in `seo.keywords`. Case study keywords come from the project's tags and stack.

**Cloudflare:** new zones can have *Block AI bots* or a *managed robots.txt* switched on, which overrides `robots.txt` for AI crawlers. To be cited by ChatGPT, Claude and Perplexity, leave AI crawlers allowed under Security → Bots / AI Crawl Control for the domain. After launch, add the domain to Google Search Console and Bing Webmaster Tools (Bing feeds ChatGPT search and Copilot) and submit `/sitemap.xml`.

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

`bun run build` produces a static site, so any static host works (Vercel, Netlify, Cloudflare Pages, GitHub Pages). Set `seo.url` in `site.json` to the final domain (see above). Keystatic only runs in development; to edit from a hosted `/keystatic`, switch its storage to `github` mode and add a server adapter.

## Agentation (dev and previews only)

[Agentation](https://www.agentation.com) adds a feedback toolbar (bottom right) for annotating the UI and copying notes for a coding agent. It is on in `bun run dev` and on Cloudflare preview builds (any branch other than `main`, read from `WORKERS_CI_BRANCH`), and off in production: the build replaces `__AGENTATION__` with `false`, so the package never reaches the production bundle. Override with `PUBLIC_AGENTATION=true` or `false`, and set `PRODUCTION_BRANCH` if production moves off `main`.
