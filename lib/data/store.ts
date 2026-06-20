// In-memory data store backed by the deterministic generator.
// This is the application's default data source — it boots fully populated with
// zero external services. The Prisma-backed source (lib/server/prisma-source.ts)
// implements the same surface for production; see README "Switching to Postgres".

import { SEVERITY_WEIGHT } from "../constants";
import type {
  Damage,
  DashboardStats,
  Modification,
  NameCount,
  Paged,
  RoverTask,
  Scan,
  TimePoint,
  Vehicle,
  VehicleFilters,
  VehicleImage,
  VehicleSummary,
} from "../types";
import { generateDataset, type Dataset } from "./generate";

interface Derived {
  data: Dataset;
  byId: Map<string, Vehicle>;
  imagesByVehicle: Map<string, VehicleImage[]>;
  scansByVehicle: Map<string, Scan[]>;
  damagesByVehicle: Map<string, Damage[]>;
  modsByVehicle: Map<string, Modification[]>;
  scanById: Map<string, Scan>;
  summaries: VehicleSummary[];
  summaryById: Map<string, VehicleSummary>;
}

let _cache: Derived | null = null;

function build(): Derived {
  const data = generateDataset();
  const byId = new Map(data.vehicles.map((v) => [v.id, v]));
  const scanById = new Map(data.scans.map((s) => [s.id, s]));

  const group = <T extends { vehicleId: string }>(items: T[]) => {
    const m = new Map<string, T[]>();
    for (const it of items) {
      const arr = m.get(it.vehicleId);
      if (arr) arr.push(it);
      else m.set(it.vehicleId, [it]);
    }
    return m;
  };

  const imagesByVehicle = group(data.images);
  const scansByVehicle = group(data.scans);
  const damagesByVehicle = group(data.damages);
  const modsByVehicle = group(data.modifications);

  const summaries: VehicleSummary[] = data.vehicles.map((v) => {
    const scans = scansByVehicle.get(v.id) ?? [];
    const imgs = imagesByVehicle.get(v.id) ?? [];
    const lastScan = scans.reduce<Scan | null>(
      (a, b) => (!a || b.scanTimestamp > a.scanTimestamp ? b : a),
      null
    );
    return {
      ...v,
      scanCount: scans.length,
      damageCount: (damagesByVehicle.get(v.id) ?? []).length,
      modCount: (modsByVehicle.get(v.id) ?? []).length,
      primaryImage: imgs.find((i) => i.isPrimary) ?? imgs[0] ?? null,
      lastScanAt: lastScan?.scanTimestamp ?? null,
      lastLocation: lastScan?.location ?? null,
    };
  });

  const summaryById = new Map(summaries.map((s) => [s.id, s]));

  return {
    data,
    byId,
    imagesByVehicle,
    scansByVehicle,
    damagesByVehicle,
    modsByVehicle,
    scanById,
    summaries,
    summaryById,
  };
}

function db(): Derived {
  if (!_cache) _cache = build();
  return _cache;
}

const DAY = 86_400_000;
const now = () => Date.now();

// --- dashboard --------------------------------------------------------------
export function getStats(): DashboardStats {
  const { data, summaries } = db();
  const makes = new Set(data.vehicles.map((v) => v.make));
  const models = new Set(data.vehicles.map((v) => `${v.make} ${v.model}`));
  const damaged = summaries.filter((s) => s.damageCount > 0).length;
  const modified = summaries.filter((s) => s.modCount > 0).length;
  const t0 = now();
  const today = data.scans.filter((s) => t0 - +new Date(s.scanTimestamp) < DAY).length;
  const week = data.scans.filter((s) => t0 - +new Date(s.scanTimestamp) < 7 * DAY).length;
  const avgConf =
    data.scans.reduce((a, s) => a + s.confidenceScore, 0) / (data.scans.length || 1);
  const fleetValue = data.vehicles.reduce((a, v) => a + (v.msrp ?? 0), 0);
  return {
    totalVehicles: data.vehicles.length,
    totalScans: data.scans.length,
    uniqueMakes: makes.size,
    uniqueModels: models.size,
    damagedVehicles: damaged,
    modifiedVehicles: modified,
    scannedToday: today,
    scannedThisWeek: week,
    avgConfidence: avgConf,
    fleetValue,
  };
}

