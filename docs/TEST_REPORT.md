# Test report

Verification ran on Windows on 2 December 2026 with Node.js 24.19.0, Next.js 16.4.6, Vitest, and Playwright Chromium Headless Shell.

| Check                                     | Result                                                                                                                               |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run lint`                            | Passed                                                                                                                               |
| `npm run typecheck`                       | Passed                                                                                                                               |
| `npm test`                                | 7 passed                                                                                                                             |
| `npm run build`                           | Passed                                                                                                                               |
| `npm run test:e2e` against `next start`   | 7 passed                                                                                                                             |
| Live-mode smoke check                     | Login showed the integration lock, a dashboard request redirected to login, and the session API returned HTTP 503 `CONTRACT_BLOCKED` |
| Response headers                          | Confirmed nonce CSP, no-store, and noindex on the live-mode login response                                                           |
| `npm run api:generate` without a contract | Stopped with an instruction to supply OpenAPI                                                                                        |

Unit coverage includes mail validation, recipient duplicates, global reward limits, reward quantities, UTC date ordering, literal mail content rendering, static Claim behavior, permission checks, readable status labels, and safe error messages.

Browser coverage includes the mock MFA challenge and incorrect code, route and API permissions, logout and session loss, player lookup, transaction filters, support compensation prefill, template creation, draft revisions, scheduling and cancellation, preview invalidation, high-value confirmation, same-operation replay, and recovery after an interrupted publication response. Chromium checks document width at 1920, 1440, 1366, 1280, 1024, 768, and 390 px. The mobile test checks drawer navigation and keyboard focus on close.

The restricted Windows test environment denied Playwright’s process-tree shutdown. The test server was stopped separately after the seven tests completed, and the runner exited with code 0.

Backend Development verification and live Vercel verification are blocked pending the actual API contract and deployment. Browser verification covers Chromium. Accessibility verification covers keyboard, semantics, labels, and responsive overflow checks in the exercised flows.
