import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Panel, Pill, CategoryTag, Meter, Empty } from "@/components/ui";
import { Pagination } from "@/components/Pagination";
import { ParamSearch, ParamSelect } from "@/components/ParamControls";
import { Icon } from "@/components/Icon";
import { SCANNER_SOURCES } from "@/lib/constants";
import { fmtDateTime, fmtPct, titleCase } from "@/lib/format";
import { getScans } from "@/lib/data";

export const dynamic = "force-dynamic";

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function ScansPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const page = Number(one(sp.page) ?? "1") || 1;
  const result = getScans({ q: one(sp.q), source: one(sp.source), page, pageSize: 25 });
  const params: Record<string, string | undefined> = { q: one(sp.q), source: one(sp.source) };

  return (
    <div>
      <PageHeader
        eyebrow="Telemetry"
        title="Scan Stream"
        subtitle="Every capture ingested from rovers, mobile devices, kiosks, and API sources."
        actions={<Pill tone="signal" live>{result.total.toLocaleString()} total</Pill>}
      />

      <Panel className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
          <ParamSearch basePath="/scans" placeholder="Vehicle, location, scan ID…" />
          <ParamSelect basePath="/scans" param="source" label="Source" options={SCANNER_SOURCES} allLabel="All sources" />
          <div className="ml-auto">
            <Pagination basePath="/scans" params={params} page={result.page} pageCount={result.pageCount} total={result.total} pageSize={result.pageSize} />
          </div>
        </div>

        {result.items.length === 0 ? (
          <Empty icon="ScanLine" title="No scans match" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-line text-left">
                  {["Vehicle", "Source", "Location", "Confidence", "Images", "Captured", ""].map((h) => (
                    <th key={h} className="mono-label px-4 py-2.5 font-normal">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {result.items.map((s) => (
                  <tr key={s.id} className="rowx">
                    <td className="px-4 py-2.5">
                      <Link href={`/vehicles/${s.vehicleId}`} className="font-medium text-ink hover:text-signal">
                        {s.vehicleLabel}
                      </Link>
                      <div className="mt-0.5"><CategoryTag category={s.vehicleCategory as never} /></div>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="flex items-center gap-1.5 text-muted">
                        <Icon name={s.scannerSource === "rover" ? "Navigation" : "Camera"} size={13} className="text-signal" />
                        {titleCase(s.scannerSource)}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-muted">{s.location}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <Meter value={s.confidenceScore} className="w-16" />
                        <span className="tnum text-xs text-ink">{fmtPct(s.confidenceScore)}</span>
                      </div>
                    </td>
                    <td className="tnum px-4 py-2.5 text-muted">{s.imageCount}</td>
                    <td className="mono-label px-4 py-2.5">{fmtDateTime(s.scanTimestamp)}</td>
                    <td className="px-4 py-2.5">
                      <Link href={`/vehicles/${s.vehicleId}`} className="text-faint hover:text-signal">
                        <Icon name="ChevronRight" size={15} />
                      </Link>
                    </td>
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
