import Link from "next/link";
import type { VehicleSummary } from "@/lib/types";
import { fmtNumber, fmtRelative } from "@/lib/format";
import { VehicleImagePlate } from "./VehicleImagePlate";
import { CategoryTag, RarityBadge } from "./ui";
import { Icon } from "./Icon";

export function VehicleCard({ v }: { v: VehicleSummary }) {
  return (
    <Link
      href={`/vehicles/${v.id}`}
      className="group panel overflow-hidden transition hover:border-signal/30"
    >
      <div className="relative aspect-[3/2] overflow-hidden border-b border-line">
        <VehicleImagePlate
          vehicle={v}
          image={v.primaryImage}
          showCaption={false}
          className="h-full w-full transition duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute left-2.5 top-2.5">
          <CategoryTag category={v.vehicleCategory} />
        </div>
        <div className="absolute right-2.5 top-2.5 flex gap-1.5">
          {v.damageCount > 0 && (
            <span className="flex items-center gap-1 rounded-md bg-carbon/80 px-1.5 py-0.5 text-[10px] font-medium text-damage backdrop-blur">
              <Icon name="AlertTriangle" size={11} /> {v.damageCount}
            </span>
          )}
          {v.modCount > 0 && (
            <span className="flex items-center gap-1 rounded-md bg-carbon/80 px-1.5 py-0.5 text-[10px] font-medium text-mod backdrop-blur">
              <Icon name="Wrench" size={11} /> {v.modCount}
            </span>
          )}
        </div>
      </div>

      <div className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-ink">
              {v.year} {v.make} {v.model}
            </div>
            <div className="mono-label mt-0.5 truncate">{v.trim ?? "Base"}</div>
          </div>
          <RarityBadge score={v.rarityScore} />
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-line/60 pt-3">
          <Stat icon="Gauge" value={v.horsepower ? `${fmtNumber(v.horsepower)}` : "—"} label="hp" />
          <Stat icon="Cog" value={v.drivetrain ?? "—"} label="drive" />
          <Stat icon="ScanLine" value={`${v.scanCount}`} label="scans" />
        </div>

        <div className="mono-label mt-3 flex items-center gap-1.5 truncate">
          <Icon name="MapPin" size={11} className="shrink-0 text-faint" />
          <span className="truncate">{v.lastLocation ?? "—"}</span>
          <span className="ml-auto shrink-0 text-faint">{fmtRelative(v.lastScanAt)}</span>
        </div>
      </div>
    </Link>
  );
}

function Stat({ icon, value, label }: { icon: string; value: string; label: string }) {
  return (
    <div>
      <div className="flex items-center gap-1 text-ink">
        <Icon name={icon} size={12} className="text-faint" />
        <span className="tnum truncate text-[13px] font-medium">{value}</span>
      </div>
      <span className="mono-label">{label}</span>
    </div>
  );
}
