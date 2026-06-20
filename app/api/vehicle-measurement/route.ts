import { readBody, ok } from "../_lib";

// POST → estimate physical dimensions (inches) from a calibrated scan.
export async function POST(req: Request) {
  const body = await readBody(req);
  return ok({
    model: "autoscan-measure-v1",
    vehicleId: body.vehicleId ?? null,
    measurements: { length: 177.9, width: 72.9, height: 51.1, wheelbase: 96.5, groundClearance: 4.3, unit: "in" },
    confidence: 0.88,
    method: "photogrammetric point-cloud",
    processingMs: 1184,
  });
}
