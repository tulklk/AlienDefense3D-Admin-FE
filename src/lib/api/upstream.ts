import "server-only";
import { ApiError } from "./http";
import { assertOrigin, readBody } from "./security";

type Route = {
  path: readonly string[];
  upstream: (segments: string[]) => string;
  query: readonly string[];
  cookies: readonly string[];
  gatewayHeader: string;
};
type Operation = Route &
  (
    | { method: "GET" }
    | {
        method: "POST" | "PATCH" | "DELETE";
        csrfHeader: string;
        idempotencyRequired: boolean;
        verifyDevelopment: (request: Request, signal: AbortSignal) => Promise<"DEVELOPMENT" | null>;
      }
  );
// The registry stays empty until the backend contract and authenticated Development environment are verified.
const operations: Operation[] = [];

export async function forwardAdmin(request: Request, path: string[]) {
  if (path.some((segment) => !/^[a-zA-Z0-9_-]{1,100}$/.test(segment)))
    throw new ApiError(404, "ROUTE", "Operation unavailable.");
  const operation = operations.find(
    (item) =>
      item.method === request.method &&
      item.path.length === path.length &&
      item.path.every((part, index) => part === ":" || part === path[index]),
  );
  if (!operation)
    throw new ApiError(
      503,
      "CONTRACT_BLOCKED",
      "Live access requires the verified backend contract.",
    );
  const base = process.env.ADMIN_API_BASE_URL;
  const secret = process.env.BFF_SHARED_SECRET;
  if (!base || !secret || !process.env.APP_ORIGIN)
    throw new ApiError(503, "CONFIG", "The admin API is not configured.");
  const origin = URL.canParse(base) ? new URL(base) : null;
  if (
    !origin ||
    origin.username ||
    origin.password ||
    origin.pathname !== "/" ||
    origin.search ||
    origin.hash ||
    (origin.protocol !== "https:" &&
      !(origin.protocol === "http:" && ["localhost", "127.0.0.1"].includes(origin.hostname)))
  ) {
    throw new ApiError(503, "CONFIG", "The configured API origin is invalid.");
  }
  const target = new URL(operation.upstream(path), origin);
  if (target.origin !== origin.origin || !target.pathname.startsWith("/api/v1/"))
    throw new ApiError(503, "TARGET", "Operation unavailable.");
  const query = new URL(request.url).searchParams;
  for (const key of operation.query)
    for (const value of query.getAll(key)) target.searchParams.append(key, value);
  const headers = new Headers({ accept: "application/json" });
  headers.set(operation.gatewayHeader, secret);
  const cookies = (request.headers.get("cookie") ?? "")
    .split(";")
    .map((entry) => entry.trim())
    .filter((entry) => operation.cookies.includes(entry.split("=")[0]));
  if (cookies.length) headers.set("cookie", cookies.join("; "));
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(8000)]);
  let body: Uint8Array<ArrayBuffer> | undefined;
  if (operation.method !== "GET") {
    assertOrigin(request);
    const csrf = request.headers.get("x-csrf-token");
    if (!csrf) throw new ApiError(403, "CSRF", "A session-bound CSRF token is required.");
    headers.set(operation.csrfHeader, csrf);
    if (operation.idempotencyRequired) {
      const key = request.headers.get("idempotency-key");
      if (!key || !/^[a-zA-Z0-9_-]{1,128}$/.test(key)) {
        throw new ApiError(422, "IDEMPOTENCY", "A valid operation ID is required.");
      }
      headers.set("idempotency-key", key);
    }
    if (request.body) {
      if (!/^application\/json(?:;|$)/i.test(request.headers.get("content-type") ?? "")) {
        throw new ApiError(415, "MEDIA", "Use JSON for this operation.");
      }
      headers.set("content-type", "application/json");
      body = await readBody(request);
    }
    if ((await operation.verifyDevelopment(request, signal)) !== "DEVELOPMENT") {
      throw new ApiError(403, "ENVIRONMENT", "Writes require a verified Development session.");
    }
  }
  let response: Response;
  try {
    response = await fetch(target, {
      method: operation.method,
      headers,
      body,
      cache: "no-store",
      redirect: "manual",
      signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError")
      throw new ApiError(504, "TIMEOUT", "The admin API did not respond in time.");
    throw new ApiError(502, "UPSTREAM", "The admin API could not be reached.");
  }
  if ([301, 302, 303, 307, 308].includes(response.status))
    throw new ApiError(502, "REDIRECT", "The admin API returned an unexpected redirect.");
  const type = response.headers.get("content-type");
  if (type && !/^application\/(json|problem\+json)(?:;|$)/i.test(type))
    throw new ApiError(502, "MEDIA", "The admin API returned an unexpected response.");
  const output = new Headers({ "cache-control": "private, no-store" });
  if (type) output.set("content-type", type);
  for (const value of response.headers.getSetCookie())
    if (operation.cookies.includes(value.split("=")[0])) output.append("set-cookie", value);
  return new Response(response.body, { status: response.status, headers: output });
}
