import { readBody, ok } from "../../_lib";

// POST → a rover submits a completed capture for processing.
export async function POST(req: Request) {
  const body = await readBody(req);
  const scanId = `scan_rover_${Date.now().toString(36)}`;
  return ok({
    accepted: true,
    scanId,
    roverId: body.roverId ?? "rover-01",
    site: body.site ?? null,
    imageCount: Array.isArray(body.images) ? body.images.length : 0,
    queuedFor: "/api/vehicle-scan",
    status: "queued",
  });
}
