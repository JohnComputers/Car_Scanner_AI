import { redirect } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { Panel, SectionLabel, Pill } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { getCurrentUser } from "@/lib/auth";
import { DEMO_USERS } from "@/lib/users";
import { ROLE_LABEL, ROLE_RANK } from "@/lib/constants";
import { fmtDate } from "@/lib/format";
import { getStats } from "@/lib/data";

export const dynamic = "force-dynamic";

const ROLE_TONE: Record<string, string> = {
  administrator: "var(--color-damage)",
  manager: "var(--color-gold)",
  operator: "var(--color-signal)",
  viewer: "var(--color-muted)",
};

const SERVICES = [
  { name: "API Gateway", status: "operational", detail: "Next.js route handlers" },
  { name: "Rover Telemetry Gateway", status: "operational", detail: "WebSocket ingest · 84% battery" },
  { name: "AI Inference Cluster", status: "operational", detail: "4 models online" },
  { name: "Object Storage", status: "operational", detail: "Supabase Storage" },
  { name: "Primary Database", status: "demo", detail: "In-memory (Prisma in prod)" },
];

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (ROLE_RANK[user.role] < ROLE_RANK.administrator) redirect("/403?from=/admin&need=administrator");

  const stats = getStats();
  const roleCounts = DEMO_USERS.reduce<Record<string, number>>((a, u) => {
    a[u.role] = (a[u.role] ?? 0) + 1;
    return a;
  }, {});

  return (
    <div>
      <PageHeader
        eyebrow="Administration"
        title="Admin Console"
        subtitle="User access control, system health, and platform operations."
        actions={<Pill tone="damage">administrator</Pill>}
      />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Users", value: DEMO_USERS.length, icon: "ShieldCheck" },
          { label: "Administrators", value: roleCounts.administrator ?? 0, icon: "Lock" },
          { label: "Vehicles", value: stats.totalVehicles, icon: "Car" },
          { label: "Scans", value: stats.totalScans, icon: "ScanLine" },
        ].map((s) => (
          <Panel key={s.label} className="flex items-center gap-3 p-3.5">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-signal/10 text-signal">
              <Icon name={s.icon} size={16} />
            </span>
            <div>
              <div className="tnum text-lg font-semibold text-ink">{s.value.toLocaleString()}</div>
              <div className="mono-label">{s.label}</div>
            </div>
          </Panel>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="overflow-hidden lg:col-span-2">
          <div className="border-b border-line p-4">
            <SectionLabel icon="ShieldCheck">User Access Control</SectionLabel>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-line text-left">
                  {["User", "Email", "Role", "Status", "Created"].map((h) => (
                    <th key={h} className="mono-label px-4 py-2.5 font-normal">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {DEMO_USERS.map((u) => (
                  <tr key={u.id} className="rowx">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-7 w-7 place-items-center rounded-md text-[11px] font-semibold" style={{ color: ROLE_TONE[u.role], background: `color-mix(in srgb, ${ROLE_TONE[u.role]} 16%, transparent)` }}>
                          {u.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                        </span>
                        <span className="font-medium text-ink">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-md px-2 py-0.5 text-[11px] font-medium" style={{ color: ROLE_TONE[u.role], background: `color-mix(in srgb, ${ROLE_TONE[u.role]} 12%, transparent)` }}>
                        {ROLE_LABEL[u.role]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1.5 text-xs text-ok"><span className="dot" style={{ background: "var(--color-ok)" }} />Active</span>
                    </td>
                    <td className="mono-label px-4 py-3">{fmtDate(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel className="p-4">
            <SectionLabel icon="Activity" right={<Pill tone="ok" live>healthy</Pill>}>System Status</SectionLabel>
            <div className="mt-3 space-y-2.5">
              {SERVICES.map((s) => {
                const ok = s.status === "operational";
                return (
                  <div key={s.name} className="flex items-center gap-2.5">
                    <span className="dot" style={{ background: ok ? "var(--color-ok)" : "var(--color-gold)" }} />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-ink">{s.name}</div>
                      <div className="mono-label truncate">{s.detail}</div>
                    </div>
                    <span className="text-[10px] uppercase tracking-wide" style={{ color: ok ? "var(--color-ok)" : "var(--color-gold)" }}>
                      {s.status}
                    </span>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel className="border-damage/20 p-4">
            <SectionLabel icon="AlertTriangle">Danger Zone</SectionLabel>
            <div className="mt-3 space-y-2">
              <button disabled className="flex w-full items-center justify-between rounded-md border border-damage/30 bg-damage/5 px-3 py-2.5 text-left text-sm text-damage opacity-70">
                Regenerate demo dataset
                <Icon name="ChevronRight" size={14} />
              </button>
              <button disabled className="flex w-full items-center justify-between rounded-md border border-damage/30 bg-damage/5 px-3 py-2.5 text-left text-sm text-damage opacity-70">
                Purge all scans
                <Icon name="ChevronRight" size={14} />
              </button>
              <p className="mono-label">Destructive actions disabled in demo build.</p>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
