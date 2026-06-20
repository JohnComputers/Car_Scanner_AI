"use client";

import { useCurrentUser } from "@/lib/session";
import { ROLE_LABEL } from "@/lib/constants";
import { Pill } from "./ui";

export function RolePill() {
  const { user } = useCurrentUser();
  const tone =
    user.role === "administrator" ? "damage" : user.role === "manager" ? "gold" : user.role === "operator" ? "signal" : "default";
  return <Pill tone={tone}>{ROLE_LABEL[user.role]}</Pill>;
}
