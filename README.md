# AutoScan — Vehicle Intelligence Platform

A rover-driven vehicle intelligence platform. Rovers (and mobile/kiosk/API sources) capture vehicles in the field; AI identifies make, model, year and trim, detects **damage** and **modifications**, estimates dimensions, and scores **rarity** — surfaced through a real-time operations console with a motorsport instrument-cluster aesthetic.

This build is configured as a **fully static export** that deploys to **GitHub Pages** (no server, no database, no API keys). It boots **fully populated** with a deterministic dataset of **500 vehicles, 5,000 scans, ~500 damage findings, ~300 modifications, and ~5,700 capture images** across 12 Florida deployment sites.

---

## Deploy to GitHub Pages

A workflow is included at `.github/workflows/deploy.yml`. To go live:

1. Push this repo to GitHub.
2. **Settings → Pages → Build and deployment → Source: "GitHub Actions".**
3. Push to `main` (or run the workflow manually). It builds the static export and deploys it.

That's all. The site URL appears in the workflow's **deploy** step and under Settings → Pages.

**Base path is automatic.** GitHub project sites are served from `https://<user>.github.io/<repo>/`, so the app must be built with that sub-path baked in. The workflow derives it from the repo name and injects `NEXT_PUBLIC_BASE_PATH=/<repo>` at build time. For a **user/org site** (`<user>.github.io`) or a **custom domain**, it auto-resolves to an empty base path — no change needed.

---

## Quick start (local dev)

```bash
npm install --legacy-peer-deps
npm run dev
```

Open <http://localhost:3000>. Fully populated immediately — no setup.

> `--legacy-peer-deps` is used because the project tracks the latest React 19 / Next 16 line where some peer ranges still lag.

### Preview the production static build locally

```bash
npm run build          # emits ./out (static site)
npx serve out          # or any static file server
```

If you build **with** a base path (e.g. testing the Pages scenario), serve it under that sub-path so asset URLs resolve:

```bash
NEXT_PUBLIC_BASE_PATH=/autoscan npm run build
mkdir -p site/autoscan && cp -r out/. site/autoscan/ && npx serve site
# visit http://localhost:3000/autoscan/
```

---

## What's inside

| Area | Highlights |
| --- | --- |
| **Dashboard** | 8 metrics, 30-day scan-volume trend, category mix, manufacturer / damage / modification rankings, recent-scan feed, rarest finds, fleet value |
| **Vehicles** | URL-driven faceted filtering (make, category, drivetrain, fuel, year range, HP, rarity, damage/mods, sort) + pagination |
| **Vehicle profile** | Hero identity card, full spec sheet, capture gallery with fullscreen + zoom, **interactive 5-view damage blueprint**, modifications, rarity framework, AI confidence trend, complete scan history |
| **Scans** | Searchable, source-filterable telemetry stream |
| **Damage registry** | Findings-by-type + severity charts, filterable table |
| **Modifications** | Distribution chart, filterable registry |
| **Analytics** | Growth, composition, model-year distribution, damage/severity/mod breakdowns, most powerful, rarest |
| **Map** | Tactical site-cluster projection + live rover task feed |
| **Settings** | Detection thresholds, AI inference-layer toggles, rover configuration *(operator+)* |
| **Admin** | User access control, system status, danger zone *(administrator only)* |

### Signature UI — the damage blueprint

The vehicle profile renders detected damage as severity-coded markers on a schematic of the car across **front / rear / left / right / top** views. Markers are animated and clickable; selecting one opens an inspector with the finding's type, severity, AI confidence, panel, and source scan.

---

## Tech stack

- **Next.js 16** (App Router, Turbopack) · `output: "export"` · **React 19** · **TypeScript**
- **Tailwind CSS v4** (CSS-first `@theme` tokens — no `tailwind.config.js`)
- **Framer Motion** · **Recharts** · **lucide-react**
- Pure-SVG, deterministic vehicle "scan plate" placeholders (no external image dependencies)

---

## How the static build is structured

Static hosting has no request-time server, so the app renders two ways:

