"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV, ROLE_RANK } from "@/lib/constants";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/format";
import { useCurrentUser } from "@/lib/session";
import { Icon } from "./Icon";
import { GlobalSearch } from "./GlobalSearch";
import { IdentitySwitcher } from "./IdentitySwitcher";
import { Forbidden } from "./Forbidden";

function Logo() {
  return (
    <span className="grid h-8 w-8 place-items-center rounded-lg border border-signal/30 bg-signal/10">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <circle cx="12" cy="12" r="2.4" fill="var(--color-signal)" />
        <path d="M12 3a9 9 0 0 1 9 9" stroke="var(--color-signal)" strokeWidth="1.6" strokeLinecap="round" opacity="0.9" />
        <path d="M12 7a5 5 0 0 1 5 5" stroke="var(--color-signal)" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
        <path d="M3 12a9 9 0 0 0 9 9" stroke="var(--color-live)" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
      </svg>
    </span>
  );
}

function Brand() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5">
      <Logo />
      <span className="leading-tight">
        <span className="block text-[15px] font-semibold tracking-tight text-ink">
          Auto<span className="text-signal">Scan</span>
        </span>
        <span className="mono-label block">Vehicle Intelligence</span>
      </span>
    </Link>
  );
}

function NavList({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const pathname = usePathname();
  const items = NAV.filter((n) => ROLE_RANK[role] >= ROLE_RANK[n.minRole]);
  return (
    <nav className="flex flex-col gap-0.5">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition",
              active ? "bg-signal/10 text-ink" : "text-muted hover:bg-white/[0.03] hover:text-ink"
            )}
          >
            {active && <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-signal" />}
            <Icon name={item.icon} size={17} className={active ? "text-signal" : "text-faint group-hover:text-muted"} />
            <span className="flex-1">{item.label}</span>
            {item.badge === "live" && <span className="dot dot-live" style={{ background: "var(--color-live)" }} />}
          </Link>
        );
      })}
    </nav>
  );
}

function RoverStatus({ taskLabel }: { taskLabel: string }) {
  return (
    <div className="panel-2 p-3">
      <div className="flex items-center justify-between">
        <span className="mono-label">Rover Fleet</span>
        <span className="flex items-center gap-1.5 text-[11px] font-medium text-ok">
          <span className="dot dot-live" style={{ background: "var(--color-ok)" }} />
          ONLINE
        </span>
      </div>
      <div className="mt-2.5 space-y-2">
        <div className="flex items-center gap-2 text-xs text-muted">
          <Icon name="Navigation" size={13} className="text-signal" />
          <span className="truncate">{taskLabel}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted">
          <Icon name="Battery" size={13} className="text-ok" />
          <span className="tnum">84%</span>
          <span className="mx-1 text-faint">·</span>
          <Icon name="Signal" size={13} className="text-signal" />
          <span className="tnum">RTK-FIX</span>
        </div>
      </div>
    </div>
  );
}

function needForPath(pathname: string): Role | null {
  if (pathname.startsWith("/admin")) return "administrator";
  if (pathname.startsWith("/settings")) return "operator";
  return null;
}

export function AppShell({ roverTaskLabel, children }: { roverTaskLabel: string; children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, mounted } = useCurrentUser();
  const pathname = usePathname();
  const need = needForPath(pathname);

  // Client-side route guard (replaces server middleware on the static host).
  let content: React.ReactNode = children;
  if (need) {
    if (!mounted) {
      content = (
        <div className="grid min-h-[60vh] place-items-center">
          <span className="mono-label flex items-center gap-2">
            <span className="dot dot-live" style={{ background: "var(--color-signal)" }} />
            Verifying access…
          </span>
        </div>
      );
    } else if (ROLE_RANK[user.role] < ROLE_RANK[need]) {
      content = <Forbidden need={need} from={pathname} />;
    }
  }

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col border-r border-line bg-carbon-2/60 p-4 backdrop-blur lg:flex">
        <Brand />
        <div className="mono-label mt-6 px-3">Operations</div>
        <div className="mt-2 flex-1 overflow-y-auto">
          <NavList role={user.role} />
        </div>
        <RoverStatus taskLabel={roverTaskLabel} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 flex h-full w-[280px] flex-col border-r border-line bg-carbon-2 p-4">
            <div className="flex items-center justify-between">
              <Brand />
              <button onClick={() => setMobileOpen(false)} className="rounded-md p-1.5 text-faint hover:text-ink">
                <Icon name="X" size={18} />
              </button>
            </div>
            <div className="mt-6 flex-1 overflow-y-auto">
              <NavList role={user.role} onNavigate={() => setMobileOpen(false)} />
            </div>
            <RoverStatus taskLabel={roverTaskLabel} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-line bg-carbon/80 px-4 py-2.5 backdrop-blur-md">
          <button onClick={() => setMobileOpen(true)} className="rounded-md p-1.5 text-muted hover:text-ink lg:hidden" aria-label="Open navigation">
            <Icon name="Menu" size={18} />
          </button>
          <div className="lg:hidden">
            <Logo />
          </div>
          <GlobalSearch />
          <div className="ml-auto flex items-center gap-2.5">
            <span className="pill hidden md:inline-flex">
              <span className="dot dot-live" style={{ background: "var(--color-ok)" }} />
              LIVE INGEST
            </span>
            <IdentitySwitcher current={user} />
          </div>
        </header>
        <main className="min-w-0 flex-1 p-4 sm:p-6">{content}</main>
      </div>
    </div>
  );
}
