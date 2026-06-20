import { readBody, ok } from "../_lib";

// POST → identify a vehicle from one or more images.
// Replace the body with a call to your vision model; the response shape is stable.
export async function POST(req: Request) {
  const body = await readBody(req);
  return ok({
    model: "autoscan-vid-v3",
    requestImages: Array.isArray(body.images) ? body.images.length : 0,
    result: {
      make: "Porsche",
      model: "911",
      year: 2022,
      trim: "Carrera S",
      bodyStyle: "Coupe",
      vehicleCategory: "Sports",
      confidence: 0.967,
    },
    candidates: [
      { make: "Porsche", model: "911", year: 2022, confidence: 0.967 },
      { make: "Porsche", model: "718 Cayman", year: 2021, confidence: 0.041 },
      { make: "Jaguar", model: "F-Type", year: 2020, confidence: 0.018 },
    ],
    processingMs: 412,
  });
}
