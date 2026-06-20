import { readBody, ok } from "../../_lib";

// POST → register a batch of captured images (would upload to Supabase Storage).
export async function POST(req: Request) {
  const body = await readBody(req);
  const count = Array.isArray(body.images) ? body.images.length : 0;
  return ok({
    stored: count,
    bucket: "vehicle-scans",
    assets: Array.from({ length: count }, (_, i) => ({
      id: `img_live_${Date.now().toString(36)}_${i}`,
      url: null,
      status: "stored",
    })),
  });
}
