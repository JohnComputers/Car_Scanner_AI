import { PageHeader } from "@/components/PageHeader";
import { Pill } from "@/components/ui";
import { SiteMap } from "@/components/SiteMap";
import { getRoverTasks, getSiteClusters } from "@/lib/data";

export const dynamic = "force-dynamic";

export default function MapPage() {
  const clusters = getSiteClusters();
  const tasks = getRoverTasks();
  const totalScans = clusters.reduce((a, c) => a + c.scanCount, 0);

  return (
    <div>
      <PageHeader
        eyebrow="Deployment"
        title="Site Map"
        subtitle="Geospatial view of scan sites and active rover operations across all deployment zones."
        actions={
          <>
            <Pill tone="signal">{clusters.length} sites</Pill>
            <Pill tone="live" live>{totalScans.toLocaleString()} captures</Pill>
          </>
        }
      />
      <SiteMap clusters={clusters} tasks={tasks} />
      <p className="mono-label mt-4">
        Tactical projection · production deployments render live basemaps via Mapbox / Leaflet (see README).
      </p>
    </div>
  );
}