// --- vehicle list -----------------------------------------------------------
export function getVehicles(f: VehicleFilters = {}): Paged<VehicleSummary> {
  const { summaries } = db();
  const q = f.q?.trim().toLowerCase();
  let items = summaries.filter((v) => {
    if (q) {
      const hay = `${v.make} ${v.model} ${v.trim ?? ""} ${v.vin ?? ""} ${v.id} ${v.vehicleCategory ?? ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (f.make && v.make !== f.make) return false;
    if (f.model && v.model !== f.model) return false;
    if (f.category && v.vehicleCategory !== f.category) return false;
    if (f.drivetrain && v.drivetrain !== f.drivetrain) return false;
    if (f.fuelType && v.fuelType !== f.fuelType) return false;
    if (f.yearMin && v.year < f.yearMin) return false;
    if (f.yearMax && v.year > f.yearMax) return false;
    if (f.hpMin && (v.horsepower ?? 0) < f.hpMin) return false;
    if (f.rarityMin && v.rarityScore < f.rarityMin) return false;
    if (f.damage === "damaged" && v.damageCount === 0) return false;
    if (f.damage === "clean" && v.damageCount > 0) return false;
    if (f.mods === "modified" && v.modCount === 0) return false;
    if (f.mods === "stock" && v.modCount > 0) return false;
    return true;
  });

  const sort = f.sort ?? "recent";
  const cmp: Record<string, (a: VehicleSummary, b: VehicleSummary) => number> = {
    recent: (a, b) => (b.lastScanAt ?? "").localeCompare(a.lastScanAt ?? ""),
    rarity: (a, b) => b.rarityScore - a.rarityScore,
    hp: (a, b) => (b.horsepower ?? 0) - (a.horsepower ?? 0),
    year_desc: (a, b) => b.year - a.year,
    year_asc: (a, b) => a.year - b.year,
    make: (a, b) => a.make.localeCompare(b.make) || a.model.localeCompare(b.model),
    scans: (a, b) => b.scanCount - a.scanCount,
  };
  items = [...items].sort(cmp[sort] ?? cmp.recent);

  const total = items.length;
  const pageSize = f.pageSize ?? 24;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, f.page ?? 1), pageCount);
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), total, page, pageSize, pageCount };
}

export interface VehicleDetail {
  vehicle: Vehicle;
  summary: VehicleSummary;
  images: VehicleImage[];
  scans: Scan[];
  damages: Damage[];
  modifications: Modification[];
}

export function getVehicle(id: string): VehicleDetail | null {
  const c = db();
  const vehicle = c.byId.get(id);
  if (!vehicle) return null;
  const scans = [...(c.scansByVehicle.get(id) ?? [])].sort((a, b) =>
    b.scanTimestamp.localeCompare(a.scanTimestamp)
  );
  const damages = [...(c.damagesByVehicle.get(id) ?? [])].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  const modifications = [...(c.modsByVehicle.get(id) ?? [])].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  return {
    vehicle,
    summary: c.summaryById.get(id)!,
    images: c.imagesByVehicle.get(id) ?? [],
    scans,
    damages,
    modifications,
  };
}

export function getVehicleIds(): string[] {
  return db().data.vehicles.map((v) => v.id);
}

// --- scans ------------------------------------------------------------------
export interface ScanRow extends Scan {
  vehicleLabel: string;
  vehicleCategory: string | null;
}
export function getScans(opts: { q?: string; source?: string; page?: number; pageSize?: number } = {}): Paged<ScanRow> {
  const c = db();
  const q = opts.q?.trim().toLowerCase();
  let rows: ScanRow[] = c.data.scans.map((s) => {
    const v = c.byId.get(s.vehicleId);
    return {
      ...s,
      vehicleLabel: v ? `${v.year} ${v.make} ${v.model}` : s.vehicleId,
      vehicleCategory: v?.vehicleCategory ?? null,
    };
  });
  if (opts.source) rows = rows.filter((r) => r.scannerSource === opts.source);
  if (q) rows = rows.filter((r) => `${r.vehicleLabel} ${r.location ?? ""} ${r.id}`.toLowerCase().includes(q));
  rows.sort((a, b) => b.scanTimestamp.localeCompare(a.scanTimestamp));
  const total = rows.length;
  const pageSize = opts.pageSize ?? 30;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, opts.page ?? 1), pageCount);
  const start = (page - 1) * pageSize;
  return { items: rows.slice(start, start + pageSize), total, page, pageSize, pageCount };
}

export function getRecentScans(n = 8): ScanRow[] {
  return getScans({ pageSize: n, page: 1 }).items;
}

// --- damage -----------------------------------------------------------------
export interface DamageRow extends Damage {
  vehicleLabel: string;
}
export function getDamages(opts: { q?: string; type?: string; severity?: string; page?: number; pageSize?: number } = {}): Paged<DamageRow> {
  const c = db();
  const q = opts.q?.trim().toLowerCase();
  let rows: DamageRow[] = c.data.damages.map((d) => {
    const v = c.byId.get(d.vehicleId);
    return { ...d, vehicleLabel: v ? `${v.year} ${v.make} ${v.model}` : d.vehicleId };
  });
  if (opts.type) rows = rows.filter((r) => r.type === opts.type);
  if (opts.severity) rows = rows.filter((r) => r.severity === opts.severity);
  if (q) rows = rows.filter((r) => `${r.vehicleLabel} ${r.type} ${r.location}`.toLowerCase().includes(q));
  rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const total = rows.length;
  const pageSize = opts.pageSize ?? 30;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, opts.page ?? 1), pageCount);
  const start = (page - 1) * pageSize;
  return { items: rows.slice(start, start + pageSize), total, page, pageSize, pageCount };
}

// --- modifications ----------------------------------------------------------
export interface ModRow extends Modification {
  vehicleLabel: string;
}
export function getModifications(opts: { q?: string; type?: string; page?: number; pageSize?: number } = {}): Paged<ModRow> {
  const c = db();
  const q = opts.q?.trim().toLowerCase();
  let rows: ModRow[] = c.data.modifications.map((m) => {
    const v = c.byId.get(m.vehicleId);
    return { ...m, vehicleLabel: v ? `${v.year} ${v.make} ${v.model}` : m.vehicleId };
  });
  if (opts.type) rows = rows.filter((r) => r.type === opts.type);
  if (q) rows = rows.filter((r) => `${r.vehicleLabel} ${r.type}`.toLowerCase().includes(q));
  rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const total = rows.length;
  const pageSize = opts.pageSize ?? 30;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, opts.page ?? 1), pageCount);
  const start = (page - 1) * pageSize;
  return { items: rows.slice(start, start + pageSize), total, page, pageSize, pageCount };
}

// --- analytics --------------------------------------------------------------
function countBy<T>(items: T[], key: (t: T) => string): NameCount[] {
  const m = new Map<string, number>();
  for (const it of items) {
    const k = key(it);
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return [...m.entries()].map(([name, value]) => ({ name, value }));
}

export function topMakes(n = 8): NameCount[] {
  return countBy(db().data.vehicles, (v) => v.make).sort((a, b) => b.value - a.value).slice(0, n);
}
export function topModels(n = 8): NameCount[] {
  return countBy(db().data.vehicles, (v) => `${v.make} ${v.model}`).sort((a, b) => b.value - a.value).slice(0, n);
}
export function damageFrequency(): NameCount[] {
  return countBy(db().data.damages, (d) => d.type).sort((a, b) => b.value - a.value);
}
export function modFrequency(): NameCount[] {
  return countBy(db().data.modifications, (m) => m.type).sort((a, b) => b.value - a.value);
}
export function categoryBreakdown(): NameCount[] {
  return countBy(db().data.vehicles, (v) => v.vehicleCategory ?? "Unknown").sort((a, b) => b.value - a.value);
}
export function vehiclesByYear(): NameCount[] {
  return countBy(db().data.vehicles, (v) => String(v.year))
    .map((x) => ({ ...x, _y: Number(x.name) }))
    .sort((a, b) => a._y - b._y)
    .map(({ name, value }) => ({ name, value }));
}
export function severityBreakdown(): NameCount[] {
  return countBy(db().data.damages, (d) => d.severity).sort(
    (a, b) => SEVERITY_WEIGHT[a.name as keyof typeof SEVERITY_WEIGHT] - SEVERITY_WEIGHT[b.name as keyof typeof SEVERITY_WEIGHT]
  );
}

export function topHorsepower(n = 10): Vehicle[] {
  return [...db().data.vehicles].sort((a, b) => (b.horsepower ?? 0) - (a.horsepower ?? 0)).slice(0, n);
}
export function rarest(n = 10): Vehicle[] {
  return [...db().data.vehicles].sort((a, b) => b.rarityScore - a.rarityScore).slice(0, n);
}

function dayKey(t: number): string {
  return new Date(t).toISOString().slice(0, 10);
}
function dayLabel(t: number): string {
  return new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function scanGrowth(days = 30): TimePoint[] {
  const c = db();
  const t0 = now();
  const buckets = new Map<string, number>();
  for (let i = days - 1; i >= 0; i--) {
    const t = t0 - i * DAY;
    buckets.set(dayKey(t), 0);
  }
  for (const s of c.data.scans) {
    const k = dayKey(+new Date(s.scanTimestamp));
    if (buckets.has(k)) buckets.set(k, (buckets.get(k) ?? 0) + 1);
  }
  return [...buckets.entries()].map(([date, value]) => ({
    date,
    label: dayLabel(+new Date(date)),
    value,
  }));
}

export function vehicleGrowth(days = 30): TimePoint[] {
  const c = db();
  const t0 = now();
  // first-seen day per vehicle = createdAt
  const firstSeen = c.data.vehicles.map((v) => +new Date(v.createdAt));
  const out: TimePoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const t = t0 - i * DAY;
    const cutoff = t + DAY - 1;
    const value = firstSeen.filter((f) => f <= cutoff).length;
    out.push({ date: dayKey(t), label: dayLabel(t), value });
  }
  return out;
}

export function damageTrend(days = 30): TimePoint[] {
  const c = db();
  const t0 = now();
  const buckets = new Map<string, number>();
  for (let i = days - 1; i >= 0; i--) buckets.set(dayKey(t0 - i * DAY), 0);
  for (const d of c.data.damages) {
    const k = dayKey(+new Date(d.createdAt));
    if (buckets.has(k)) buckets.set(k, (buckets.get(k) ?? 0) + 1);
  }
  return [...buckets.entries()].map(([date, value]) => ({ date, label: dayLabel(+new Date(date)), value }));
}

// --- map --------------------------------------------------------------------
export interface SiteCluster {
  name: string;
  lat: number;
  lng: number;
  scanCount: number;
  vehicleCount: number;
  lastSeen: string;
}
export function getSiteClusters(): SiteCluster[] {
  const c = db();
  const m = new Map<string, { lat: number; lng: number; scans: number; vehicles: Set<string>; last: string }>();
  for (const s of c.data.scans) {
    if (!s.location) continue;
    const e = m.get(s.location) ?? { lat: s.latitude ?? 0, lng: s.longitude ?? 0, scans: 0, vehicles: new Set(), last: s.scanTimestamp };
    e.scans++;
    e.vehicles.add(s.vehicleId);
    if (s.scanTimestamp > e.last) e.last = s.scanTimestamp;
    m.set(s.location, e);
  }
  return [...m.entries()]
    .map(([name, e]) => ({ name, lat: e.lat, lng: e.lng, scanCount: e.scans, vehicleCount: e.vehicles.size, lastSeen: e.last }))
    .sort((a, b) => b.scanCount - a.scanCount);
}

// --- rover ------------------------------------------------------------------
export function getRoverTasks(): RoverTask[] {
  return db().data.roverTasks;
}

// --- global search ----------------------------------------------------------
export function searchVehicles(q: string, limit = 8): VehicleSummary[] {
  if (!q.trim()) return [];
  return getVehicles({ q, pageSize: limit, page: 1 }).items;
}

// --- facets -----------------------------------------------------------------
export function getMakes(): string[] {
  return [...new Set(db().data.vehicles.map((v) => v.make))].sort();
}
export function getModelsForMake(make?: string): string[] {
  const vs = db().data.vehicles.filter((v) => !make || v.make === make);
  return [...new Set(vs.map((v) => v.model))].sort();
}
