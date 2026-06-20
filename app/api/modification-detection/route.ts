import { readBody, ok } from "../_lib";

// POST → detect aftermarket modifications.
export async function POST(req: Request) {
  const body = await readBody(req);
  return ok({
    model: "autoscan-mods-v2",
    vehicleId: body.vehicleId ?? null,
    modifications: [
      { type: "Wheels", confidence: 0.94, description: "Aftermarket forged wheels, non-OEM offset" },
      { type: "Exhaust", confidence: 0.79, description: "Aftermarket cat-back exhaust system" },
    ],
    isStock: false,
    processingMs: 305,
  });
}
