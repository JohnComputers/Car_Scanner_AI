"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  DRIVETRAINS,
  FUEL_TYPES,
  VEHICLE_CATEGORIES,
  VEHICLE_SORTS,
} from "@/lib/constants";
import { Icon } from "./Icon";

function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="mono-label">{label}</span>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-md border border-line bg-carbon-2 py-1.5 pl-2.5 pr-7 text-xs text-ink outline-none focus:border-signal/40"
        >
          {children}
        </select>
        <Icon name="ChevronDown" size={13} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-faint" />
      </div>
    </label>
  );
}

export function FiltersBar({ makes }: { makes: string[] }) {
  const router = useRouter();
  const sp = useSearchParams();
  const get = (k: string) => sp.get(k) ?? "";

  function set(updates: Record<string, string>) {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete("page");
    router.push(`/vehicles?${next.toString()}`);
  }

  const years: number[] = [];
  for (let y = 2025; y >= 1955; y--) years.push(y);

  const activeCount = ["make", "category", "drivetrain", "fuelType", "yearMin", "yearMax", "hpMin", "rarityMin", "damage", "mods", "q"].filter((k) => get(k)).length;

  return (
    <div className="panel p-3">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon name="Filter" size={14} className="text-signal" />
          <span className="mono-label">Filters</span>
          {activeCount > 0 && (
            <span className="tnum rounded bg-signal/15 px-1.5 py-0.5 text-[10px] text-signal">{activeCount}</span>
          )}
        </div>
        {activeCount > 0 && (
          <button onClick={() => router.push("/vehicles")} className="mono-label transition hover:text-ink">
            Reset
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        <Select label="Make" value={get("make")} onChange={(v) => set({ make: v, model: "" })}>
          <option value="">All</option>
          {makes.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </Select>

        <Select label="Category" value={get("category")} onChange={(v) => set({ category: v })}>
          <option value="">All</option>
          {VEHICLE_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </Select>

        <Select label="Drivetrain" value={get("drivetrain")} onChange={(v) => set({ drivetrain: v })}>
          <option value="">Any</option>
          {DRIVETRAINS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </Select>

        <Select label="Fuel" value={get("fuelType")} onChange={(v) => set({ fuelType: v })}>
          <option value="">Any</option>
          {FUEL_TYPES.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </Select>

        <Select label="Year from" value={get("yearMin")} onChange={(v) => set({ yearMin: v })}>
          <option value="">—</option>
          {years.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </Select>

        <Select label="Year to" value={get("yearMax")} onChange={(v) => set({ yearMax: v })}>
          <option value="">—</option>
          {years.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </Select>

        <Select label="Min HP" value={get("hpMin")} onChange={(v) => set({ hpMin: v })}>
          <option value="">Any</option>
          {[200, 300, 400, 500, 600, 700].map((h) => (
            <option key={h} value={h}>{h}+</option>
          ))}
        </Select>

        <Select label="Min rarity" value={get("rarityMin")} onChange={(v) => set({ rarityMin: v })}>
          <option value="">Any</option>
          {[40, 60, 80, 90].map((r) => (
            <option key={r} value={r}>{r}+</option>
          ))}
        </Select>

        <Select label="Damage" value={get("damage")} onChange={(v) => set({ damage: v })}>
          <option value="">Any</option>
          <option value="damaged">Has damage</option>
          <option value="clean">Clean</option>
        </Select>

        <Select label="Mods" value={get("mods")} onChange={(v) => set({ mods: v })}>
          <option value="">Any</option>
          <option value="modified">Modified</option>
          <option value="stock">Stock</option>
        </Select>

        <Select label="Sort" value={get("sort") || "recent"} onChange={(v) => set({ sort: v })}>
          {VEHICLE_SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </Select>
      </div>
    </div>
  );
}
