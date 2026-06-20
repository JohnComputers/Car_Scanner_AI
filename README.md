# AutoScan — Vehicle Intelligence Platform

A rover-driven vehicle intelligence platform. Rovers (and mobile/kiosk/API sources) capture vehicles in the field; AI identifies the make, model, year and trim, detects **damage** and **modifications**, estimates dimensions, and scores **rarity** — all surfaced through a real-time operations console with a motorsport-grade instrument-cluster aesthetic.

The app boots **fully populated** with a deterministic dataset of **500 vehicles, 5,000 scans, ~500 damage findings, ~300 modifications, and ~5,700 capture images** across 12 Florida deployment sites — no setup, no external services, no API keys.

---

## Quick start (zero-config demo)

```bash
npm install --legacy-peer-deps
npm run dev
```

Open <http://localhost:3000>. That's it — the dashboard is immediately populated. No database, no `.env` edits, no seeding required for the demo.

> `--legacy-peer-deps` is used because the project tracks the latest React 19 / Next 16 line where some peer ranges still lag.

### Production build

```bash
npm run build
npm start
```

---

## What's inside

| Area | Highlights |
| --- | --- |
| **Dashboard** | 8 live metrics, 30-day scan-volume trend, category mix, manufacturer / damage / modification rankings, recent-scan feed, rarest finds, fleet value |
| **Vehicles** | URL-driven faceted filtering (make, category, drivetrain, fuel, year range, HP, rarity, damage/mods, sort) + pagination |
| **Vehicle profile** | Hero identity card, full spec sheet, capture gallery with fullscreen + zoom, **interactive 5-view damage blueprint**, modifications, rarity framework breakdown, AI confidence trend, complete scan history |
| **Scans** | Searchable, source-filterable telemetry stream |
| **Damage registry** | Findings-by-type + severity charts, filterable table |
| **Modifications** | Distribution chart, filterable registry |
| **Analytics** | Full aggregate suite — growth, composition, model-year distribution, damage/severity/mod breakdowns, most powerful, rarest |
| **Map** | Tactical site-cluster projection + live rover task feed |
| **Settings** | Detection thresholds, AI inference-layer toggles, rover configuration *(operator+)* |
| **Admin** | User access control, system status, danger zone *(administrator only)* |

### Signature UI — the damage blueprint

The vehicle profile renders detected damage as markers on a schematic of the car across **front / rear / left / right / top** views. Markers are severity-coded, animated, and clickable; selecting one opens an inspector with the finding's type, severity, AI confidence, panel, and source scan.

---

## Tech stack

- **Next.js 16** (App Router, Turbopack) · **React 19** · **TypeScript**
- **Tailwind CSS v4** (CSS-first `@theme` design tokens — no `tailwind.config.js`)
- **Framer Motion** (entrance choreography) · **Recharts** (data viz) · **lucide-react** (icons)
- **Prisma** (production schema + seed) · **PostgreSQL / Supabase** (production data + storage)
- Pure-SVG, deterministic vehicle "scan plate" placeholders (no external image dependencies)

---

## Architecture

```
app/
  (app)/                 # authenticated shell (sidebar + topbar) wraps every page
    dashboard/ vehicles/ vehicles/[id]/ scans/ damage/
    modifications/ analytics/ map/ settings/ admin/ 403/
  api/
    vehicle-identification/  damage-detection/  modification-detection/
    vehicle-measurement/  vehicle-scan/         # AI inference layer (mock)
    rover/ upload-scan|status|location|images|tasks   # rover integration (sim)
    search/  auth/act-as/
components/              # design-system + feature components
lib/
  data/
    generate.ts          # deterministic dataset generator (single source of truth)
    store.ts             # in-memory query/aggregation engine (demo default)
    index.ts             # <- the data API the app imports (swap point)
  server/
    db.ts                # Prisma client singleton            (production)
    prisma-source.ts     # Prisma implementation of the store surface (production)
  types.ts  constants.ts  format.ts  users.ts  auth.ts
middleware.ts            # role-based route protection
prisma/
  schema.prisma          # full relational model
  seed.ts                # loads the SAME dataset into a real DB
```

### The data layer is swappable by design

Every page imports data exclusively from **`lib/data/index.ts`**. By default that re-exports the in-memory `store.ts`, which is generated deterministically at process start — so the app is fully functional, fast, and reproducible with zero infrastructure. The Prisma implementation (`lib/server/prisma-source.ts`) mirrors the exact same function surface for production.

---

## Switching to PostgreSQL / Supabase

