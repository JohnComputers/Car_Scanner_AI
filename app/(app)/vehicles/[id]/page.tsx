import { notFound } from "next/navigation";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { VehicleImagePlate } from "@/components/VehicleImagePlate";
import { Gallery } from "@/components/Gallery";
import { DamageBlueprint } from "@/components/DamageBlueprint";
import { Panel, SectionLabel, Pill, CategoryTag, RarityBadge, Meter, KV, Empty } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { fmtCurrency, fmtDate, fmtDateTime, fmtNumber, fmtPct, fmtRelative, titleCase } from "@/lib/format";
import { getVehicle, getVehicleIds } from "@/lib/data";
import type { ModType } from "@/lib/types";


const MOD_ICON: Record<ModType, string> = {
  Wheels: "Disc3",
  Suspension: "Cog",
  Spoiler: "Navigation",
  "Body Kit": "Boxes",
  Exhaust: "Radio",
  Hood: "Layers",
  "Roof Accessories": "Boxes",
  Lighting: "Sparkles",
  Tint: "Aperture",
  "Engine Modification": "Gauge",
  Unknown: "Wrench",
};

function rarityFactors(score: number, hp: number, year: number, seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const jit = (n: number) => Math.max(2, Math.min(100, score + (((h >> n) & 31) - 15)));
  const age = new Date().getFullYear() - year;
  return [
    { name: "Production volume", value: jit(0) },
    { name: "Market rarity", value: jit(3) },
    { name: "Regional rarity", value: jit(7) },
    { name: "Performance tier", value: Math.min(100, Math.round((hp / 900) * 100)) },
    { name: "Historical significance", value: Math.min(100, age > 25 ? 60 + age : Math.round(age * 1.5 + 10)) },
  ];
}

// Pre-render a static page for every vehicle (required for `output: export`).
export function generateStaticParams() {
  return getVehicleIds().map((id) => ({ id }));
}

