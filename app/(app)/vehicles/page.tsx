import { PageHeader } from "@/components/PageHeader";
import { FiltersBar } from "@/components/FiltersBar";
import { VehicleCard } from "@/components/VehicleCard";
import { Pagination } from "@/components/Pagination";
import { Pill, Empty } from "@/components/ui";
import { getMakes, getVehicles } from "@/lib/data";
import type { VehicleFilters } from "@/lib/types";

export const dynamic = "force-dynamic";

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const num = (v: string | string[] | undefined) => {
  const s = one(v);
  const n = s ? Number(s) : undefined;
  return n !== undefined && !Number.isNaN(n) ? n : undefined;
};

export default async function VehiclesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const filters: VehicleFilters = {
    q: one(sp.q),
    make: one(sp.make),
    model: one(sp.model),
    category: one(sp.category),
    drivetrain: one(sp.drivetrain),
    fuelType: one(sp.fuelType),
    yearMin: num(sp.yearMin),
    yearMax: num(sp.yearMax),
    hpMin: num(sp.hpMin),
    rarityMin: num(sp.rarityMin),
    damage: one(sp.damage) as VehicleFilters["damage"],
    mods: one(sp.mods) as VehicleFilters["mods"],
    sort: one(sp.sort),
    page: num(sp.page) ?? 1,
    pageSize: 24,
  };

  const result = getVehicles(filters);
  const makes = getMakes();
  const params: Record<string, string | undefined> = Object.fromEntries(
    Object.entries(sp).map(([k, v]) => [k, one(v)])
  );

  return (
    <div>
      <PageHeader
        eyebrow="Catalog"
        title="Vehicles"
        subtitle="Every vehicle the fleet has identified, with full specifications and scan history."
        actions={<Pill tone="signal">{result.total.toLocaleString()} matched</Pill>}
      />

      <FiltersBar makes={makes} />

      {filters.q && (
        <p className="mt-3 text-sm text-muted">
          Results for <span className="text-ink">“{filters.q}”</span>
        </p>
      )}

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
    </div>
  );
}