- **Pre-rendered at build (SSG).** Dashboard, analytics, map, and every **vehicle profile** are server components rendered at build time with the dataset baked into HTML. `vehicles/[id]` uses `generateStaticParams()` to emit a page for **all 500 vehicles**, so deep links and refreshes work on a static host.
- **Rendered in the browser.** The filterable list pages (vehicles, scans, damage, modifications) read query params with `useSearchParams()` and compute results client-side from the same in-memory engine — because a static page can't read the URL's query string at build time. Global search runs client-side too.

```
app/
  (app)/  dashboard/ vehicles/ vehicles/[id]/ scans/ damage/
          modifications/ analytics/ map/ settings/ admin/ 403/
components/             # design system + feature components (AppShell, DamageBlueprint, charts, …)
lib/
  data/  generate.ts    # deterministic dataset generator (single source of truth)
         store.ts       # in-memory query/aggregation engine
         index.ts       # the data API the app imports
  integrations.ts       # AI + rover layer (client-callable stubs; see below)
  session.ts            # client identity (localStorage) + useCurrentUser()
  types.ts constants.ts format.ts users.ts
public/.nojekyll        # so GitHub Pages serves the _next/ asset directory
.github/workflows/deploy.yml
prisma/  schema.prisma  seed.ts   # OPTIONAL server-variant reference (not used by the static build)
lib/server/  db.ts  prisma-source.ts
```

### AI + rover integration layer

Stable contracts live in **`lib/integrations.ts`** as client-callable functions returning realistic mock payloads — `identifyVehicle`, `detectDamage`, `detectModifications`, `measureVehicle`, `runVehicleScan`, `roverStatus`, `roverLocation`, `roverTasks`. Swap each body for a real model/device call when you put a backend behind the app; the response shapes are what the UI consumes. (In a server deployment these become API routes — the shapes are identical.)

### Access control (demo RBAC)

Roles, ascending: **viewer → operator → manager → administrator**. Navigation is filtered by role, and a **client-side route guard** in `AppShell` gates `/settings` (operator+) and `/admin` (administrator), showing a 403 view otherwise. The acting identity is stored in `localStorage`; use the **identity switcher** (top-right) to act as any of the four demo identities.

> This is demonstration RBAC only. On a static host the page HTML is publicly served, so a determined user could fetch a protected route's static HTML directly. **Real authorization requires a backend** (the guard is a UX gate, not a security boundary).

---

## Optional: server-backed variant

The `prisma/` schema + seed and `lib/server/` (Prisma client + a `prisma-source.ts` that mirrors the in-memory query surface) are included as a **reference** for running AutoScan against PostgreSQL/Supabase on a Node host. They are **not used by the static Pages build** (which has no server). Going that route means removing `output: "export"`, restoring API routes/middleware for the integration + auth layers, and awaiting the now-async data calls. The deterministic generator feeds both paths, so the data is identical.

---

## Deviations & engineering decisions

In the spirit of full transparency:

- **Static export is the shipped target.** To run on GitHub Pages the app was converted to `output: "export"`: API routes and middleware were removed, the integration layer moved to client functions (`lib/integrations.ts`), auth moved to client `localStorage` (`lib/session.ts`), and the four filterable list pages now render client-side (static pages can't read query params at build).
- **RBAC is client-side** (demo only) — see the boxed note above.
- **500 vehicle pages are pre-rendered.** Static hosts can't render dynamic routes on demand, so `generateStaticParams()` emits every vehicle page (this also makes the build's `out/` large — fine for Pages, which builds fresh and deploys the artifact; the repo ships source only).
- **System font stacks** instead of `next/font/google`, so the build needs no network access to Google Fonts.
- **Stylized "scan plate" vehicle imagery** — deterministic SVG plates (silhouette + HUD framing + data labels), an honest placeholder rather than fabricated photography. Real assets drop in via each image's `url` field.
- **Tactical SVG map** rather than a live basemap, to keep the build dependency-free; wire `getSiteClusters()` into Mapbox / Leaflet for production.

---

*Static, self-contained, and deployable to GitHub Pages with a single push once Pages is set to the GitHub Actions source.*
