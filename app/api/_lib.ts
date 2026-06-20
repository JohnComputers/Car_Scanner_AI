// Shared helpers for the (simulated) AI + rover API layer.
export async function readBody(req: Request): Promise<Record<string, unknown>> {
  try {
    return (await req.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}
export const ok = (data: object) =>
  Response.json({ ...data, mock: true, generatedAt: new Date().toISOString() });
