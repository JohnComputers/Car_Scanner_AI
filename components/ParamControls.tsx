"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Icon } from "./Icon";

export function ParamSelect({
  basePath,
  param,
  label,
  options,
  allLabel = "All",
}: {
  basePath: string;
  param: string;
  label: string;
  options: readonly string[] | { value: string; label: string }[];
  allLabel?: string;
}) {
  const router = useRouter();
  const sp = useSearchParams();
  const value = sp.get(param) ?? "";
  const opts = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));

  function onChange(v: string) {
    const next = new URLSearchParams(sp.toString());
    if (v) next.set(param, v);
    else next.delete(param);
    next.delete("page");
    router.push(`${basePath}?${next.toString()}`);
  }

  return (
    <label className="flex items-center gap-2">
      <span className="mono-label hidden sm:inline">{label}</span>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="appearance-none rounded-md border border-line bg-carbon-2 py-1.5 pl-2.5 pr-7 text-xs text-ink outline-none focus:border-signal/40"
        >
          <option value="">{allLabel}</option>
          {opts.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <Icon name="ChevronDown" size={13} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-faint" />
      </div>
    </label>
  );
}

export function ParamSearch({ basePath, placeholder = "Search…" }: { basePath: string; placeholder?: string }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [v, setV] = useState(sp.get("q") ?? "");

  useEffect(() => {
    const t = setTimeout(() => {
      const next = new URLSearchParams(sp.toString());
      if (v) next.set("q", v);
      else next.delete("q");
      next.delete("page");
      const qs = next.toString();
      if (qs !== sp.toString()) router.push(`${basePath}?${qs}`);
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v]);

  return (
    <div className="flex items-center gap-2 rounded-md border border-line bg-carbon-2 px-2.5">
      <Icon name="Search" size={14} className="text-faint" />
      <input
        value={v}
        onChange={(e) => setV(e.target.value)}
        placeholder={placeholder}
        className="w-44 bg-transparent py-1.5 text-xs text-ink outline-none placeholder:text-faint sm:w-56"
      />
    </div>
  );
}
