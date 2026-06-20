/**
 * Prisma-backed data source — the production implementation of the same query
 * surface as lib/data/store.ts. To activate it, re-export this module from
 * lib/data/index.ts instead of ./store (see README → "Switching to Postgres").
 *
 * NOTE: database access is asynchronous, so these functions return Promises
 * (the in-memory store is synchronous). When switching, `await` the data calls
 * in the server components under app/(app)/* — they are the only call sites.
 *
 * Excluded from the zero-DB typecheck because it imports @prisma/client.
 */
import { prisma } from "./db";
import { SEVERITY_WEIGHT } from "../constants";
import type {
  DashboardStats,
  NameCount,
  Paged,
  TimePoint,
  VehicleFilters,
  VehicleSummary,
} from "../types";

const iso = (d: Date | null) => (d ? d.toISOString() : null);
const DAY = 86_400_000;

/* eslint-disable @typescript-eslint/no-explicit-any */

function mapSummary(v: any): VehicleSummary {
  const lastScan = v.scans?.[0] ?? null;
  const primary = v.images?.find((i: any) => i.isPrimary) ?? v.images?.[0] ?? null;
  return {
    id: v.id, make: v.make, model: v.model, year: v.year, trim: v.trim, generation: v.generation,
    bodyStyle: v.bodyStyle, horsepower: v.horsepower, torque: v.torque, engine: v.engine,
    transmission: v.transmission, drivetrain: v.drivetrain, fuelType: v.fuelType, weight: v.weight,
    length: v.length, width: v.width, height: v.height, wheelbase: v.wheelbase, msrp: v.msrp,
    vin: v.vin, rarityScore: v.rarityScore, vehicleCategory: v.vehicleCategory, aiConfidence: v.aiConfidence,
    createdAt: iso(v.createdAt)!, updatedAt: iso(v.updatedAt)!,
    scanCount: v._count?.scans ?? 0,
    damageCount: v._count?.damages ?? 0,
    modCount: v._count?.modifications ?? 0,
    primaryImage: primary ? { ...primary, capturedAt: iso(primary.capturedAt)! } : null,
    lastScanAt: lastScan ? iso(lastScan.scanTimestamp) : null,
    lastLocation: lastScan?.location ?? null,
  };
}

const SUMMARY_INCLUDE = {
  _count: { select: { scans: true, damages: true, modifications: true } },
  images: { where: { isPrimary: true }, take: 1 },
  scans: { orderBy: { scanTimestamp: "desc" as const }, take: 1 },
};

export async function getStats(): Promise<DashboardStats> {
  const t0 = Date.now();
  const [totalVehicles, totalScans, vehicles, damaged, modified, today, week, confAgg, msrpAgg] =
    await Promise.all([
      prisma.vehicle.count(),
      prisma.scan.count(),
      prisma.vehicle.findMany({ select: { make: true, model: true } }),
      prisma.vehicle.count({ where: { damages: { some: {} } } }),
      prisma.vehicle.count({ where: { modifications: { some: {} } } }),
      prisma.scan.count({ where: { scanTimestamp: { gte: new Date(t0 - DAY) } } }),
      prisma.scan.count({ where: { scanTimestamp: { gte: new Date(t0 - 7 * DAY) } } }),
      prisma.scan.aggregate({ _avg: { confidenceScore: true } }),
      prisma.vehicle.aggregate({ _sum: { msrp: true } }),
    ]);
  return {
    totalVehicles,
    totalScans,
    uniqueMakes: new Set(vehicles.map((v) => v.make)).size,
    uniqueModels: new Set(vehicles.map((v) => `${v.make} ${v.model}`)).size,
    damagedVehicles: damaged,
    modifiedVehicles: modified,
    scannedToday: today,
    scannedThisWeek: week,
    avgConfidence: confAgg._avg.confidenceScore ?? 0,
    fleetValue: msrpAgg._sum.msrp ?? 0,
  };
}

