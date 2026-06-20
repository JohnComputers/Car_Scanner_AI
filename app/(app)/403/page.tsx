import { Suspense } from "react";
import { ForbiddenParams } from "@/components/ForbiddenParams";

export default function ForbiddenPage() {
  return (
    <Suspense fallback={<div className="grid min-h-[60vh] place-items-center" />}>
      <ForbiddenParams />
    </Suspense>
  );
}
