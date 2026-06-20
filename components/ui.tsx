import { cn } from "@/lib/format";
import { SEVERITY_COLOR, CATEGORY_ACCENT } from "@/lib/constants";
import type { DamageSeverity, VehicleCategory } from "@/lib/types";
import { Icon } from "./Icon";

export function Panel({
  children,
  className,
  hud = false,
}: {
  children: React.ReactNode;
  className?: string;
  hud?: boolean;
}) {
  return <div className={cn("panel", hud && "hud", className)}>{children}</div>;
}

export function SectionLabel({
  children,
  icon,
  right,
}: {
  children: React.ReactNode;
  icon?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        {icon && <Icon name={icon} size={13} className="text-faint" />}
        <span className="mono-label">{children}</span>
      </div>
      {right}
    </div>
  );
}

type Tone = "default" | "signal" | "live" | "damage" | "mod" | "ok" | "gold";
const TONE_COLOR: Record<Tone, string> = {
  default: "var(--color-muted)",
  signal: "var(--color-signal)",
  live: "var(--color-live)",
  damage: "var(--color-damage)",
  mod: "var(--color-mod)",
  ok: "var(--color-ok)",
  gold: "var(--color-gold)",
};

export function Pill({
  children,
  tone = "default",
  live = false,
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  live?: boolean;
  className?: string;
}) {
  const color = TONE_COLOR[tone];
  return (
    <span className={cn("pill", className)} style={{ color, borderColor: `color-mix(in srgb, ${color} 35%, transparent)` }}>
      {live && <span className="dot dot-live" style={{ background: color }} />}
      {children}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: DamageSeverity }) {
  const color = SEVERITY_COLOR[severity];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium capitalize"
      style={{ color, background: `color-mix(in srgb, ${color} 14%, transparent)`, border: `1px solid color-mix(in srgb, ${color} 30%, transparent)` }}
    >
      <span className="dot" style={{ background: color }} />
      {severity}
    </span>
  );
}

export function CategoryTag({ category }: { category: VehicleCategory | null }) {
  if (!category) return <span className="text-faint text-xs">—</span>;
  const color = CATEGORY_ACCENT[category];
  return (
    <span
      className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium"
      style={{ color, background: `color-mix(in srgb, ${color} 12%, transparent)`, border: `1px solid color-mix(in srgb, ${color} 26%, transparent)` }}
    >
      {category}
    </span>
  );
}

export function Meter({
  value,
  color = "var(--color-signal)",
  className,
}: {
  value: number; // 0..1
  color?: string;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, value * 100));
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-white/5", className)}>
      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

export function RarityBadge({ score }: { score: number }) {
  const color = score >= 85 ? "var(--color-damage)" : score >= 60 ? "var(--color-gold)" : score >= 35 ? "var(--color-live)" : "var(--color-muted)";
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon name="Sparkles" size={12} className="shrink-0" />
      <span className="tnum text-sm font-semibold" style={{ color }}>
        {score}
      </span>
      <span className="text-faint text-[11px]">/100</span>
    </span>
  );
}

export function KV({ k, value, mono = true }: { k: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-line/60 py-2 last:border-0">
      <span className="mono-label">{k}</span>
      <span className={cn("text-sm text-ink", mono && "tnum")}>{value}</span>
    </div>
  );
}

export function Empty({ icon = "Search", title, hint }: { icon?: string; title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-full border border-line text-faint">
        <Icon name={icon} size={20} />
      </div>
      <p className="text-sm text-muted">{title}</p>
      {hint && <p className="max-w-sm text-xs text-faint">{hint}</p>}
    </div>
  );
}