export async function getVehicles(f: VehicleFilters = {}): Promise<Paged<VehicleSummary>> {
  const where: any = {};
  if (f.q) where.OR = ["make", "model", "trim", "vin"].map((k) => ({ [k]: { contains: f.q } }));
  if (f.make) where.make = f.make;
  if (f.model) where.model = f.model;
  if (f.category) where.vehicleCategory = f.category;
  if (f.drivetrain) where.drivetrain = f.drivetrain;
  if (f.fuelType) where.fuelType = f.fuelType;
  if (f.yearMin || f.yearMax) where.year = { gte: f.yearMin, lte: f.yearMax };
  if (f.hpMin) where.horsepower = { gte: f.hpMin };
  if (f.rarityMin) where.rarityScore = { gte: f.rarityMin };
  if (f.damage === "damaged") where.damages = { some: {} };
  if (f.damage === "clean") where.damages = { none: {} };
  if (f.mods === "modified") where.modifications = { some: {} };
  if (f.mods === "stock") where.modifications = { none: {} };

  const orderBy: Record<string, any> = {
    recent: { updatedAt: "desc" },
    rarity: { rarityScore: "desc" },
    hp: { horsepower: "desc" },
    year_desc: { year: "desc" },
    year_asc: { year: "asc" },
    make: { make: "asc" },
    scans: { scans: { _count: "desc" } },
  };

  const pageSize = f.pageSize ?? 24;
  const total = await prisma.vehicle.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, f.page ?? 1), pageCount);
  const rows = await prisma.vehicle.findMany({
    where,
    orderBy: orderBy[f.sort ?? "recent"] ?? orderBy.recent,
    skip: (page - 1) * pageSize,
    take: pageSize,
    include: SUMMARY_INCLUDE,
  });
  return { items: rows.map(mapSummary), total, page, pageSize, pageCount };
}

export async function getVehicle(id: string) {
  const v = await prisma.vehicle.findUnique({
    where: { id },
    include: {
      ...SUMMARY_INCLUDE,
      images: true,
      scans: { orderBy: { scanTimestamp: "desc" } },
      damages: { orderBy: { createdAt: "desc" } },
      modifications: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!v) return null;
  return {
    vehicle: { ...v, createdAt: iso(v.createdAt)!, updatedAt: iso(v.updatedAt)! },
    summary: mapSummary(v),
    images: v.images.map((i: any) => ({ ...i, capturedAt: iso(i.capturedAt)! })),
    scans: v.scans.map((s: any) => ({ ...s, scanTimestamp: iso(s.scanTimestamp)! })),
    damages: v.damages.map((d: any) => ({ ...d, createdAt: iso(d.createdAt)! })),
    modifications: v.modifications.map((m: any) => ({
      ...m, createdAt: iso(m.createdAt)!, imageRefs: m.imageRefs ? JSON.parse(m.imageRefs) : [],
    })),
  };
}

export async function getVehicleIds(): Promise<string[]> {
  return (await prisma.vehicle.findMany({ select: { id: true } })).map((v) => v.id);
}

export async function getScans(opts: { q?: string; source?: string; page?: number; pageSize?: number } = {}) {
  const where: any = {};
  if (opts.source) where.scannerSource = opts.source;
  if (opts.q) where.OR = [{ location: { contains: opts.q } }, { vehicle: { is: { OR: [{ make: { contains: opts.q } }, { model: { contains: opts.q } }] } } }];
  const pageSize = opts.pageSize ?? 30;
  const total = await prisma.scan.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, opts.page ?? 1), pageCount);
  const rows = await prisma.scan.findMany({
    where, orderBy: { scanTimestamp: "desc" }, skip: (page - 1) * pageSize, take: pageSize,
    include: { vehicle: { select: { make: true, model: true, year: true, vehicleCategory: true } } },
  });
  const items = rows.map((s: any) => ({
    ...s, scanTimestamp: iso(s.scanTimestamp)!,
    vehicleLabel: `${s.vehicle.year} ${s.vehicle.make} ${s.vehicle.model}`,
    vehicleCategory: s.vehicle.vehicleCategory,
  }));
  return { items, total, page, pageSize, pageCount };
}

export async function getRecentScans(n = 8) {
  return (await getScans({ pageSize: n, page: 1 })).items;
}

