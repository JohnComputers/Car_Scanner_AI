"use client";

import { useEffect, useState } from "react";
import { DEMO_USERS, getUserById } from "./users";
import type { User } from "./types";

// Client-side demo session. On a static host there is no server/cookie, so the
// acting identity lives in localStorage. Default = administrator, so the app
// opens fully usable. In a server deployment this is replaced by NextAuth.
export const SESSION_KEY = "as_user";

export function getStoredUserId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function setStoredUserId(id: string) {
  try {
    localStorage.setItem(SESSION_KEY, id);
  } catch {
    /* ignore */
  }
}

export function useCurrentUser(): { user: User; mounted: boolean } {
  const [user, setUser] = useState<User>(DEMO_USERS[0]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setUser(getUserById(getStoredUserId() ?? undefined) ?? DEMO_USERS[0]);
    setMounted(true);
  }, []);
  return { user, mounted };
}
