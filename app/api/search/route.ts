import { NextResponse, type NextRequest } from "next/server";
import { searchVehicles } from "@/lib/data";

export async function GET(req: NextRequest) {
  const q = new URL(req.url).searchParams.get("q") ?? "";
  return NextResponse.json({ vehicles: searchVehicles(q, 7) });
}
