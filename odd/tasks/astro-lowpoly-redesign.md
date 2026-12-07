# Astro low-poly redesign

Objective: migrate the React/Vite portfolio to Astro with a new "Playful low-poly" style, a performant Three.js island and new features.
Branch: `feat/astro-lowpoly-redesign` (from `develop` @ b448c85) · Delivery: `ask-on-risk` · Runner: Vitest + `astro check` + `astro build`.

## Specs

- **S1** — Migrate to Astro: "tambien podriasmo migrarlo a astro al proyecto". The React/Vite app is replaced by an Astro static site; React, react-icons and Vite-only config are removed. Acceptance: `npm run build` produces a static site; `npm run check` and `npm test` pass.
- **S2** — Remove deprecated tooling: "te podes dar cuenta que tiene muchisimas cosas deprecadas". ESLint 8 → ESLint flat config on current major with `eslint-plugin-astro`; dead `src/dataFromProjects.ts` removed; Google Fonts blocking `@import` replaced by self-hosted fonts; no `any`. Acceptance: `npm run lint` passes.
- **S3** — New style: "necesito dejarlo como nuevo con una nuevo estilo". Chosen direction (AskUserQuestion answer): "Playful low-poly" — "warm palette · pixel font · GLTF scene", "Colores cálidos, un guiño al estilo Stardew de tu Fruit Map". Acceptance: new design tokens, warm palette, pixel display font + readable body font, WCAG AA text contrast, visible focus, responsive 375→1440px.
- **S4** — Three.js showcase: "me gustaria mostrar algo con three js, pero que sea super performante". Chosen concept: "un pequeño diorama isométrico low-poly donde cada proyecto es un objeto". Acceptance: island built procedurally (no GLTF download), Three.js loaded lazily in a client island only, DPR capped, render loop paused when off-screen or tab hidden, `prefers-reduced-motion` respected, LCP never depends on the canvas, each project object is clickable and has an accessible HTML alternative.
- **S5** — New features: "y tenga nuevas features en el repositorio". Proposed in chat and not objected to: content collections, a case-study page per project, Astro view transitions, ES/EN i18n, generated sitemap/OG/SEO. Assumption: day/night theme toggle synced with the 3D scene is included as part of S3/S4.
- **S6** — CV content: "si necesitas cosas de mi cv estan en la carpeta @../../Downloads/Basic_LinkedInDataExport_08-25-2026.zip/corregido linkedin.zip/". Only public profile data is used (positions, education, certifications, honors, skills, headline, summary). No messages, connections, phone numbers or identity data.

## Tasks

| ID | Specs | Route | Status | Commit |
| --- | --- | --- | --- | --- |
| T1 | S1, S2, S6 | inline | done | a134ca9, 1e658b4 (verifier fixes) |
| T2 | S3, S5, S6 | inline | done | 927d3ba |
| T3 | S4 | inline | done | 0ba6ade (verifier running) |
| T4 | S5 | inline | done | 65a2770 |
| T5 | S5 | inline | done | 8225b39 |
| T6 | S1, S5 | inline | done | 9a43fc9 (island cloud fix), (this commit) |

- T1 — Astro scaffold, content collections (profile, projects, experience, skills, certifications), tooling (ESLint flat, Prettier astro, Vitest), remove React/Vite. Risk: item 5 (dependencies/build tooling replaced) → independent verifier.
- T2 — Design tokens, layout, sections (hero shell, about, projects, experience, skills, certifications, contact incl. EmailJS form, footer), day/night theme, locale-aware components + UI dictionary (moved from T5), island static poster + legend.
- T3 — Three.js procedural island with project objects, performance guards, accessible fallback.
- T4 — Project case-study pages `/projects/[slug]` + view transitions (replaces the Fruit Map modal hack).
- T5 — ES/EN i18n routing and UI dictionary.
- T6 — SEO (sitemap integration, OG, JSON-LD), contact form, README.

Route evidence: all inline — one designer-owned visual system; no Writer trigger reason (units are sequential, not parallel-independent).
Forecast: ~2500 authored changed lines (exceeds the ~400 budget; delivery strategy applies only when publishing).

## Log

