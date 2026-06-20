"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Panel, SeverityBadge, Meter, Empty } from "@/components/ui";
import { Pagination } from "@/components/Pagination";
import { ParamSearch, ParamSelect } from "@/components/ParamControls";
import { DAMAGE_TYPES, DAMAGE_SEVERITIES } from "@/lib/constants";
import { fmtDate, fmtPct, titleCase } from "@/lib/format";
import { getDamages } from "@/lib/data";

export function DamageClient() {
  const sp = useSearchParams();
  const key = sp.toString();
  const result = useMemo(
    () => getDamages({ q: sp.get("q") || undefined, type: sp.get("type") || undefined, severity: sp.get("severity") || undefined, page: Number(sp.get("page") || "1") || 1, pageSize: 25 }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key]
  );
  const params: Record<string, string | undefined> = { q: sp.get("q") || undefined, type: sp.get("type") || undefined, severity: sp.get("severity") || undefined };

  return (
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
                    <Link href={`/vehicles/${d.vehicleId}`} className="font-medium text-ink hover:text-signal">{d.vehicleLabel}</Link>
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
  );
}
