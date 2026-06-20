import { readBody, ok } from "../_lib";

// POST → detect and localize damage. boundingBox is normalized [x,y,w,h].
export async function POST(req: Request) {
  const body = await readBody(req);
  return ok({
    model: "autoscan-damage-v2",
    vehicleId: body.vehicleId ?? null,
    detections: [
      { type: "Scratch", severity: "minor", view: "left", location: "left_front_door", boundingBox: [0.34, 0.52, 0.12, 0.06], confidence: 0.91 },
      { type: "Dent", severity: "moderate", view: "rear", location: "rear_bumper", boundingBox: [0.45, 0.71, 0.16, 0.1], confidence: 0.84 },
    ],
    summary: { total: 2, maxSeverity: "moderate" },
    processingMs: 538,
  });
}
