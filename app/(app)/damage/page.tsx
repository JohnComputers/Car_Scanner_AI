import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Panel, SectionLabel, Pill, SeverityBadge, Meter, Empty } from "@/components/ui";
import { Pagination } from "@/components/Pagination";
import { ParamSearch, ParamSelect } from "@/components/ParamControls";
import { BarRanked } from "@/components/charts";
import { Icon } from "@/components/Icon";
import { DAMAGE_TYPES, DAMAGE_SEVERITIES, SEVERITY_COLOR } from "@/lib/constants";
import { fmtDate, fmtNumber, fmtPct, titleCase } from "@/lib/format";
import { getDamages, damageFrequency, severityBreakdown } from "@/lib/data";

export const dynamic = "force-dynamic";

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function DamagePage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const page = Number(one(sp.page) ?? "1") || 1;
  const result = getDamages({ q: one(sp.q), type: one(sp.type), severity: one(sp.severity), page, pageSize: 25 });
  const params = { q: one(sp.q), type: one(sp.type), severity: one(sp.severity) };
  const freq = damageFrequency();
  const sev = severityBreakdown();
  const total = freq.reduce((a, b) => a + b.value, 0);

  return (
    <div>
      <PageHeader
        eyebrow="Condition"
        title="Damage Registry"
        subtitle="AI-detected damage findings across the fleet, mapped by type, severity, and panel."
        actions={<Pill tone="damage">{fmtNumber(total)} findings</Pill>}
      />

      <div className="mb-4 grid gap-3 lg:grid-cols-3">
        <Panel className="p-4 lg:col-span-2">
          <SectionLabel icon="BarChart3">Findings by Type</SectionLabel>
          <div className="mt-3">
            <BarRanked data={freq} color="var(--color-damage)" height={210} />
          </div>
        </Panel>
        <Panel className="p-4">
          <SectionLabel icon="AlertTriangle">Severity Mix</SectionLabel>
          <div className="mt-4 space-y-3">
            {sev.map((s) => (
              <div key={s.name}>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs capitalize text-muted">{s.name}</span>
                  <span className="tnum text-xs text-ink">{s.value}</span>
                </div>
                <Meter value={s.value / total} color={SEVERITY_COLOR[s.name as keyof typeof SEVERITY_COLOR]} />
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
          <ParamSearch basePath="/damage" placeholder="Vehicle, type, panel…" />
          <ParamSelect basePath="/damage" param="type" label="Type" options={DAMAGE_TYPES} />
          <ParamSelect basePath="/damage" param="severity" label="Severity" options={DAMAGE_SEVERITIES} />
          <div className="ml-auto">
            <Pagination basePath="/damage" params={params} page={result.page} pageCount={result.pageCount} total={result.total} pageSize={result.pageSize} />
          </div>
        </div>

        {result.items.length === 0 ? (
          <Empty icon="ShieldCheck" title="No damage matches these filters" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-line text-left">
                  {["Vehicle", "Type", "Severity", "Panel / View", "Confidence", "Detected"].map((h) => (
                    <th key={h} className="mono-label px-4 py-2.5 font-normal">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {result.items.map((d) => (
                  <tr key={d.id} className="rowx">
                    <td className="px-4 py-2.5">
                      <Link href={`/vehicles/${d.vehicleId}`} className="font-medium text-ink hover:text-signal">
                        {d.vehicleLabel}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 text-muted">{d.type}</td>
                    <td className="px-4 py-2.5"><SeverityBadge severity={d.severity} /></td>
                    <td className="px-4 py-2.5 text-muted">
                      {titleCase(d.location)} <span className="text-faint">· {titleCase(d.view)}</span>
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <Meter value={d.confidence} className="w-14" />
                        <span className="tnum text-xs text-ink">{fmtPct(d.confidence)}</span>
                      </div>
                    </td>
                    <td className="mono-label px-4 py-2.5">{fmtDate(d.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
