# Security

The dashboard requires server-side session validation and module permission checks. API operations validate permissions again. Local mock mutations require a valid request Origin and a session-bound CSRF token, except for login and MFA, which enforce Origin and challenge state. JSON request bodies are bounded at 32 KiB. Tokens are stored in HttpOnly cookies. The client stores only an opaque pending mock mail operation ID in sessionStorage, and removes it on resolution or logout.

Live mode fails closed. The review-only BFF registry restricts allowed methods, paths, query keys, and cookie names. Its transport pins the configured origin and /api/v1 prefix, rejects redirects, uses an eight-second timeout, and preserves allowed Set-Cookie headers separately. Upstream writes stay disabled until authentication, Development environment, CSRF, idempotency, and any step-up checks are implemented against the contract.

HTTP headers disallow framing, sniffing, indexing, and device APIs. The document-level CSP carries a per-request script nonce. Development adds the allowances needed for Next.js tooling. Styles allow inline declarations for chart sizing, dialogs, and animation. Authenticated API and page responses use no-store. The app communicates only with its own API from the browser and has no direct UGS or database client.
