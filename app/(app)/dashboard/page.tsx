import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { MetricCard } from "@/components/MetricCard";
import { AreaTrend, BarRanked, Donut } from "@/components/charts";
import { Panel, SectionLabel, Pill, CategoryTag, RarityBadge } from "@/components/ui";
import { Reveal, Stagger, StaggerItem } from "@/components/Reveal";
import { Icon } from "@/components/Icon";
import { CATEGORY_ACCENT } from "@/lib/constants";
import { fmtCompact, fmtCurrency, fmtNumber, fmtPct, fmtRelative } from "@/lib/format";
import {
  categoryBreakdown,
  damageFrequency,
  damageTrend,
  getRecentScans,
  getStats,
  modFrequency,
  rarest,
  scanGrowth,
  topHorsepower,
  topMakes,
  vehicleGrowth,
} from "@/lib/data";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const stats = getStats();
  const scanG = scanGrowth(30);
  const vehG = vehicleGrowth(30);
  const scanSpark = scanGrowth(14).map((p) => p.value);
  const vehSpark = vehicleGrowth(14).map((p) => p.value);
  const dmgSpark = damageTrend(14).map((p) => p.value);
  const makes = topMakes(7);
  const cats = categoryBreakdown();
  const dmgFreq = damageFrequency();
  const modFreq = modFrequency();
  const recent = getRecentScans(7);
  const rare = rarest(6);
  const topHp = topHorsepower(5);

  const catColors = cats.map((c) => CATEGORY_ACCENT[c.name as keyof typeof CATEGORY_ACCENT] ?? "#8a97a7");

  return (
    <div>
      <PageHeader
        eyebrow="Fleet Overview"
        title="Operations Dashboard"
        subtitle="Live vehicle intelligence across all rover deployments and scan sources."
        actions={
          <>
            <Pill tone="ok" live>
              Ingesting
            </Pill>
            <Pill tone="signal">{fmtNumber(stats.totalScans)} scans</Pill>
          </>
        }
      />

      {/* metrics */}
      <Stagger className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StaggerItem>
          <MetricCard label="Total Vehicles" value={fmtNumber(stats.totalVehicles)} icon="Car" tone="signal" spark={vehSpark} hint="in catalog" />
        </StaggerItem>
        <StaggerItem>
          <MetricCard label="Total Scans" value={fmtNumber(stats.totalScans)} icon="ScanLine" tone="signal" spark={scanSpark} hint="all sources" />
        </StaggerItem>
        <StaggerItem>
          <MetricCard label="Scanned Today" value={fmtNumber(stats.scannedToday)} icon="Activity" tone="live" delta={`+${stats.scannedToday}`} hint="last 24h" />
        </StaggerItem>
        <StaggerItem>
          <MetricCard label="This Week" value={fmtNumber(stats.scannedThisWeek)} icon="TrendingUp" tone="live" spark={scanSpark} hint="7-day" />
        </StaggerItem>
        <StaggerItem>
          <MetricCard label="Unique Makes" value={fmtNumber(stats.uniqueMakes)} icon="Boxes" tone="signal" hint="manufacturers" />
        </StaggerItem>
        <StaggerItem>
          <MetricCard label="Unique Models" value={fmtNumber(stats.uniqueModels)} icon="Layers" tone="signal" hint="distinct" />
        </StaggerItem>
        <StaggerItem>
          <MetricCard label="Damaged" value={fmtNumber(stats.damagedVehicles)} icon="AlertTriangle" tone="damage" spark={dmgSpark} hint={`${fmtPct(stats.damagedVehicles / stats.totalVehicles)} of fleet`} />
        </StaggerItem>
        <StaggerItem>
          <MetricCard label="Modified" value={fmtNumber(stats.modifiedVehicles)} icon="Wrench" tone="mod" hint={`${fmtPct(stats.modifiedVehicles / stats.totalVehicles)} of fleet`} />
        </StaggerItem>
      </Stagger>

      {/* primary charts */}
      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        <Reveal className="lg:col-span-2">
          <Panel hud className="p-4">
            <SectionLabel icon="Activity" right={<Pill tone="signal">30 days</Pill>}>
              Scan Volume
            </SectionLabel>
            <div className="mt-4">
              <AreaTrend data={scanG} color="var(--color-signal)" height={236} />
            </div>
          </Panel>
        </Reveal>
        <Reveal delay={0.05}>
          <Panel className="flex h-full flex-col p-4">
            <SectionLabel icon="Boxes">Category Mix</SectionLabel>
            <div className="mt-2 flex-1">
              <Donut data={cats} colors={catColors} centerValue={fmtNumber(stats.totalVehicles)} centerLabel="vehicles" height={210} />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
              {cats.slice(0, 6).map((c, i) => (
                <span key={c.name} className="flex items-center gap-1.5 text-[11px] text-muted">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: catColors[i] }} />
                  <span className="truncate">{c.name}</span>
                  <span className="tnum ml-auto text-faint">{c.value}</span>
                </span>
              ))}
            </div>
          </Panel>
        </Reveal>
      </div>

      {/* secondary charts */}
      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <Panel className="p-4">
          <SectionLabel icon="BarChart3">Top Manufacturers</SectionLabel>
          <div className="mt-3">
            <BarRanked data={makes} color="var(--color-signal)" height={246} />
          </div>
        </Panel>
        <Panel className="p-4">
          <SectionLabel icon="AlertTriangle" right={<Pill tone="damage">{fmtNumber(dmgFreq.reduce((a, b) => a + b.value, 0))}</Pill>}>
            Damage Frequency
          </SectionLabel>
          <div className="mt-3">
            <BarRanked data={dmgFreq.slice(0, 8)} color="var(--color-damage)" height={246} />
          </div>
        </Panel>
        <Panel className="p-4">
          <SectionLabel icon="Wrench" right={<Pill tone="mod">{fmtNumber(modFreq.reduce((a, b) => a + b.value, 0))}</Pill>}>
            Modification Frequency
          </SectionLabel>
          <div className="mt-3">
            <BarRanked data={modFreq.slice(0, 8)} color="var(--color-mod)" height={246} />
          </div>
        </Panel>
      </div>

      {/* activity + rare */}
      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <Panel className="overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between border-b border-line p-4">
            <SectionLabel icon="ScanLine">Recent Scans</SectionLabel>
            <Link href="/scans" className="mono-label flex items-center gap-1 transition hover:text-signal">
              View all <Icon name="ChevronRight" size={12} />
            </Link>
          </div>
          <div className="divide-y divide-line/60">
            {recent.map((s) => (
              <Link key={s.id} href={`/vehicles/${s.vehicleId}`} className="rowx flex items-center gap-3 px-4 py-2.5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-line text-signal">
                  <Icon name={s.scannerSource === "rover" ? "Navigation" : "Camera"} size={14} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm text-ink">{s.vehicleLabel}</div>
                  <div className="mono-label mt-0.5 flex items-center gap-1.5 truncate">
                    <Icon name="MapPin" size={10} /> {s.location}
                  </div>
                </div>
                <div className="hidden text-right sm:block">
                  <div className="tnum text-xs text-ink">{fmtPct(s.confidenceScore)}</div>
                  <div className="mono-label">conf</div>
                </div>
                <div className="mono-label w-16 shrink-0 text-right">{fmtRelative(s.scanTimestamp)}</div>
              </Link>
            ))}
          </div>
        </Panel>

        <Panel className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-line p-4">
            <SectionLabel icon="Sparkles">Rarest Finds</SectionLabel>
            <Link href="/vehicles?sort=rarity" className="mono-label flex items-center gap-1 transition hover:text-signal">
              All <Icon name="ChevronRight" size={12} />
            </Link>
          </div>
          <div className="divide-y divide-line/60">
            {rare.map((v) => (
              <Link key={v.id} href={`/vehicles/${v.id}`} className="rowx flex items-center justify-between gap-3 px-4 py-2.5">
                <div className="min-w-0">
                  <div className="truncate text-sm text-ink">
                    {v.year} {v.make} {v.model}
                  </div>
                  <div className="mt-0.5">
                    <CategoryTag category={v.vehicleCategory} />
                  </div>
                </div>
                <RarityBadge score={v.rarityScore} />
              </Link>
            ))}
          </div>
        </Panel>
      </div>

      {/* fleet value strip */}
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <Panel className="flex items-center gap-3 p-4">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-ok/10 text-ok">
            <Icon name="DollarSign" size={18} />
          </span>
          <div>
            <div className="tnum text-lg font-semibold text-ink">{fmtCurrency(stats.fleetValue, true)}</div>
            <div className="mono-label">Catalog MSRP value</div>
          </div>
        </Panel>
        <Panel className="flex items-center gap-3 p-4">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-signal/10 text-signal">
            <Icon name="Cpu" size={18} />
          </span>
          <div>
            <div className="tnum text-lg font-semibold text-ink">{fmtPct(stats.avgConfidence, 1)}</div>
            <div className="mono-label">Mean AI confidence</div>
          </div>
        </Panel>
        <Panel className="flex items-center gap-3 p-4">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-live/10 text-live">
            <Icon name="Gauge" size={18} />
          </span>
          <div>
            <div className="tnum text-lg font-semibold text-ink">{topHp[0]?.horsepower ?? "—"} hp</div>
            <div className="mono-label truncate">Peak · {topHp[0] ? `${topHp[0].make} ${topHp[0].model}` : "—"}</div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
