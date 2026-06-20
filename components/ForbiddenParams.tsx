"use client";

import { useSearchParams } from "next/navigation";
import { Forbidden } from "./Forbidden";
import type { Role } from "@/lib/types";

export function ForbiddenParams() {
  const sp = useSearchParams();
  return <Forbidden need={(sp.get("need") as Role) ?? "administrator"} from={sp.get("from") ?? undefined} />;
}
