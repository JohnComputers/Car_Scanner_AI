"use client";

import { useMemo, useState } from "react";
import { DAMAGE_VIEWS, SEVERITY_COLOR } from "@/lib/constants";
import type { Damage, DamageView } from "@/lib/types";
import { fmtDate, fmtPct, titleCase } from "@/lib/format";
import { Icon } from "./Icon";
import { SeverityBadge } from "./ui";

const W = 320;
const H = 220;
const STROKE = "rgba(47,225,255,0.45)";
const FILL = "rgba(47,225,255,0.04)";

function SideProfile() {
  return (
    <g stroke={STROKE} fill="none" strokeWidth={1.4}>
      <path
        d="M24,150 C24,122 34,110 64,106 L104,102 C116,80 146,72 188,72 L232,72 C266,74 290,86 300,112 L302,150"
        fill={FILL}
      />
      <line x1="22" y1="150" x2="304" y2="150" />
      {/* greenhouse */}
      <path d="M112,101 C122,82 148,75 184,75 L226,75 C252,76 268,84 282,99 Z" fill="rgba(47,225,255,0.06)" />
      {/* door seams */}
      <line x1="150" y1="78" x2="150" y2="150" opacity={0.5} />
      <line x1="206" y1="80" x2="206" y2="150" opacity={0.5} />
      {/* wheels */}
      {[80, 252].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={150} r={24} />
          <circle cx={cx} cy={150} r={10} opacity={0.6} />
        </g>
      ))}
    </g>
  );
}

function FrontFace() {
  return (
    <g stroke={STROKE} fill="none" strokeWidth={1.4}>
      <rect x={74} y={44} width={172} height={150} rx={18} fill={FILL} />
      {/* roof / windshield */}
      <path d="M96,86 L224,86 L210,52 L110,52 Z" fill="rgba(47,225,255,0.06)" />
      <line x1="74" y1="120" x2="246" y2="120" opacity={0.5} />
      {/* headlights */}
      <rect x={86} y={126} width={42} height={18} rx={6} />
      <rect x={192} y={126} width={42} height={18} rx={6} />
      {/* grille */}
      <rect x={134} y={128} width={52} height={26} rx={4} />
      {/* bumper */}
      <line x1="82" y1="172" x2="238" y2="172" opacity={0.6} />
      {/* mirrors */}
      <rect x={58} y={96} width={14} height={10} rx={3} />
      <rect x={248} y={96} width={14} height={10} rx={3} />
    </g>
  );
}

function RearFace() {
  return (
    <g stroke={STROKE} fill="none" strokeWidth={1.4}>
      <rect x={74} y={44} width={172} height={150} rx={18} fill={FILL} />
      <path d="M100,84 L220,84 L208,52 L112,52 Z" fill="rgba(47,225,255,0.06)" />
      <line x1="74" y1="116" x2="246" y2="116" opacity={0.5} />
      {/* taillights */}
      <rect x={84} y={120} width={46} height={20} rx={5} />
      <rect x={190} y={120} width={46} height={20} rx={5} />
      {/* trunk seam */}
      <rect x={120} y={96} width={80} height={2} rx={1} />
      {/* bumper + exhaust */}
      <line x1="82" y1="172" x2="238" y2="172" opacity={0.6} />
      <circle cx={196} cy={184} r={5} />
    </g>
  );
}

function TopView() {
  return (
    <g stroke={STROKE} fill="none" strokeWidth={1.4}>
      <rect x={96} y={18} width={128} height={184} rx={40} fill={FILL} />
      {/* windshield / rear glass bands */}
      <path d="M110,150 Q160,166 210,150" opacity={0.6} />
      <path d="M110,78 Q160,62 210,78" opacity={0.6} />
      {/* roof panel */}
      <rect x={116} y={84} width={88} height={58} rx={10} fill="rgba(47,225,255,0.06)" />
      {/* mirrors */}
      <rect x={84} y={120} width={14} height={10} rx={3} />
      <rect x={222} y={120} width={14} height={10} rx={3} />
      <line x1="160" y1="18" x2="160" y2="202" opacity={0.25} strokeDasharray="3 5" />
    </g>
  );
}

function Schematic({ view }: { view: DamageView }) {
  if (view === "front") return <FrontFace />;
  if (view === "rear") return <RearFace />;
  if (view === "top") return <TopView />;
  if (view === "right")
    return (
      <g transform={`translate(${W},0) scale(-1,1)`}>
        <SideProfile />
      </g>
    );
  return <SideProfile />;
}

