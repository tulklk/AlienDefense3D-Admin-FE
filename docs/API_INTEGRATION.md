# API integration

The backend directory available during implementation contained no contract or source. Current response types describe the mock transport. The live operation registry is empty.

1. Supply the backend OpenAPI spec and the frontend integration, auth, role-permission, and capability references.
2. Run `npm run api:generate` with `docs/openapi.json`, `docs/openapi.yaml`, or `npm run api:generate -- <path>`.
3. Map generated types to UI views and review every operation against the integration matrix. Configure the gateway header, session cookie names, CSRF mechanism, and the backend Development attestation.
4. Verify session and capabilities against an authorized Development instance. Exercise write paths only with approved Development fixtures and the backend's own idempotency and step-up authentication contract.

The local mock route family is an internal frontend adapter. Its paths and response shapes carry no assumption about the eventual Render routes.
