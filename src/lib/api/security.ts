import "server-only";
import { ApiError } from "./http";
export const dataMode = () =>
  process.env.ADMIN_DATA_MODE === "mock" && !process.env.VERCEL ? "mock" : "live";
export function assertOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const allowed = process.env.APP_ORIGIN;
  if (
    !origin ||
    !(allowed
      ? origin === allowed
      : dataMode() === "mock" && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))
  )
    throw new ApiError(403, "ORIGIN", "This request must originate from the admin application.");
}
export async function readBody(request: Request, limit = 32768) {
  const tooLarge = () => new ApiError(413, "SIZE", "The request is too large.");
  if (Number(request.headers.get("content-length")) > limit) throw tooLarge();
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();
  const bytes = new Uint8Array(limit);
  let length = 0;
  try {
    for (;;) {
      const next = await reader.read();
      if (next.done) return bytes.slice(0, length);
      if (length + next.value.byteLength > limit) {
        await reader.cancel();
        throw tooLarge();
      }
      bytes.set(next.value, length);
      length += next.value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
}
export async function readJson(request: Request): Promise<unknown> {
  if (!/^application\/json(?:;|$)/i.test(request.headers.get("content-type") ?? ""))
    throw new ApiError(415, "MEDIA", "Use JSON for this operation.");
  const bytes = await readBody(request);
  try {
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new ApiError(400, "JSON", "The request body could not be read.");
  }
}
