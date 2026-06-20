import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Panel, SectionLabel, Pill, RarityBadge, CategoryTag } from "@/components/ui";
import { AreaTrend, BarRanked, Donut } from "@/components/charts";
import { Icon } from "@/components/Icon";
import { CATEGORY_ACCENT, SEVERITY_COLOR } from "@/lib/constants";
import { fmtNumber } from "@/lib/format";
import {
  categoryBreakdown,
  damageFrequency,
  modFrequency,
  rarest,
  scanGrowth,
  severityBreakdown,
  topHorsepower,
  topMakes,
  topModels,
  vehicleGrowth,
  vehiclesByYear,
} from "@/lib/data";
import type { NameCount, TimePoint } from "@/lib/types";

export const dynamic = "force-dynamic";

export default function AnalyticsPage() {
  const scanG = scanGrowth(60);
  const vehG = vehicleGrowth(60);
  const makes = topMakes(10);
  const models = topModels(10);
  const cats = categoryBreakdown();
  const byYear = vehiclesByYear();
  const dmg = damageFrequency();
  const sev = severityBreakdown();
  const mods = modFrequency();
  const power = topHorsepower(10);
  const rare = rarest(8);

  const catColors = cats.map((c) => CATEGORY_ACCENT[c.name as keyof typeof CATEGORY_ACCENT] ?? "#8a97a7");
  const sevColors = sev.map((s) => SEVERITY_COLOR[s.name as keyof typeof SEVERITY_COLOR]);
  const yearTrend: TimePoint[] = byYear.map((y) => ({ date: y.name, label: y.name, value: y.value }));
  const powerData: NameCount[] = power.map((v) => ({ name: `${v.make} ${v.model}`, value: v.horsepower ?? 0 }));

  return (
    <div>
      <PageHeader
        eyebrow="Intelligence"
        title="Fleet Analytics"
        subtitle="Aggregate intelligence across the entire identified fleet — composition, condition, and capture trends."
        actions={<Pill tone="signal">live aggregation</Pill>}
      />

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel hud className="p-4">
          <SectionLabel icon="Activity" right={<Pill tone="signal">60 days</Pill>}>Scan Volume</SectionLabel>
          <div className="mt-3"><AreaTrend data={scanG} color="var(--color-signal)" height={220} /></div>
        </Panel>
        <Panel className="p-4">
          <SectionLabel icon="TrendingUp" right={<Pill tone="live">cumulative</Pill>}>Fleet Growth</SectionLabel>
          <div className="mt-3"><AreaTrend data={vehG} color="var(--color-live)" height={220} /></div>
        </Panel>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <Panel className="p-4">
          <SectionLabel icon="BarChart3">Top Makes</SectionLabel>
          <div className="mt-3"><BarRanked data={makes} color="var(--color-signal)" height={300} /></div>
        </Panel>
        <Panel className="p-4">
          <SectionLabel icon="Car">Top Models</SectionLabel>
          <div className="mt-3"><BarRanked data={models} color="var(--color-mod)" height={300} /></div>
        </Panel>
        <Panel className="flex flex-col p-4">
          <SectionLabel icon="Boxes">Category Composition</SectionLabel>
          <div className="mt-2 flex-1">
            <Donut data={cats} colors={catColors} height={230} centerValue={fmtNumber(cats.reduce((a, b) => a + b.value, 0))} centerLabel="vehicles" />
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
            {cats.map((c, i) => (
              <span key={c.name} className="flex items-center gap-1.5 text-[11px] text-muted">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: catColors[i] }} />
                <span className="truncate">{c.name}</span>
                <span className="tnum ml-auto text-faint">{c.value}</span>
              </span>
            ))}
          </div>
        </Panel>
      </div>

      <Panel className="mt-3 p-4">
        <SectionLabel icon="Calendar">Model-Year Distribution</SectionLabel>
        <div className="mt-3"><AreaTrend data={yearTrend} color="var(--color-gold)" height={200} /></div>
      </Panel>

      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <Panel className="p-4">
          <SectionLabel icon="AlertTriangle">Damage by Type</SectionLabel>
          <div className="mt-3"><BarRanked data={dmg} color="var(--color-damage)" height={280} /></div>
        </Panel>
        <Panel className="flex flex-col p-4">
          <SectionLabel icon="ShieldCheck">Severity Distribution</SectionLabel>
          <div className="mt-2 flex-1">
            <Donut data={sev} colors={sevColors} height={230} centerValue={fmtNumber(sev.reduce((a, b) => a + b.value, 0))} centerLabel="findings" />
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            {sev.map((s, i) => (
              <span key={s.name} className="flex items-center gap-1.5 text-[11px] capitalize text-muted">
                <span className="h-2 w-2 rounded-full" style={{ background: sevColors[i] }} />
                {s.name} <span className="tnum text-faint">{s.value}</span>
              </span>
            ))}
          </div>
        </Panel>
        <Panel className="p-4">
          <SectionLabel icon="Wrench">Modifications by Type</SectionLabel>
          <div className="mt-3"><BarRanked data={mods} color="var(--color-mod)" height={280} /></div>
        </Panel>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <Panel className="p-4">
          <SectionLabel icon="Gauge">Most Powerful</SectionLabel>
          <div className="mt-3"><BarRanked data={powerData} color="var(--color-live)" height={300} /></div>
        </Panel>
        <Panel className="overflow-hidden">
          <div className="border-b border-line p-4">
            <SectionLabel icon="Sparkles">Rarest Vehicles</SectionLabel>
          </div>
          <div className="divide-y divide-line/60">
            {rare.map((v, i) => (
              <Link key={v.id} href={`/vehicles/${v.id}`} className="rowx flex items-center gap-3 px-4 py-3">
                <span className="tnum w-5 text-center text-sm font-semibold text-faint">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-ink">{v.year} {v.make} {v.model}</div>
                  <div className="mt-0.5"><CategoryTag category={v.vehicleCategory} /></div>
                </div>
                <RarityBadge score={v.rarityScore} />
                <Icon name="ChevronRight" size={14} className="text-faint" />
              </Link>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
