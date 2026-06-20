import { cookies } from "next/headers";
import { DEMO_USERS, getUserById } from "./users";
import { ROLE_RANK } from "./constants";
import type { Role, User } from "./types";

export const AUTH_COOKIE = "as_user";

/** Current acting user. Defaults to the administrator so the platform opens
 *  fully populated; identity can be changed from the top bar to exercise RBAC.
 *  In production this is where NextAuth's session would be read instead. */
export async function getCurrentUser(): Promise<User> {
  const store = await cookies();
  return getUserById(store.get(AUTH_COOKIE)?.value) ?? DEMO_USERS[0];
}

export async function can(min: Role): Promise<boolean> {
  const u = await getCurrentUser();
  return ROLE_RANK[u.role] >= ROLE_RANK[min];
}
