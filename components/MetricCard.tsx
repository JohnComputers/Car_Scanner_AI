import { cn } from "@/lib/format";
import { Icon } from "./Icon";

export function MetricCard({
  label,
  value,
  icon,
  tone = "signal",
  delta,
  hint,
  spark,
}: {
  label: string;
  value: string;
  icon: string;
  tone?: "signal" | "live" | "damage" | "mod" | "ok";
  delta?: string;
  hint?: string;
  spark?: number[];
}) {
  const color =
    tone === "live"
      ? "var(--color-live)"
      : tone === "damage"
        ? "var(--color-damage)"
        : tone === "mod"
          ? "var(--color-mod)"
          : tone === "ok"
            ? "var(--color-ok)"
            : "var(--color-signal)";

  return (
    <div className="panel hud group relative overflow-hidden p-4">
      <div className="flex items-start justify-between">
        <span className="mono-label">{label}</span>
        <span
          className="grid h-7 w-7 place-items-center rounded-md"
          style={{ color, background: `color-mix(in srgb, ${color} 12%, transparent)` }}
        >
          <Icon name={icon} size={15} />
        </span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        <div className="tnum text-[28px] font-semibold leading-none tracking-tight text-ink">
          {value}
        </div>
        {spark && spark.length > 1 && <Sparkline points={spark} color={color} />}
      </div>
      <div className="mt-2 flex items-center gap-2">
        {delta && (
          <span className="tnum text-[11px] font-medium" style={{ color }}>
            {delta}
          </span>
        )}
        {hint && <span className="text-[11px] text-faint">{hint}</span>}
      </div>
    </div>
  );
}

function Sparkline({ points, color }: { points: number[]; color: string }) {
  const w = 84;
  const h = 30;
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const range = max - min || 1;
  const step = w / (points.length - 1);
  const d = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${(i * step).toFixed(1)},${(h - ((p - min) / range) * h).toFixed(1)}`)
    .join(" ");
  return (
    <svg width={w} height={h} className={cn("shrink-0")} aria-hidden>
      <path d={d} fill="none" stroke={color} strokeWidth={1.5} opacity={0.9} />
      <path d={`${d} L${w},${h} L0,${h} Z`} fill={color} opacity={0.08} />
    </svg>
  );
}
