"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { VehicleSummary } from "@/lib/types";
import { Icon } from "./Icon";
import { CategoryTag } from "./ui";

export function GlobalSearch() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<VehicleSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    const t = setTimeout(async () => {
      if (q.trim().length < 1) {
        setResults([]);
        return;
      }
      setLoading(true);
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const data = await r.json();
        setResults(data.vehicles ?? []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  function submit() {
    if (!q.trim()) return;
    setOpen(false);
    router.push(`/vehicles?q=${encodeURIComponent(q)}`);
  }

  return (
    <div ref={boxRef} className="relative w-full max-w-md">
      <div className="flex items-center gap-2 rounded-lg border border-line bg-carbon-2 px-3">
        <Icon name="Search" size={15} className="text-faint" />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Search make, model, VIN, ID…"
          className="w-full bg-transparent py-2 text-sm text-ink outline-none placeholder:text-faint"
          aria-label="Global search"
        />
        <kbd className="hidden items-center gap-0.5 rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-faint sm:flex">
          ⌘K
        </kbd>
      </div>

      {open && q.trim().length > 0 && (
        <div className="panel absolute left-0 right-0 top-12 z-50 max-h-[60vh] overflow-auto p-1.5 shadow-2xl">
          {loading && <div className="px-3 py-3 text-xs text-faint">Searching…</div>}
          {!loading && results.length === 0 && (
            <div className="px-3 py-3 text-xs text-faint">No vehicles match “{q}”.</div>
          )}
          {results.map((v) => (
            <Link
              key={v.id}
              href={`/vehicles/${v.id}`}
              onClick={() => setOpen(false)}
              className="rowx flex items-center justify-between gap-3 rounded-md px-3 py-2"
            >
              <div className="min-w-0">
                <div className="truncate text-sm text-ink">
                  {v.year} {v.make} {v.model}
                </div>
                <div className="mono-label mt-0.5 truncate">
                  {v.trim ?? "—"} · {v.id}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <CategoryTag category={v.vehicleCategory} />
                <Icon name="ChevronRight" size={14} className="text-faint" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
