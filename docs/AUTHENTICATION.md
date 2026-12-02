# Authentication

Local mock login requests a profile and creates a five-minute challenge. The displayed six-digit sample code has a five-attempt limit. Completing the challenge invalidates it and creates a one-hour HttpOnly SameSite=Strict session cookie. Logout revokes the server session. Mock challenge and session records are process-local.

The dashboard requires a validated session on the server. Direct API access checks the session again and applies the operation permission. Owner and Analyst fixtures exercise different permission sets.

Live login is blocked until the actual identity fields, session cookie, CSRF flow, MFA challenge, recovery or step-up options, and permission contract are verified. Vercel does not accept mock login.
