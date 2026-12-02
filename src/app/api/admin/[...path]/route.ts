import { type NextRequest } from "next/server";
import { ApiError } from "@/lib/api/http";
import { dataMode } from "@/lib/api/security";
import { mockAdmin } from "@/lib/api/mock-handler";
import { forwardAdmin } from "@/lib/api/upstream";
export const runtime = "nodejs";
const headers = { "cache-control": "private, no-store" };
async function handle(request: NextRequest, context: RouteContext<"/api/admin/[...path]">) {
  const { path } = await context.params;
  try {
    if (dataMode() === "live") return await forwardAdmin(request, path);
    return Response.json(await mockAdmin(request, path), { headers });
  } catch (error) {
    const failure =
      error instanceof ApiError
        ? error
        : new ApiError(500, "INTERNAL", "The operation could not be completed.");
    return Response.json(
      { code: failure.code, message: failure.message },
      { status: failure.status, headers },
    );
  }
}
export { handle as GET, handle as POST, handle as PATCH, handle as DELETE };
