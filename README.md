# Agustín Castañol — Portfolio

A playful low-poly portfolio built with Astro: a static, bilingual (EN/ES) site whose hero is a small Three.js island where every project is a building you can click.

Live: <https://www.acastanol.com.ar>

## Quick start

Requires Node.js 24 or newer (see `engines` in `package.json`).

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # type-check + static build into dist/
npm run preview    # serve dist/ locally
```

## Scripts

| Script                            | What it does                                       |
| --------------------------------- | -------------------------------------------------- |
| `npm run dev`                     | Astro dev server with hot reload                   |
| `npm run build`                   | `astro check` then `astro build` (fails on errors) |
| `npm run check`                   | Type-check `.astro` and `.ts` files                |
| `npm run lint` / `lint:fix`       | ESLint (TypeScript strict + Astro rules)           |
| `npm run format` / `format:check` | Prettier                                           |
| `npm test` / `test:watch`         | Vitest unit tests                                  |

A pre-commit hook (husky + lint-staged) runs ESLint and Prettier on staged files.

## Editing content

All copy lives in typed content collections under `src/content/`. A wrong field fails the build, so mistakes never reach production.

| File               | Holds                                                         |
| ------------------ | ------------------------------------------------------------- |
| `profile.json`     | Name, role, bio, stats, socials, CV link                      |
| `projects.json`    | Projects, their case-study text and their island landmark     |
| `experience.json`  | Roles and periods (`YYYY-MM`), optionally linked to a project |
| `skills.json`      | Skills grouped by area, with a level                          |
| `credentials.json` | Awards, certifications and education                          |

Every visible text is an `{ "en": "…", "es": "…" }` pair. Interface strings (buttons, headings, labels) live in `src/i18n/ui.ts`.

**Add a project:** add an entry to `projects.json` with a unique `order`, an image in `src/assets/img/` and a free `landmark` (`vineyard`, `warehouse`, `townhall`, `windmill`, `birdhouse`, `mailbox`, `orchard`; each holds one project, so an eighth project needs a new model in `src/components/island/models.ts`). Its case study appears at `/projects/<id>/` and `/es/projects/<id>/`.

**Replace the CV:** overwrite `public/cv/agustin-castanol-cv.pdf`.

## How it is built

| Area       | Decision                                                                                 |
| ---------- | ---------------------------------------------------------------------------------------- |
| Framework  | Astro static output; no UI framework runtime                                             |
| Routing    | English at `/`, Spanish under `/es/`, with `hreflang` alternates and an i18n sitemap     |
| Navigation | Native cross-document view transitions (CSS `@view-transition`), zero routing JavaScript |
| Theme      | Day/night stored in `localStorage`, applied before first paint; the 3D scene follows it  |
| Contact    | EmailJS, loaded only when the form is submitted                                          |
| SEO        | Canonical URLs, Open Graph image, JSON-LD `Person`, sitemap, robots.txt                  |

### The 3D island

The island lives in `src/components/island/` and is built from primitives in code: there is no 3D model to download.

- **Lazy:** `boot.ts` imports three.js only when the island is near the viewport and the browser is idle. Without WebGL 2, or with Save-Data on, the static SVG poster stays.
- **Cheap to draw:** meshes are merged per colour, trees and rocks are instanced, and shadows are baked once.
- **Paused when unseen:** rendering stops when the island scrolls away or the tab is hidden.
- **Adaptive:** pixel ratio is capped at 1.75, low-end devices start without shadows, and slow devices downgrade at runtime.
- **Accessible:** `prefers-reduced-motion` renders on demand only, and the legend below the canvas links to every project.

## Project structure

```text
src/
  components/   UI components, sections and the island
  content/      JSON content + schemas
  i18n/         Interface strings and locale helpers
  layouts/      Base HTML layout (SEO head, header, footer)
  lib/          Pure helpers (dates, SEO, projects)
  pages/        Routes: /, /projects/[slug], /es/…, 404
  styles/       Design tokens and global styles
public/         Static files (CV, favicon, OG image, robots.txt)
```
