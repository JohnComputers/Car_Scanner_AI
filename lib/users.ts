// Demo identities used by the cookie-based access-control layer. Kept dependency
// -free so the edge middleware can import it without pulling in the generator.
import type { Role, User } from "./types";

export const DEMO_USERS: User[] = [
  { id: "usr_1", email: "ava.reeves@autoscan.io", name: "Ava Reeves", role: "administrator", createdAt: "2025-01-04T10:00:00.000Z" },
  { id: "usr_2", email: "marcus.lin@autoscan.io", name: "Marcus Lin", role: "manager", createdAt: "2025-02-12T10:00:00.000Z" },
  { id: "usr_3", email: "priya.shah@autoscan.io", name: "Priya Shah", role: "operator", createdAt: "2025-03-20T10:00:00.000Z" },
  { id: "usr_5", email: "guest@autoscan.io", name: "Field Viewer", role: "viewer", createdAt: "2025-05-15T10:00:00.000Z" },
];

export function getUserById(id: string | undefined | null): User | undefined {
  if (!id) return undefined;
  return DEMO_USERS.find((u) => u.id === id);
}

export function roleForUser(id: string | undefined | null): Role {
  return getUserById(id)?.role ?? "administrator";
}
