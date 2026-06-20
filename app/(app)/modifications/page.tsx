import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Panel, SectionLabel, Pill } from "@/components/ui";
import { BarRanked } from "@/components/charts";
import { fmtNumber } from "@/lib/format";
import { modFrequency } from "@/lib/data";
import { ModificationsClient } from "./ModificationsClient";

export default function ModificationsPage() {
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
        <div className="mt-3"><BarRanked data={freq} color="var(--color-mod)" height={230} /></div>
      </Panel>

      <Suspense fallback={<div className="panel h-40 animate-pulse" />}>
        <ModificationsClient />
      </Suspense>
    </div>
  );
}
