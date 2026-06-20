import Link from "next/link";
import { Panel } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { ROLE_LABEL } from "@/lib/constants";
import type { Role } from "@/lib/types";

export default async function ForbiddenPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; need?: string }>;
}) {
  const sp = await searchParams;
  const need = (sp.need as Role) ?? "administrator";
  return (
    <div className="grid min-h-[70vh] place-items-center">
      <Panel hud className="max-w-md p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-damage/30 bg-damage/10 text-damage">
          <Icon name="Lock" size={24} />
        </span>
        <h1 className="mt-5 text-xl font-semibold text-ink">Access restricted</h1>
        <p className="mt-2 text-sm text-muted">
          {sp.from ? <code className="rounded bg-white/5 px-1.5 py-0.5 text-xs text-ink">{sp.from}</code> : "This section"} requires the{" "}
          <span className="font-medium text-ink">{ROLE_LABEL[need] ?? need}</span> role.
        </p>
        <p className="mt-2 text-xs text-faint">
          Switch identity from the top-right menu to an account with sufficient privileges.
        </p>
        <Link href="/dashboard" className="btn btn-primary mt-6">
          <Icon name="LayoutDashboard" size={15} /> Back to dashboard
        </Link>
      </Panel>
    </div>
  );
}
