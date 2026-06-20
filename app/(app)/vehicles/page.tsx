import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { VehiclesClient } from "./VehiclesClient";

export default function VehiclesPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Catalog"
        title="Vehicles"
        subtitle="Every vehicle the fleet has identified, with full specifications and scan history."
      />
      <Suspense fallback={<div className="panel mt-4 h-40 animate-pulse" />}>
        <VehiclesClient />
      </Suspense>
    </div>
  );
}
