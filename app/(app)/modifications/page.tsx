import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Panel, SectionLabel, Pill, Meter, Empty } from "@/components/ui";
import { Pagination } from "@/components/Pagination";
import { ParamSearch, ParamSelect } from "@/components/ParamControls";
import { BarRanked } from "@/components/charts";
import { MOD_TYPES } from "@/lib/constants";
import { fmtDate, fmtNumber, fmtPct } from "@/lib/format";
import { getModifications, modFrequency } from "@/lib/data";

export const dynamic = "force-dynamic";

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function ModificationsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const page = Number(one(sp.page) ?? "1") || 1;
  const result = getModifications({ q: one(sp.q), type: one(sp.type), page, pageSize: 25 });
  const params = { q: one(sp.q), type: one(sp.type) };
  const freq = modFrequency();
  const total = freq.reduce((a, b) => a + b.value, 0);

  return (
    <div>
      <PageHeader
        eyebrow="Aftermarket"
        title="Modification Registry"
        subtitle="Detected aftermarket modifications — wheels, aero, exhaust, lighting, forced induction and more."
        actions={<Pill tone="mod">{fmtNumber(total)} detected</Pill>}
      />

      <Panel className="mb-4 p-4">
        <SectionLabel icon="Wrench">Modification Distribution</SectionLabel>
        <div className="mt-3">
          <BarRanked data={freq} color="var(--color-mod)" height={230} />
        </div>
      </Panel>

      <Panel className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
          <ParamSearch basePath="/modifications" placeholder="Vehicle or mod type…" />
          <ParamSelect basePath="/modifications" param="type" label="Type" options={MOD_TYPES} />
          <div className="ml-auto">
            <Pagination basePath="/modifications" params={params} page={result.page} pageCount={result.pageCount} total={result.total} pageSize={result.pageSize} />
          </div>
        </div>

        {result.items.length === 0 ? (
          <Empty icon="Wrench" title="No modifications match" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead>
                <tr className="border-b border-line text-left">
                  {["Vehicle", "Modification", "Detail", "Confidence", "Detected"].map((h) => (
                    <th key={h} className="mono-label px-4 py-2.5 font-normal">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {result.items.map((m) => (
                  <tr key={m.id} className="rowx">
                    <td className="px-4 py-2.5">
                      <Link href={`/vehicles/${m.vehicleId}`} className="font-medium text-ink hover:text-signal">
                        {m.vehicleLabel}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="inline-flex items-center rounded-md bg-mod/10 px-2 py-0.5 text-[11px] font-medium text-mod">{m.type}</span>
                    </td>
                    <td className="max-w-xs truncate px-4 py-2.5 text-muted">{m.description}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <Meter value={m.confidence} color="var(--color-mod)" className="w-14" />
                        <span className="tnum text-xs text-ink">{fmtPct(m.confidence)}</span>
                      </div>
                    </td>
                    <td className="mono-label px-4 py-2.5">{fmtDate(m.createdAt)}</td>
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
