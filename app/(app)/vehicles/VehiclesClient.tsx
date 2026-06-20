"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { FiltersBar } from "@/components/FiltersBar";
import { VehicleCard } from "@/components/VehicleCard";
import { Pagination } from "@/components/Pagination";
import { Pill, Empty } from "@/components/ui";
import { getMakes, getVehicles } from "@/lib/data";
import type { VehicleFilters } from "@/lib/types";

const num = (s: string | null) => {
  const n = s ? Number(s) : undefined;
  return n !== undefined && !Number.isNaN(n) ? n : undefined;
};

export function VehiclesClient() {
  const sp = useSearchParams();
  const key = sp.toString();

  const { result, makes, filters } = useMemo(() => {
    const filters: VehicleFilters = {
      q: sp.get("q") || undefined,
      make: sp.get("make") || undefined,
      model: sp.get("model") || undefined,
      category: sp.get("category") || undefined,
      drivetrain: sp.get("drivetrain") || undefined,
      fuelType: sp.get("fuelType") || undefined,
      yearMin: num(sp.get("yearMin")),
      yearMax: num(sp.get("yearMax")),
      hpMin: num(sp.get("hpMin")),
      rarityMin: num(sp.get("rarityMin")),
      damage: (sp.get("damage") || undefined) as VehicleFilters["damage"],
      mods: (sp.get("mods") || undefined) as VehicleFilters["mods"],
      sort: sp.get("sort") || undefined,
      page: num(sp.get("page")) ?? 1,
      pageSize: 24,
    };
    return { result: getVehicles(filters), makes: getMakes(), filters };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const params: Record<string, string | undefined> = {};
  sp.forEach((v, k) => (params[k] = v));

  return (
    <>
      <FiltersBar makes={makes} />

      <div className="mt-3 flex items-center justify-between">
        <Pill tone="signal">{result.total.toLocaleString()} matched</Pill>
        {filters.q && (
          <span className="text-sm text-muted">
            Results for <span className="text-ink">“{filters.q}”</span>
          </span>
        )}
      </div>

      {result.items.length === 0 ? (
        <Empty icon="Car" title="No vehicles match these filters" hint="Try widening the year range or clearing a filter." />
      ) : (
        <>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {result.items.map((v) => (
              <VehicleCard key={v.id} v={v} />
            ))}
          </div>
          <div className="mt-5">
            <Pagination basePath="/vehicles" params={params} page={result.page} pageCount={result.pageCount} total={result.total} pageSize={result.pageSize} />
          </div>
        </>
      )}
    </>
  );
}
