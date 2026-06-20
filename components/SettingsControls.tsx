"use client";

import { useState } from "react";

export function Toggle({ label, hint, defaultOn = true }: { label: string; hint?: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <div className="min-w-0">
        <div className="text-sm text-ink">{label}</div>
        {hint && <div className="mono-label mt-0.5">{hint}</div>}
      </div>
      <button
        role="switch"
        aria-checked={on}
        onClick={() => setOn((v) => !v)}
        className={`relative h-6 w-11 shrink-0 rounded-full border transition ${on ? "border-signal/50 bg-signal/25" : "border-line bg-carbon-2"}`}
      >
        <span className={`absolute top-0.5 h-4 w-4 rounded-full transition-all ${on ? "left-[22px] bg-signal" : "left-0.5 bg-muted"}`} />
      </button>
    </div>
  );
}

export function RangeRow({ label, min, max, step = 1, defaultValue, suffix = "" }: { label: string; min: number; max: number; step?: number; defaultValue: number; suffix?: string }) {
  const [v, setV] = useState(defaultValue);
  return (
    <div className="py-2.5">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm text-ink">{label}</span>
        <span className="tnum text-sm font-medium text-signal">{v}{suffix}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={v}
        onChange={(e) => setV(Number(e.target.value))}
        className="w-full accent-[var(--color-signal)]"
      />
    </div>
  );
}
