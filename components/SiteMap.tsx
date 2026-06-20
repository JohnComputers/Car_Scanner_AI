"use client";

import { useState } from "react";
import type { RoverTask } from "@/lib/types";
import type { SiteCluster } from "@/lib/data/store";
import { fmtNumber, fmtRelative, titleCase } from "@/lib/format";
import { Icon } from "./Icon";

const W = 800;
const H = 520;
const PAD = 60;

const TASK_TONE: Record<string, { color: string; label: string }> = {
  active: { color: "var(--color-live)", label: "Active" },
  queued: { color: "var(--color-signal)", label: "Queued" },
  complete: { color: "var(--color-ok)", label: "Complete" },
  failed: { color: "var(--color-damage)", label: "Failed" },
};

export function SiteMap({ clusters, tasks }: { clusters: SiteCluster[]; tasks: RoverTask[] }) {
  const [selected, setSelected] = useState<string>(clusters[0]?.name ?? "");

  const lats = clusters.map((c) => c.lat);
  const lngs = clusters.map((c) => c.lng);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
  const spanLat = maxLat - minLat || 1;
  const spanLng = maxLng - minLng || 1;
  const maxScans = Math.max(...clusters.map((c) => c.scanCount), 1);

  const project = (lat: number, lng: number) => ({
    x: PAD + ((lng - minLng) / spanLng) * (W - 2 * PAD),
    y: PAD + ((maxLat - lat) / spanLat) * (H - 2 * PAD),
  });

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
      <div className="panel hud overflow-hidden">
        <div className="scanbar relative">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Site deployment map">
            <defs>
              <pattern id="mapgrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M40 0H0V40" fill="none" stroke="rgba(120,140,160,0.08)" strokeWidth="1" />
              </pattern>
              <radialGradient id="mapglow" cx="0.5" cy="0.45" r="0.6">
                <stop offset="0" stopColor="rgba(47,225,255,0.07)" />
                <stop offset="1" stopColor="rgba(47,225,255,0)" />
              </radialGradient>
            </defs>
            <rect width={W} height={H} fill="url(#mapgrid)" />
            <rect width={W} height={H} fill="url(#mapglow)" />

            {/* connective mesh */}
            {clusters.map((a, i) =>
              clusters.slice(i + 1).map((b) => {
                const pa = project(a.lat, a.lng);
                const pb = project(b.lat, b.lng);
                const d = Math.hypot(pa.x - pb.x, pa.y - pb.y);
                if (d > 240) return null;
                return (
                  <line key={`${a.name}-${b.name}`} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke="rgba(47,225,255,0.10)" strokeWidth="1" />
                );
              })
            )}

            {clusters.map((c) => {
              const { x, y } = project(c.lat, c.lng);
              const r = 6 + Math.sqrt(c.scanCount / maxScans) * 20;
              const isSel = c.name === selected;
              const color = isSel ? "var(--color-live)" : "var(--color-signal)";
              return (
                <g key={c.name} className="cursor-pointer" onClick={() => setSelected(c.name)}>
                  <circle cx={x} cy={y} r={r} fill={color} opacity={0.12}>
                    {isSel && <animate attributeName="r" values={`${r};${r + 8};${r}`} dur="2s" repeatCount="indefinite" />}
                  </circle>
                  <circle cx={x} cy={y} r={4} fill={color} stroke="var(--color-carbon)" strokeWidth={1.5} />
                  {(isSel || c.scanCount > maxScans * 0.5) && (
                    <text x={x + r + 6} y={y + 3} fill="rgba(231,237,244,0.7)" fontSize="11" fontFamily="ui-monospace, monospace">
                      {c.name}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2">
            <span className="pill"><span className="dot dot-live" style={{ background: "var(--color-live)" }} />DEPLOYMENT GRID</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 border-t border-line px-4 py-2.5 text-[11px] text-muted">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-signal" />Scan site</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-live" />Selected</span>
          <span className="ml-auto">Marker size ∝ scan volume</span>
        </div>
      </div>

      <div className="space-y-4">
        <div className="panel overflow-hidden">
          <div className="border-b border-line p-3">
            <span className="mono-label">Sites · {clusters.length}</span>
          </div>
          <div className="max-h-[280px] divide-y divide-line/60 overflow-y-auto">
            {clusters.map((c) => {
              const isSel = c.name === selected;
              return (
                <button key={c.name} onClick={() => setSelected(c.name)} className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition ${isSel ? "bg-signal/10" : "hover:bg-white/[0.03]"}`}>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium text-ink">{c.name}</div>
                    <div className="mono-label mt-0.5">{fmtNumber(c.vehicleCount)} vehicles · {fmtRelative(c.lastSeen)}</div>
                  </div>
                  <span className="tnum shrink-0 text-xs text-signal">{fmtNumber(c.scanCount)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-line p-3">
            <span className="mono-label">Rover Tasks</span>
            <span className="flex items-center gap-1.5 text-[11px] text-ok"><span className="dot dot-live" style={{ background: "var(--color-ok)" }} />Online</span>
          </div>
          <div className="divide-y divide-line/60">
            {tasks.map((t) => {
              const tone = TASK_TONE[t.status] ?? TASK_TONE.queued;
              return (
                <div key={t.id} className="px-3 py-2.5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-medium text-ink">
                      <Icon name="Navigation" size={12} className="text-signal" />
                      {titleCase(t.type.replace(/_/g, " "))}
                    </span>
                    <span className="rounded px-1.5 py-0.5 text-[10px] font-medium" style={{ color: tone.color, background: `color-mix(in srgb, ${tone.color} 14%, transparent)` }}>
                      {tone.label}
                    </span>
                  </div>
                  <div className="mono-label mt-1 truncate">{t.site ?? "—"} · {fmtRelative(t.updatedAt)}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