- **L1** (2026-12-07, user): "Este es un proyecto viejo con el que empece a hacer paginas web, te podes dar cuenta que tiene muchisimas cosas deprecadas, necesito dejarlo como nuevo con una nuevo estilo, me gustaria mostrar algo con three js, pero que sea super performante y tenga nuevas features en el repositorio, me podrias ayudar a esto? tambien podriasmo migrarlo a astro al proyecto"
- **L2** (2026-12-07, user choice): Visual direction "Playful low-poly".
- **L3** (2026-12-07, user): "si necesitas cosas de mi cv estan en la carpeta @../../Downloads/Basic_LinkedInDataExport_08-25-2026.zip/corregido linkedin.zip/"
- **L4** (2026-12-07): Versions verified on npm — astro 7.4.14, three 0.187.0, eslint 10.16.0, vitest 5.1.2. Site URL conflict: old SEO used `https://agustincastañol.com`; LinkedIn lists `www.acastanol.com.ar` and Fruit Map lives on `frutiar.acastanol.com.ar` → using `https://www.acastanol.com.ar` (single constant in `astro.config.mjs`). GLTF concern resolved by building the island procedurally.
- **L5** (2026-12-07): T1 committed (a134ca9). Native assess: medium / `under_budget` (pending, not auto-reviewed). Independent verifier (Risk item 5): S1 PASS, S2 PASS, S6 PARTIAL. Blockers fixed in 1e658b4: robots.txt pointed at old domain/sitemap; unsourced skills (Astro, Automated testing, Web performance, CI/CD raised to experienced) removed/restored to original levels. Hardened schema from verifier probes: `reference('projects')`, ordered periods; regression tests `src/content/schemas.test.ts`, `src/seo.test.ts`. Statements the verifier could not trace come from LinkedIn Positions descriptions read by the parent. Non-blocking: shipped CV PDF is the old one (4+ years, old dates) — user should replace `public/cv/agustin-castanol-cv.pdf`. Phone number kept: it comes from the old site, not from the export.
- **L6** (2026-12-07): T2 — native cross-document view transitions (`@view-transition`) chosen over `<ClientRouter />`: zero JS, scripts run on plain page loads. Visual check with headless Chrome at 1440 (day/night) and 500px mobile (Chrome headless min width is 500px). Contrast checked: night water darkened to #2d6a88 for 4.5:1.
- **L7** (2026-12-07): T2 committed 927d3ba; native assess on b448c85..HEAD: medium / `under_budget` (pending). T3 — procedural island, no GLTF: 7 landmarks built from primitives and merged per colour (3–5 draw calls each), instanced pines/stones/rocks, Lambert flat shading, shadow map baked once (light fixed, camera orbits; floating bob is a camera bob). Lazy boot: three.js fetched only when the island is near the viewport and the main thread is idle; skipped without WebGL 2 or with Save-Data. Loop paused off-screen/hidden; reduced motion renders on demand only. Adaptive quality: DPR cap 1.75, low-end start at 1x without shadows, runtime downgrade when median frame > 22ms. Initial JS ≈ 5 KB gzip; lazy scene chunk 138 KB gzip. RED→GREEN: `quality.test.ts`, `layout.test.ts` (11 tests). Visual check via headless Chrome + SwiftShader, day and night. Hover/click/drag not exercised headlessly.
- **L8** (2026-12-07): T3 committed 0ba6ade; native assess: medium / `under_budget` (pending). Risk: item 6 (scene interaction has no automated test) → independent browser verifier launched in background. T4 — `/projects/[slug]/` case studies (structured challenge / what I did / outcomes, sticky meta, next-project link), card image morphs into the hero via `view-transition-name`; per-landmark accent shared with the island legend. RED→GREEN `src/lib/sequence.test.ts`.
- **L9** (2026-12-07): T5 — `/es/` mirrors of home and case studies, Astro i18n config (no prefix for EN), hreflang alternates + x-default, sitemap i18n links, bilingual 404. RED→GREEN `src/i18n/routes.test.ts` (every EN page has an ES mirror).
- **L10** (2026-12-07): T6 — `public/og-image.png` (1200×630, composed from a real high-DPI render of the island with the site fonts), JSON-LD `Person` on both home pages (no email/phone exposed; `<` escaped), low-poly sprout favicon replacing the old purple "AC" one, unused `og-image.svg` removed, README (quick start, scripts, content editing, architecture, island performance). RED→GREEN `src/lib/seo.test.ts`. Contact form was already delivered in T2. CI workflow deliberately left out: not in S1–S6 and it is a delivery item (Risk 5) — offered to the user as a follow-up.
