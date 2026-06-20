import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Pill } from "@/components/ui";
import { ScansClient } from "./ScansClient";

export default function ScansPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Telemetry"
        title="Scan Stream"
        subtitle="Every capture ingested from rovers, mobile devices, kiosks, and API sources."
        actions={<Pill tone="ok" live>live ingest</Pill>}
      />
      <Suspense fallback={<div className="panel h-40 animate-pulse" />}>
        <ScansClient />
      </Suspense>
    </div>
  );
}
