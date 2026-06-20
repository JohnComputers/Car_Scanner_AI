import { AppShell } from "@/components/AppShell";
import { getCurrentUser } from "@/lib/auth";
import { getRoverTasks } from "@/lib/data";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const tasks = getRoverTasks();
  const active = tasks.find((t) => t.status === "active") ?? tasks[0];
  const label = active ? `${active.type.replace(/_/g, " ")} · ${active.site ?? "—"}` : "Idle";
  return (
    <AppShell user={user} roverTaskLabel={label}>
      {children}
    </AppShell>
  );
}
