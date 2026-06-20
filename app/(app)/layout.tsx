import { AppShell } from "@/components/AppShell";
import { getRoverTasks } from "@/lib/data";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const tasks = getRoverTasks();
  const active = tasks.find((t) => t.status === "active") ?? tasks[0];
  const label = active ? `${active.type.replace(/_/g, " ")} · ${active.site ?? "—"}` : "Idle";
  return <AppShell roverTaskLabel={label}>{children}</AppShell>;
}
