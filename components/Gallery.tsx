"use client";

import { useEffect, useState } from "react";
import type { Vehicle, VehicleImage } from "@/lib/types";
import { fmtDateTime, titleCase } from "@/lib/format";
import { VehicleImagePlate } from "./VehicleImagePlate";
import { Icon } from "./Icon";

export function Gallery({
  vehicle,
  images,
}: {
  vehicle: Pick<Vehicle, "id" | "make" | "model" | "year" | "vehicleCategory">;
  images: VehicleImage[];
}) {
  const [index, setIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);

  const open = index !== null;
  const current = open ? images[index] : null;

  useEffect(() => setZoom(1), [index]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") setIndex((i) => (i === null ? i : (i + 1) % images.length));
      if (e.key === "ArrowLeft") setIndex((i) => (i === null ? i : (i - 1 + images.length) % images.length));
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, images.length]);

  const zoomLevels = [1, 1.5, 2, 3];
  const cycleZoom = () => setZoom((z) => zoomLevels[(zoomLevels.indexOf(z) + 1) % zoomLevels.length]);

  return (
    <>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
        {images.map((img, i) => (
          <button
            key={img.id}
            onClick={() => setIndex(i)}
            className="group relative aspect-[3/2] overflow-hidden rounded-lg border border-line transition hover:border-signal/40"
          >
            <VehicleImagePlate
              vehicle={vehicle}
              image={img}
              showCaption={false}
              className="h-full w-full transition group-hover:scale-[1.03]"
            />
            <span className="absolute inset-0 flex items-center justify-center bg-carbon/40 opacity-0 transition group-hover:opacity-100">
              <Icon name="Maximize2" size={18} className="text-signal" />
            </span>
          </button>
        ))}
      </div>

      {open && current && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-carbon/95 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="pill" style={{ color: "var(--color-signal)", borderColor: "color-mix(in srgb, var(--color-signal) 35%, transparent)" }}>
                {titleCase(current.category)}
              </span>
              <span className="mono-label">
                {index! + 1} / {images.length}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button onClick={cycleZoom} className="btn px-2.5 py-1.5 text-xs">
                <Icon name="ZoomIn" size={14} /> {zoom}×
              </button>
              <button onClick={() => setIndex(null)} className="btn px-2.5 py-1.5" aria-label="Close">
                <Icon name="X" size={16} />
              </button>
            </div>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-hidden p-4">
            <button
              onClick={() => setIndex((i) => (i! - 1 + images.length) % images.length)}
              className="btn absolute left-4 z-10 h-10 w-10 rounded-full p-0"
              aria-label="Previous"
            >
              <Icon name="ChevronLeft" size={18} />
            </button>

            <div className="max-h-full max-w-3xl overflow-auto rounded-xl border border-line">
              <div style={{ transform: `scale(${zoom})`, transformOrigin: "center", transition: "transform 0.2s" }}>
                <VehicleImagePlate vehicle={vehicle} image={current} className="aspect-[3/2] w-full" />
              </div>
            </div>

            <button
              onClick={() => setIndex((i) => (i! + 1) % images.length)}
              className="btn absolute right-4 z-10 h-10 w-10 rounded-full p-0"
              aria-label="Next"
            >
              <Icon name="ChevronRight" size={18} />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 border-t border-line px-4 py-3 text-xs text-muted">
            <Meta icon="Layers" label="Category" value={titleCase(current.category)} />
            <Meta icon="Calendar" label="Captured" value={fmtDateTime(current.capturedAt)} />
            <Meta icon="Crosshair" label="Resolution" value={`${current.width}×${current.height}`} />
            <Meta icon="Hash" label="Asset" value={current.id} />
            <Meta icon="ScanLine" label="Scan" value={current.scanId ?? "—"} />
          </div>
        </div>
      )}
    </>
  );
}

function Meta({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <Icon name={icon} size={13} className="text-faint" />
      <span className="text-faint">{label}</span>
      <span className="tnum text-ink">{value}</span>
    </span>
  );
}
