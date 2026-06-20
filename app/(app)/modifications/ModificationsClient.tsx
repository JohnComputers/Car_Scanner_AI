"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Panel, Meter, Empty } from "@/components/ui";
import { Pagination } from "@/components/Pagination";
import { ParamSearch, ParamSelect } from "@/components/ParamControls";
import { MOD_TYPES } from "@/lib/constants";
import { fmtDate, fmtPct } from "@/lib/format";
import { getModifications } from "@/lib/data";

export function ModificationsClient() {
  const sp = useSearchParams();
  const key = sp.toString();
  const result = useMemo(
    () => getModifications({ q: sp.get("q") || undefined, type: sp.get("type") || undefined, page: Number(sp.get("page") || "1") || 1, pageSize: 25 }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key]
  );
  const params: Record<string, string | undefined> = { q: sp.get("q") || undefined, type: sp.get("type") || undefined };

  return (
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
                    <Link href={`/vehicles/${m.vehicleId}`} className="font-medium text-ink hover:text-signal">{m.vehicleLabel}</Link>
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
  );
}