export async function getDamages(opts: { q?: string; type?: string; severity?: string; page?: number; pageSize?: number } = {}) {
  const where: any = {};
  if (opts.type) where.type = opts.type;
  if (opts.severity) where.severity = opts.severity;
  if (opts.q) where.OR = [{ type: { contains: opts.q } }, { location: { contains: opts.q } }, { vehicle: { is: { OR: [{ make: { contains: opts.q } }, { model: { contains: opts.q } }] } } }];
  const pageSize = opts.pageSize ?? 30;
  const total = await prisma.damage.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, opts.page ?? 1), pageCount);
  const rows = await prisma.damage.findMany({
    where, orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize,
    include: { vehicle: { select: { make: true, model: true, year: true } } },
  });
  const items = rows.map((d: any) => ({ ...d, createdAt: iso(d.createdAt)!, vehicleLabel: `${d.vehicle.year} ${d.vehicle.make} ${d.vehicle.model}` }));
  return { items, total, page, pageSize, pageCount };
}

export async function getModifications(opts: { q?: string; type?: string; page?: number; pageSize?: number } = {}) {
  const where: any = {};
  if (opts.type) where.type = opts.type;
  if (opts.q) where.OR = [{ type: { contains: opts.q } }, { vehicle: { is: { OR: [{ make: { contains: opts.q } }, { model: { contains: opts.q } }] } } }];
  const pageSize = opts.pageSize ?? 30;
  const total = await prisma.modification.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, opts.page ?? 1), pageCount);
  const rows = await prisma.modification.findMany({
    where, orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize,
    include: { vehicle: { select: { make: true, model: true, year: true } } },
  });
  const items = rows.map((m: any) => ({ ...m, createdAt: iso(m.createdAt)!, imageRefs: m.imageRefs ? JSON.parse(m.imageRefs) : [], vehicleLabel: `${m.vehicle.year} ${m.vehicle.make} ${m.vehicle.model}` }));
  return { items, total, page, pageSize, pageCount };
}

async function groupCount(model: "vehicle" | "damage" | "modification", by: string): Promise<NameCount[]> {
  const rows = await (prisma as any)[model].groupBy({ by: [by], _count: { _all: true } });
  return rows.map((r: any) => ({ name: String(r[by] ?? "Unknown"), value: r._count._all })).sort((a: NameCount, b: NameCount) => b.value - a.value);
}

export async function topMakes(n = 8) { return (await groupCount("vehicle", "make")).slice(0, n); }
export async function damageFrequency() { return groupCount("damage", "type"); }
export async function modFrequency() { return groupCount("modification", "type"); }
export async function categoryBreakdown() { return groupCount("vehicle", "vehicleCategory"); }

export async function topModels(n = 8): Promise<NameCount[]> {
  const rows = await prisma.vehicle.findMany({ select: { make: true, model: true } });
  const m = new Map<string, number>();
  for (const v of rows) m.set(`${v.make} ${v.model}`, (m.get(`${v.make} ${v.model}`) ?? 0) + 1);
  return [...m.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, n);
}

export async function vehiclesByYear(): Promise<NameCount[]> {
  const rows = await prisma.vehicle.groupBy({ by: ["year"], _count: { _all: true }, orderBy: { year: "asc" } });
  return rows.map((r: any) => ({ name: String(r.year), value: r._count._all }));
}

export async function severityBreakdown(): Promise<NameCount[]> {
  const rows = await groupCount("damage", "severity");
  return rows.sort((a, b) => SEVERITY_WEIGHT[a.name as keyof typeof SEVERITY_WEIGHT] - SEVERITY_WEIGHT[b.name as keyof typeof SEVERITY_WEIGHT]);
}

export async function topHorsepower(n = 10) {
  const rows = await prisma.vehicle.findMany({ orderBy: { horsepower: "desc" }, take: n });
  return rows.map((v: any) => ({ ...v, createdAt: iso(v.createdAt)!, updatedAt: iso(v.updatedAt)! }));
}
export async function rarest(n = 10) {
  const rows = await prisma.vehicle.findMany({ orderBy: { rarityScore: "desc" }, take: n });
  return rows.map((v: any) => ({ ...v, createdAt: iso(v.createdAt)!, updatedAt: iso(v.updatedAt)! }));
}

