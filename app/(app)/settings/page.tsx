import { redirect } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { Panel, SectionLabel, Pill, KV } from "@/components/ui";
import { Toggle, RangeRow } from "@/components/SettingsControls";
import { Icon } from "@/components/Icon";
import { getCurrentUser } from "@/lib/auth";
import { ROLE_LABEL, ROLE_RANK } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (ROLE_RANK[user.role] < ROLE_RANK.operator) redirect("/403?from=/settings&need=operator");

  return (
    <div>
      <PageHeader
        eyebrow="Configuration"
        title="System Settings"
        subtitle="Detection thresholds, AI inference layer, and rover integration parameters."
        actions={<Pill tone="signal">{ROLE_LABEL[user.role]}</Pill>}
      />
      <p className="mono-label mb-4 -mt-2">Demo configuration — values are session-local and not persisted.</p>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel className="p-4">
          <SectionLabel icon="Crosshair">Detection Thresholds</SectionLabel>
          <div className="mt-2 divide-y divide-line/60">
            <RangeRow label="Min identification confidence" min={50} max={99} defaultValue={82} suffix="%" />
            <RangeRow label="Min damage confidence" min={50} max={99} defaultValue={68} suffix="%" />
            <RangeRow label="Min modification confidence" min={50} max={99} defaultValue={72} suffix="%" />
            <RangeRow label="Re-scan interval" min={1} max={72} defaultValue={24} suffix="h" />
          </div>
        </Panel>

        <Panel className="p-4">
          <SectionLabel icon="Cpu" right={<Pill tone="ok" live>operational</Pill>}>AI Inference Layer</SectionLabel>
          <div className="mt-2 divide-y divide-line/60">
            <Toggle label="Vehicle identification model" hint="autoscan-vid-v3 · /api/vehicle-identification" />
            <Toggle label="Damage detection model" hint="autoscan-damage-v2 · /api/damage-detection" />
            <Toggle label="Modification detection model" hint="autoscan-mods-v2 · /api/modification-detection" />
            <Toggle label="Measurement / dimension model" hint="autoscan-measure-v1 · /api/vehicle-measurement" defaultOn={false} />
          </div>
        </Panel>

        <Panel className="p-4">
          <SectionLabel icon="Navigation">Rover Integration</SectionLabel>
          <div className="mt-2 divide-y divide-line/60">
            <Toggle label="Autonomous lot scanning" hint="Rover plans and executes scan routes" />
            <Toggle label="RTK precision positioning" hint="Centimeter-grade GNSS lock" />
            <Toggle label="Auto-return on low battery" hint="Threshold 15%" />
            <RangeRow label="Geofence radius" min={50} max={1000} step={50} defaultValue={400} suffix="m" />
          </div>
        </Panel>

        <Panel className="p-4">
          <SectionLabel icon="Database">Data & Storage</SectionLabel>
          <div className="mt-2">
            <KV k="Image storage" value="Supabase Storage" mono={false} />
            <KV k="Database" value="PostgreSQL (Prisma)" mono={false} />
            <KV k="Active source" value="In-memory demo" mono={false} />
            <KV k="Image retention" value="365 days" />
            <KV k="Scan retention" value="Indefinite" />
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-md border border-line bg-carbon-2 p-3 text-xs text-muted">
            <Icon name="Database" size={14} className="text-signal" />
            Swap to Postgres + Supabase by setting <code className="rounded bg-white/5 px-1 text-ink">DATABASE_URL</code> — see README.
          </div>
        </Panel>
      </div>
    </div>
  );
}
