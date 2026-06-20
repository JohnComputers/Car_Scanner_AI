"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { NameCount, TimePoint } from "@/lib/types";

const AXIS = { fontSize: 10, fill: "var(--color-faint)", fontFamily: "ui-monospace, monospace" };

function TipBox({ label, rows }: { label?: string; rows: { name: string; value: string; color?: string }[] }) {
  return (
    <div className="rounded-lg border border-line-2 bg-carbon px-3 py-2 shadow-xl">
      {label && <div className="mono-label mb-1">{label}</div>}
      {rows.map((r, i) => (
        <div key={i} className="flex items-center gap-2 text-xs text-ink">
          {r.color && <span className="h-2 w-2 rounded-full" style={{ background: r.color }} />}
          <span className="text-muted">{r.name}</span>
          <span className="tnum ml-auto font-medium">{r.value}</span>
        </div>
      ))}
    </div>
  );
}

interface TooltipPayloadItem {
  name?: string | number;
  value?: string | number;
  payload?: Record<string, unknown>;
  color?: string;
}

export function AreaTrend({
  data,
  color = "var(--color-signal)",
  height = 240,
  unit = "",
}: {
  data: TimePoint[];
  color?: string;
  height?: number;
  unit?: string;
}) {
  const id = `g_${Math.random().toString(36).slice(2, 8)}`;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis
          dataKey="label"
          tick={AXIS}
          axisLine={{ stroke: "var(--color-line)" }}
          tickLine={false}
          interval="preserveStartEnd"
          minTickGap={28}
        />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} width={42} />
        <Tooltip
          cursor={{ stroke: "var(--color-line-2)" }}
          content={({ active, payload, label }) => {
            const items = (payload ?? []) as unknown as TooltipPayloadItem[];
            if (!active || !items.length) return null;
            return (
              <TipBox
                label={String(label)}
                rows={[{ name: "Count", value: `${items[0].value}${unit}`, color }]}
              />
            );
          }}
        />
        <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2} fill={`url(#${id})`} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function BarRanked({
  data,
  color = "var(--color-signal)",
  colors,
  height = 280,
}: {
  data: NameCount[];
  color?: string;
  colors?: string[];
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, bottom: 4, left: 8 }}>
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="name"
          tick={{ ...AXIS, fontSize: 11, fill: "var(--color-muted)", fontFamily: "var(--font-sans)" }}
          axisLine={false}
          tickLine={false}
          width={118}
        />
        <Tooltip
          cursor={{ fill: "rgba(255,255,255,0.03)" }}
          content={({ active, payload }) => {
            const items = (payload ?? []) as unknown as TooltipPayloadItem[];
            if (!active || !items.length) return null;
            const p = items[0].payload as unknown as NameCount;
            return <TipBox rows={[{ name: p.name, value: String(p.value), color }]} />;
          }}
        />
        <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={16}>
          {data.map((_, i) => (
            <Cell key={i} fill={colors ? colors[i % colors.length] : color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function Donut({
  data,
  colors,
  height = 220,
  centerLabel,
  centerValue,
}: {
  data: NameCount[];
  colors: string[];
  height?: number;
  centerLabel?: string;
  centerValue?: string;
}) {
  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius="62%"
            outerRadius="92%"
            paddingAngle={2}
            stroke="var(--color-carbon)"
            strokeWidth={2}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={colors[i % colors.length]} />
            ))}
          </Pie>
          <Tooltip
            content={({ active, payload }) => {
              const items = (payload ?? []) as unknown as TooltipPayloadItem[];
              if (!active || !items.length) return null;
              const p = items[0].payload as unknown as NameCount;
              return <TipBox rows={[{ name: p.name, value: String(p.value), color: items[0].color }]} />;
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      {centerValue && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="tnum text-2xl font-semibold text-ink">{centerValue}</span>
          {centerLabel && <span className="mono-label mt-0.5">{centerLabel}</span>}
        </div>
      )}
    </div>
  );
}