export default async function VehiclePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const detail = getVehicle(id);
  if (!detail) notFound();

  const { vehicle: v, summary, images, scans, damages, modifications } = detail;
  const primary = images.find((i) => i.isPrimary) ?? images[0];
  const factors = rarityFactors(v.rarityScore, v.horsepower ?? 0, v.year, v.id);

  const confTrend = [...scans]
    .sort((a, b) => a.scanTimestamp.localeCompare(b.scanTimestamp))
    .slice(-12);

  return (
    <div>
      <PageHeader
        back={{ href: "/vehicles", label: "All vehicles" }}
        eyebrow={`${v.vehicleCategory ?? "Vehicle"} · ${v.generation ?? ""}`}
        title={`${v.year} ${v.make} ${v.model}`}
        subtitle={v.trim ? `${v.trim} · ${v.engine}` : v.engine ?? undefined}
        actions={
          <>
            {summary.damageCount > 0 && <Pill tone="damage">{summary.damageCount} damage</Pill>}
            {summary.modCount > 0 && <Pill tone="mod">{summary.modCount} mods</Pill>}
            <Pill tone="signal">{summary.scanCount} scans</Pill>
          </>
        }
      />

      {/* hero */}
      <Panel hud className="overflow-hidden">
        <div className="grid lg:grid-cols-[1.4fr_1fr]">
          <div className="relative aspect-[16/10] border-b border-line lg:border-b-0 lg:border-r">
            <VehicleImagePlate vehicle={v} image={primary} label="PRIMARY" className="h-full w-full" />
          </div>
          <div className="flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between">
                <CategoryTag category={v.vehicleCategory} />
                <RarityBadge score={v.rarityScore} />
              </div>
              <h2 className="mt-3 text-xl font-semibold text-ink">
                {v.year} {v.make} {v.model}
              </h2>
              <p className="mono-label mt-1">{v.trim ?? "Base"} · VIN {v.vin ?? "UNREGISTERED"}</p>

              <div className="mt-4 flex items-center gap-2">
                <Icon name="Cpu" size={14} className="text-signal" />
                <span className="mono-label">AI identification</span>
                <span className="tnum ml-auto text-sm text-ink">{fmtPct(v.aiConfidence, 1)}</span>
              </div>
              <Meter value={v.aiConfidence} className="mt-2" />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line/60 pt-4">
              <Spec icon="Gauge" label="Horsepower" value={v.horsepower ? `${fmtNumber(v.horsepower)} hp` : "—"} />
              <Spec icon="Activity" label="Torque" value={v.torque ? `${fmtNumber(v.torque)} lb-ft` : "—"} />
              <Spec icon="Cog" label="Drivetrain" value={v.drivetrain ?? "—"} />
              <Spec icon="Fuel" label="Fuel" value={v.fuelType ?? "—"} />
              <Spec icon="DollarSign" label="MSRP" value={fmtCurrency(v.msrp)} />
              <Spec icon="ScanLine" label="Last scan" value={fmtRelative(summary.lastScanAt)} />
            </div>
          </div>
        </div>
      </Panel>

      {/* gallery */}
      <Panel className="mt-4 p-4">
        <SectionLabel icon="Camera" right={<Pill tone="signal">{images.length} captures</Pill>}>
          Capture Gallery
        </SectionLabel>
        <div className="mt-4">
          <Gallery vehicle={v} images={images} />
        </div>
      </Panel>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        {/* main column */}
        <div className="space-y-4 xl:col-span-2">
          <Panel className="p-4">
            <SectionLabel icon="Layers">Specifications</SectionLabel>
            <div className="mt-3 grid gap-x-8 sm:grid-cols-2">
              <div>
                <KV k="Engine" value={v.engine ?? "—"} mono={false} />
                <KV k="Transmission" value={v.transmission ?? "—"} mono={false} />
                <KV k="Drivetrain" value={v.drivetrain ?? "—"} />
                <KV k="Fuel type" value={v.fuelType ?? "—"} mono={false} />
                <KV k="Body style" value={v.bodyStyle ?? "—"} mono={false} />
                <KV k="Generation" value={v.generation ?? "—"} mono={false} />
              </div>
              <div>
                <KV k="Weight" value={v.weight ? `${fmtNumber(v.weight)} lb` : "—"} />
                <KV k="Length" value={v.length ? `${v.length}″` : "—"} />
                <KV k="Width" value={v.width ? `${v.width}″` : "—"} />
                <KV k="Height" value={v.height ? `${v.height}″` : "—"} />
                <KV k="Wheelbase" value={v.wheelbase ? `${v.wheelbase}″` : "—"} />
                <KV k="MSRP" value={fmtCurrency(v.msrp)} />
              </div>
            </div>
          </Panel>

          <Panel className="p-4">
            <SectionLabel icon="AlertTriangle" right={summary.damageCount > 0 ? <Pill tone="damage">{summary.damageCount} findings</Pill> : <Pill tone="ok">Clean</Pill>}>
              Damage Assessment
            </SectionLabel>
            <div className="mt-4">
              {damages.length > 0 ? (
                <DamageBlueprint damages={damages} />
              ) : (
                <div className="grid place-items-center rounded-lg border border-dashed border-line py-12 text-center">
                  <Icon name="ShieldCheck" size={22} className="text-ok" />
                  <p className="mt-2 text-sm text-muted">No damage detected across {summary.scanCount} scans.</p>
                </div>
              )}
            </div>
          </Panel>

          <Panel className="p-4">
            <SectionLabel icon="Wrench" right={modifications.length > 0 ? <Pill tone="mod">{modifications.length}</Pill> : undefined}>
              Modifications
            </SectionLabel>
            <div className="mt-3 space-y-2">
              {modifications.length > 0 ? (
                modifications.map((m) => (
                  <div key={m.id} className="panel-2 flex items-center gap-3 p-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-mod/10 text-mod">
                      <Icon name={MOD_ICON[m.type]} size={16} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-ink">{m.type}</div>
                      <div className="mono-label mt-0.5 truncate">{m.description}</div>
                    </div>
                    <div className="text-right">
                      <div className="tnum text-xs text-ink">{fmtPct(m.confidence)}</div>
                      <div className="mono-label">conf</div>
                    </div>
                  </div>
                ))
              ) : (
                <Empty icon="Wrench" title="Factory stock" hint="No aftermarket modifications detected." />
              )}
            </div>
          </Panel>
        </div>

        {/* side column */}
        <div className="space-y-4">
          <Panel hud className="p-4">
            <SectionLabel icon="Sparkles">Rarity Framework</SectionLabel>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm text-muted">Composite score</span>
              <span className="tnum text-2xl font-semibold text-gold">{v.rarityScore}<span className="text-sm text-faint">/100</span></span>
            </div>
            <div className="mt-4 space-y-3">
              {factors.map((f) => (
                <div key={f.name}>
                  <div className="mb-1 flex items-center justify-between">
                    <span className="mono-label">{f.name}</span>
                    <span className="tnum text-[11px] text-muted">{f.value}</span>
                  </div>
                  <Meter value={f.value / 100} color="var(--color-gold)" />
                </div>
              ))}
            </div>
          </Panel>

          <Panel className="p-4">
            <SectionLabel icon="Cpu">Vehicle Intelligence</SectionLabel>
            <div className="mt-3">
              <KV k="First identified" value={fmtDate(v.createdAt)} />
              <KV k="Last updated" value={fmtDate(v.updatedAt)} />
              <KV k="Total scans" value={fmtNumber(summary.scanCount)} />
              <KV k="Distinct sites" value={fmtNumber(new Set(scans.map((s) => s.location)).size)} />
              <KV k="Mean confidence" value={fmtPct(scans.reduce((a, s) => a + s.confidenceScore, 0) / (scans.length || 1), 1)} />
            </div>
            <div className="mt-3">
              <span className="mono-label">Confidence trend</span>
              <div className="mt-2 flex h-12 items-end gap-1">
                {confTrend.map((s) => (
                  <div key={s.id} className="flex-1 rounded-sm bg-signal/70" style={{ height: `${Math.max(10, s.confidenceScore * 100)}%` }} title={fmtPct(s.confidenceScore)} />
                ))}
              </div>
            </div>
          </Panel>

          <Panel className="overflow-hidden">
            <div className="border-b border-line p-4">
              <SectionLabel icon="ScanLine">Scan History</SectionLabel>
            </div>
            <div className="max-h-[420px] divide-y divide-line/60 overflow-y-auto">
              {scans.map((s) => (
                <div key={s.id} className="px-4 py-3">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-medium text-ink">
                      <Icon name={s.scannerSource === "rover" ? "Navigation" : "Camera"} size={12} className="text-signal" />
                      {titleCase(s.scannerSource)}
                    </span>
                    <span className="mono-label">{fmtDateTime(s.scanTimestamp)}</span>
                  </div>
                  <div className="mono-label mt-1.5 flex items-center gap-1.5 truncate">
                    <Icon name="MapPin" size={10} /> {s.location}
                  </div>
                  <div className="mt-2 flex items-center gap-3 text-[11px] text-faint">
                    <span className="tnum">conf {fmtPct(s.confidenceScore)}</span>
                    <span className="tnum">{s.imageCount} img</span>
                    <span className="tnum">{s.scanDuration}s</span>
                    <span className="ml-auto">{s.scannerVersion}</span>
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Spec({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div>
      <div className="mono-label flex items-center gap-1.5">
        <Icon name={icon} size={12} className="text-faint" /> {label}
      </div>
      <div className="tnum mt-1 text-sm font-medium text-ink">{value}</div>
    </div>
  );
}