function bucketDays(timestamps: number[], days: number): TimePoint[] {
  const t0 = Date.now();
  const key = (t: number) => new Date(t).toISOString().slice(0, 10);
  const label = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const buckets = new Map<string, number>();
  for (let i = days - 1; i >= 0; i--) buckets.set(key(t0 - i * DAY), 0);
  for (const t of timestamps) {
    const k = key(t);
    if (buckets.has(k)) buckets.set(k, (buckets.get(k) ?? 0) + 1);
  }
  return [...buckets.entries()].map(([date, value]) => ({ date, label: label(+new Date(date)), value }));
}

export async function scanGrowth(days = 30): Promise<TimePoint[]> {
  const rows = await prisma.scan.findMany({ select: { scanTimestamp: true }, where: { scanTimestamp: { gte: new Date(Date.now() - days * DAY) } } });
  return bucketDays(rows.map((r) => +r.scanTimestamp), days);
}
export async function damageTrend(days = 30): Promise<TimePoint[]> {
  const rows = await prisma.damage.findMany({ select: { createdAt: true }, where: { createdAt: { gte: new Date(Date.now() - days * DAY) } } });
  return bucketDays(rows.map((r) => +r.createdAt), days);
}
export async function vehicleGrowth(days = 30): Promise<TimePoint[]> {
  const rows = await prisma.vehicle.findMany({ select: { createdAt: true } });
  const t0 = Date.now();
  const firstSeen = rows.map((r) => +r.createdAt);
  const out: TimePoint[] = [];
  const key = (t: number) => new Date(t).toISOString().slice(0, 10);
  const label = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  for (let i = days - 1; i >= 0; i--) {
    const t = t0 - i * DAY;
    out.push({ date: key(t), label: label(t), value: firstSeen.filter((f) => f <= t + DAY - 1).length });
  }
  return out;
}

export async function getSiteClusters() {
  const rows = await prisma.scan.findMany({ select: { vehicleId: true, location: true, latitude: true, longitude: true, scanTimestamp: true } });
  const m = new Map<string, { lat: number; lng: number; scans: number; vehicles: Set<string>; last: Date }>();
  for (const s of rows) {
    if (!s.location) continue;
    const e = m.get(s.location) ?? { lat: s.latitude ?? 0, lng: s.longitude ?? 0, scans: 0, vehicles: new Set<string>(), last: s.scanTimestamp };
    e.scans++; e.vehicles.add(s.vehicleId);
    if (s.scanTimestamp > e.last) e.last = s.scanTimestamp;
    m.set(s.location, e);
  }
  return [...m.entries()].map(([name, e]) => ({ name, lat: e.lat, lng: e.lng, scanCount: e.scans, vehicleCount: e.vehicles.size, lastSeen: iso(e.last)! })).sort((a, b) => b.scanCount - a.scanCount);
}

export async function getRoverTasks() {
  const rows = await prisma.roverTask.findMany({ orderBy: { updatedAt: "desc" } });
  return rows.map((t: any) => ({ ...t, payload: t.payload ? JSON.parse(t.payload) : null, createdAt: iso(t.createdAt)!, updatedAt: iso(t.updatedAt)! }));
}

export async function searchVehicles(q: string, limit = 8) {
  if (!q.trim()) return [];
  return (await getVehicles({ q, pageSize: limit, page: 1 })).items;
}

export async function getMakes(): Promise<string[]> {
  return (await prisma.vehicle.findMany({ distinct: ["make"], select: { make: true }, orderBy: { make: "asc" } })).map((v) => v.make);
}
export async function getModelsForMake(make?: string): Promise<string[]> {
  const rows = await prisma.vehicle.findMany({ where: make ? { make } : {}, distinct: ["model"], select: { model: true }, orderBy: { model: "asc" } });
  return rows.map((v) => v.model);
}
