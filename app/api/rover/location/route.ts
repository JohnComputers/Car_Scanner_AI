import { readBody, ok } from "../../_lib";

// GET → last known position. POST → push a position update.
export async function GET() {
  return ok({ roverId: "rover-01", latitude: 25.8612, longitude: -80.2931, heading: 247, speed: 0.6, gnss: "RTK-FIX", accuracy: 0.02 });
}
export async function POST(req: Request) {
  const body = await readBody(req);
  return ok({ roverId: body.roverId ?? "rover-01", recorded: true, latitude: body.latitude ?? null, longitude: body.longitude ?? null });
}
