"use client";

import { useEffect, useRef, useState } from "react";
import { DEMO_USERS } from "@/lib/users";
import { ROLE_LABEL } from "@/lib/constants";
import { setStoredUserId } from "@/lib/session";
import type { User } from "@/lib/types";
import { Icon } from "./Icon";

const ROLE_TONE: Record<string, string> = {
  administrator: "var(--color-damage)",
  manager: "var(--color-gold)",
  operator: "var(--color-signal)",
  viewer: "var(--color-muted)",
};

export function IdentitySwitcher({ current }: { current: User }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function actAs(id: string) {
    setStoredUserId(id);
    // Reload so the shell, nav, and route guards re-evaluate against the new role.
    window.location.reload();
  }

  const initials = current.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2.5 rounded-lg border border-line bg-carbon-2 py-1.5 pl-1.5 pr-2.5 transition hover:border-line-2"
      >
        <span
          className="grid h-7 w-7 place-items-center rounded-md text-[11px] font-semibold"
          style={{ color: ROLE_TONE[current.role], background: `color-mix(in srgb, ${ROLE_TONE[current.role]} 16%, transparent)` }}
        >
          {initials}
        </span>
        <span className="hidden text-left sm:block">
          <span className="block text-xs font-medium leading-tight text-ink">{current.name}</span>
          <span className="mono-label block leading-tight">{ROLE_LABEL[current.role]}</span>
        </span>
        <Icon name="ChevronDown" size={14} className="text-faint" />
      </button>

      {open && (
        <div className="panel absolute right-0 top-12 z-50 w-64 p-1.5 shadow-2xl">
          <div className="px-2.5 py-2">
            <span className="mono-label">Act as identity</span>
            <p className="mt-1 text-[11px] text-faint">Demo RBAC — switch roles to see route protection.</p>
          </div>
          {DEMO_USERS.map((u) => {
            const active = u.id === current.id;
            return (
              <button
                key={u.id}
                onClick={() => actAs(u.id)}
                className="rowx flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left"
              >
                <span className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full" style={{ background: ROLE_TONE[u.role] }} />
                  <span>
                    <span className="block text-xs text-ink">{u.name}</span>
                    <span className="mono-label block">{ROLE_LABEL[u.role]}</span>
                  </span>
                </span>
                {active && <Icon name="Check" size={14} className="text-signal" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
