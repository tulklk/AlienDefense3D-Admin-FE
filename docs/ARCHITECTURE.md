# Architecture

The Next.js App Router separates auth and dashboard layouts. Dashboard page entry points verify the session on the server and check the module permission. Interactive forms and tables use client components with a session-scoped TanStack Query provider. Logout clears the query cache. Unauthenticated server renders redirect to sign-in.

Browser data requests use same-origin `/api/admin` handlers with no-store responses, a typed adapter, and explicit operations. The mock transport stores seeded records and mutations in the server process, independently for each session. The live transport requires a reviewed operation registry and an authenticated session adapter.

Mail uses React Hook Form and Zod for inline validation. The server issues a short-lived normalized preview. A send binds the operation ID to that preview. Replaying that operation ID returns the original simulated record. An interrupted result can be checked after reload using the operation ID, and the user must obtain a fresh preview for changed content.

Management tables use the TanStack core row model and server-side search, filters, and pagination. Charts load only on Overview. Geist is installed locally and bundled by Next.js.