The demo runs in-memory; here's the full path to a real database.

1. **Point the schema at Postgres.** In `prisma/schema.prisma` change:
   ```prisma
   datasource db {
     provider = "postgresql"   // was "sqlite"
     url      = env("DATABASE_URL")
   }
   ```
2. **Set the connection string** in `.env`:
   ```
   DATABASE_URL="postgresql://user:pass@host:5432/autoscan"
   ```
3. **Generate, migrate, and seed** (loads the identical 500-vehicle dataset):
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed          # or: npm run db:reset
   ```
4. **Activate the Prisma source** — in `lib/data/index.ts`:
   ```ts
   export * from "../server/prisma-source";   // instead of "./store"
   ```
5. **Await the data calls.** Database access is asynchronous, so the data functions become `Promise`-returning. Update the call sites to `await` in the server components under `app/(app)/*` (they are the only call sites). The function names and return shapes are otherwise identical.
6. **Images -> Supabase Storage.** The image model already carries a `url` field; populate it with Supabase public URLs and the `VehicleImagePlate` component renders the real asset automatically (falling back to the generated plate when `url` is null).

> The SQLite default keeps local onboarding to a single command. Because no SQLite-only features are used, the Postgres switch is the provider line above plus the connection string.

---

## AI integration layer

Five POST endpoints expose a stable contract and currently return realistic **mock** payloads. Swap the body of each for a call to your vision model — the response shape is what the rest of the platform consumes.

| Endpoint | Purpose |
| --- | --- |
| `POST /api/vehicle-identification` | make / model / year / trim + ranked candidates |
| `POST /api/damage-detection` | localized damage with normalized bounding boxes + severity |
| `POST /api/modification-detection` | detected aftermarket modifications |
| `POST /api/vehicle-measurement` | photogrammetric dimension estimates |
| `POST /api/vehicle-scan` | orchestrator running all four over a capture set |

## Rover integration layer

| Endpoint | Purpose |
| --- | --- |
| `POST /api/rover/upload-scan` | rover submits a completed capture for processing |
| `GET /api/rover/status` | fleet status (state, battery, GNSS, firmware) |
| `GET / POST /api/rover/location` | last-known position / push an update |
| `POST /api/rover/images` | register a captured image batch (-> Supabase Storage) |
| `GET /api/rover/tasks` | the rover task queue |

---

## Access control (demo RBAC)

Roles, ascending: **viewer -> operator -> manager -> administrator**. Navigation is filtered by role, and `middleware.ts` protects `/settings` (operator+) and `/admin` (administrator) — under-privileged access is redirected to a `403` page.

The app opens as an administrator so everything is visible. Use the **identity switcher** (top-right) to act as any of the four demo identities and watch the navigation and route guards respond. In production this layer is replaced by NextAuth — `getCurrentUser()` in `lib/auth.ts` is the single seam.

---

## Deviations & engineering decisions

In the spirit of full transparency:

- **In-memory data source is the shipped default.** The brief asked for an app that "feels fully populated on first launch" with mock data initially. Rather than ship a Prisma app that can't render until a database is provisioned, the running app uses a deterministic, fully-typed in-memory engine, and the **complete Prisma schema + seed + Prisma data source are included** as the production path (above). Both are driven by the *same* generator, so they produce identical data.
- **Data layer is synchronous** (in-memory). Moving to Prisma makes it asynchronous; the required change is awaiting the centralized data calls in `app/(app)/*` (documented above).
- **SQLite in the schema by default**, with a one-line Postgres swap. String fields are used where the brief implies enums (and relations instead of scalar arrays) for clean cross-provider behavior; promoting them to native Prisma `enum`s on Postgres is noted inline in the schema.
- **System font stacks** instead of `next/font/google`, so the build needs no network access to Google Fonts. Swapping in a web font is a one-file change in `app/layout.tsx`.
- **Stylized "scan plate" vehicle imagery.** Captures are rendered as deterministic SVG plates (silhouette + HUD framing + data labels) — an honest placeholder, not fabricated photography. Real assets drop in via the image `url` field.
- **Tactical SVG map** rather than a live basemap, to keep the demo dependency-free; production deployments wire `getSiteClusters()` into Mapbox / Leaflet.
- **`middleware.ts`** triggers a Next 16 "use proxy instead" deprecation notice. It is retained because it is correct and functional today; it can be migrated to the new `proxy` convention when finalized.

---

*Built as a single, self-contained Next.js project. The demo requires nothing but `npm install` and `npm run dev`.*
