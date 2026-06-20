import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Panel, SectionLabel, Pill, Meter } from "@/components/ui";
import { BarRanked } from "@/components/charts";
import { SEVERITY_COLOR } from "@/lib/constants";
import { fmtNumber } from "@/lib/format";
import { damageFrequency, severityBreakdown } from "@/lib/data";
import { DamageClient } from "./DamageClient";

export default function DamagePage() {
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
          <div className="mt-3"><BarRanked data={freq} color="var(--color-damage)" height={210} /></div>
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

      <Suspense fallback={<div className="panel h-40 animate-pulse" />}>
        <DamageClient />
      </Suspense>
    </div>
  );
}
