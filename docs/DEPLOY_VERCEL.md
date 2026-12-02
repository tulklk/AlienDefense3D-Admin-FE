# Vercel deployment preparation

1. Create a private frontend repository in GitHub and publish the reviewed source from your own account.
2. Import the private repository in Vercel. Select Next.js, the repository root, Node.js 24.x, and `npm ci` for dependency installation. The normal build command is `npm run build`. Use the Next.js server runtime and Vercel Deployment Protection as appropriate for internal access.
3. Set `ADMIN_DATA_MODE=live` and the exact HTTPS `APP_ORIGIN` per environment. Add the backend origin and gateway secret as server-side configuration only after the contract is reviewed.
4. Keep Preview isolated. Vercel builds can serve the locked sign-in page while the live integration is incomplete. Verify a protected Development deployment with the real auth and permission contract before enabling administrative operations.
5. Confirm CSP, no-store, HTTPS cookies, CSRF, expiry, permission failures, and separation from Production UGS using the actual deployment.

There is no Vercel deployment for this implementation. See the [official Next.js deployment guide](https://nextjs.org/docs/app/getting-started/deploying).
