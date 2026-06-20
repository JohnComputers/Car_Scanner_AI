"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/dashboard");
  }, [router]);
  return (
    <div className="grid min-h-screen place-items-center bg-carbon">
      <span className="font-mono text-xs uppercase tracking-widest text-[color:var(--color-faint,#8a97a7)]">
        Loading AutoScan…
      </span>
    </div>
  );
}