export function DamageBlueprint({ damages }: { damages: Damage[] }) {
  const byView = useMemo(() => {
    const m: Record<DamageView, Damage[]> = { front: [], rear: [], left: [], right: [], top: [] };
    for (const d of damages) m[d.view]?.push(d);
    return m;
  }, [damages]);

  const initial = DAMAGE_VIEWS.reduce<DamageView>(
    (best, v) => (byView[v].length > byView[best].length ? v : best),
    "front"
  );
  const [view, setView] = useState<DamageView>(initial);
  const [selected, setSelected] = useState<Damage | null>(
    byView[initial][0] ?? damages[0] ?? null
  );

  const markers = byView[view];

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
      <div className="panel-2 overflow-hidden">
        {/* view tabs */}
        <div className="flex flex-wrap gap-1 border-b border-line p-2">
          {DAMAGE_VIEWS.map((v) => {
            const count = byView[v].length;
            const active = v === view;
            return (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium capitalize transition ${
                  active ? "bg-signal/12 text-signal" : "text-muted hover:bg-white/[0.03] hover:text-ink"
                }`}
              >
                {v}
                {count > 0 && (
                  <span className={`tnum rounded px-1 text-[10px] ${active ? "bg-signal/20" : "bg-white/5 text-faint"}`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* blueprint */}
        <div className="scanbar relative">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Damage map — ${view} view`}>
            <rect width={W} height={H} fill="transparent" />
            <Schematic view={view} />
            {markers.map((d) => {
              const x = d.posX * W;
              const y = d.posY * H;
              const color = SEVERITY_COLOR[d.severity];
              const isSel = selected?.id === d.id;
              return (
                <g
                  key={d.id}
                  transform={`translate(${x},${y})`}
                  className="cursor-pointer"
                  onClick={() => setSelected(d)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSelected(d)}
                  aria-label={`${d.type} — ${d.severity}`}
                >
                  <circle r={isSel ? 13 : 10} fill={color} opacity={0.18}>
                    <animate attributeName="r" values={`${isSel ? 13 : 10};${isSel ? 18 : 15};${isSel ? 13 : 10}`} dur="2s" repeatCount="indefinite" />
                  </circle>
                  <circle r={5} fill={color} stroke={isSel ? "#fff" : "var(--color-carbon)"} strokeWidth={isSel ? 2 : 1.5} />
                </g>
              );
            })}
          </svg>
          {markers.length === 0 && (
            <div className="absolute inset-0 grid place-items-center">
              <span className="mono-label">No findings on this view</span>
            </div>
          )}
        </div>

        {/* legend */}
        <div className="flex flex-wrap items-center gap-3 border-t border-line px-3 py-2">
          {(["minor", "moderate", "severe", "critical"] as const).map((s) => (
            <span key={s} className="flex items-center gap-1.5 text-[11px] capitalize text-muted">
              <span className="h-2 w-2 rounded-full" style={{ background: SEVERITY_COLOR[s] }} />
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* detail panel */}
      <div className="panel-2 flex flex-col p-4">
        <span className="mono-label">Selected finding</span>
        {selected ? (
          <div className="mt-3 flex flex-1 flex-col">
            <div className="flex items-center justify-between gap-2">
              <span className="text-base font-semibold text-ink">{selected.type}</span>
              <SeverityBadge severity={selected.severity} />
            </div>
            <p className="mt-2 text-sm text-muted">{selected.description}</p>
            <div className="mt-4 space-y-2.5">
              <Row icon="MapPin" label="Location" value={titleCase(selected.location)} />
              <Row icon="Aperture" label="View" value={titleCase(selected.view)} />
              <Row icon="Cpu" label="AI confidence" value={fmtPct(selected.confidence)} />
              <Row icon="Calendar" label="Detected" value={fmtDate(selected.createdAt)} />
              <Row icon="Hash" label="Scan" value={selected.scanId} mono />
            </div>
            <div className="mt-4 grid h-24 place-items-center rounded-md border border-dashed border-line text-center">
              <div>
                <Icon name="Camera" size={18} className="mx-auto text-faint" />
                <p className="mono-label mt-1.5">Damage capture · {selected.imageReference?.slice(-6).toUpperCase() ?? "—"}</p>
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-3 text-sm text-faint">Select a marker to inspect the finding.</p>
        )}
      </div>
    </div>
  );
}

function Row({ icon, label, value, mono = false }: { icon: string; label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <Icon name={icon} size={14} className="shrink-0 text-faint" />
      <span className="mono-label flex-1">{label}</span>
      <span className={`text-sm text-ink ${mono ? "tnum text-[12px]" : ""}`}>{value}</span>
    </div>
  );
}
