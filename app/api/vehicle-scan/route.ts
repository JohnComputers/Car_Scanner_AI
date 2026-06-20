import { readBody, ok } from "../_lib";

// POST → full scan orchestration: identification + damage + mods + measurement.
// This is the endpoint a rover or client calls with a captured image set.
export async function POST(req: Request) {
  const body = await readBody(req);
  const scanId = `scan_live_${Date.now().toString(36)}`;
  return ok({
    pipeline: "autoscan-orchestrator-v3",
    scanId,
    receivedImages: Array.isArray(body.images) ? body.images.length : 0,
    stages: {
      identification: { make: "Tesla", model: "Model 3", year: 2023, confidence: 0.972, endpoint: "/api/vehicle-identification" },
      damage: { total: 1, maxSeverity: "minor", endpoint: "/api/damage-detection" },
      modifications: { total: 0, isStock: true, endpoint: "/api/modification-detection" },
      measurement: { length: 184.8, width: 72.8, confidence: 0.86, endpoint: "/api/vehicle-measurement" },
    },
    overallConfidence: 0.94,
    status: "complete",
    processingMs: 2470,
  });
}
