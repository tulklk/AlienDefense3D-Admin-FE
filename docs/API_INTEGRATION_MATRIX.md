# API integration matrix

All adapter paths below are relative to `/api/admin`. The permission column lists the local mock capabilities. Backend endpoints, HTTP methods, and live permissions require OpenAPI and remain **BLOCKED**.

| Page or workflow                      | Local adapter path                            | Method                      | Mock permission and capability                   | Status    |
| ------------------------------------- | --------------------------------------------- | --------------------------- | ------------------------------------------------ | --------- |
| Login and MFA                         | `auth/login`, `auth/mfa`                      | POST                        | Local profile and one-time challenge             | MOCK ONLY |
| Session / logout                      | `auth/session`, `auth/logout`                 | GET / POST                  | Verified mock session, CSRF on logout            | MOCK ONLY |
| Overview                              | `overview`                                    | GET                         | overview                                         | MOCK ONLY |
| Players / detail                      | `players/:id`                                 | GET                         | players, exact lookup                            | MOCK ONLY |
| Mail overview / sent / scheduled      | `mail/summary`, `mail/:box[/:id]`             | GET                         | mail, publication records                        | MOCK ONLY |
| Compose / visual preview              | `mail/validate`                               | POST                        | compose, recipient and catalog validation        | MOCK ONLY |
| Publish / status                      | `mail/publish`, `mail/operations/:id`         | POST / GET                  | publish, idempotency, high-value acknowledgement | MOCK ONLY |
| Drafts / templates                    | `mail/:box[/:id]`                             | GET / POST / PATCH / DELETE | drafts or templates, revision check              | MOCK ONLY |
| Scheduled cancellation                | `mail/scheduled/:id`                          | PATCH                       | mail and schedule, revision check                | MOCK ONLY |
| Wallet overview / reconciliation      | `reconciliation/:id`                          | GET                         | economy UI, reconciliation read                  | MOCK ONLY |
| Transactions                          | `records/transactions[/:id]`                  | GET                         | transactions, ledger fixtures                    | MOCK ONLY |
| LiveOps / events / seasons / rankings | `records/:section[/:id]`                      | GET                         | Section-specific permission, read only           | MOCK ONLY |
| Support                               | `records/support[/:id]`                       | GET                         | support, fixture details and compose link        | MOCK ONLY |
| Admin users / roles                   | `records/admins[/:id]`, `records/roles[/:id]` | GET                         | admins or roles, read only                       | MOCK ONLY |
| Audit / health                        | `records/audit[/:id]`, `records/health`       | GET                         | audit or health, read only                       | MOCK ONLY |
| Settings                              | `auth/session`                                | GET                         | settings, profile and environment display        | MOCK ONLY |

Required backend capabilities include authentication and MFA/recovery, session refresh and revocation, exact player lookup, environment and resource authority, mail preview/publish and status, versioned draft/template CRUD, scheduler and cancellation, delivery/read/claim records, ledger and reconciliation, LiveOps and leaderboards, support operations, admin account management, RBAC, audit, and dependency health. CSV export and other optional mutations require verified capabilities and permission.
