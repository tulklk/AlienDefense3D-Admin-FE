# AlienDefense3D Galactic Command Admin

Next.js App Router frontend for AlienDefense3D administration. The current workspace operates in **local MOCK mode**. Live access requires the backend OpenAPI and verified Development authentication, permissions, and environment capabilities.

## Start on Windows

Use Node.js 24 LTS and npm.

```powershell
npm ci
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm run dev
```

If VS Code still uses an older Node.js version, add `ADMIN_DEV_NODE` to `.env.local` and set it to the absolute path of an installed Node.js 24 executable. The dev script checks that executable before starting Next.js.

Open http://127.0.0.1:3000/login. Select **Owner** to access all mock modules or **Analyst** to exercise restricted access. The mock MFA screen supplies the sample code. Use `SIM-1042` for server-authoritative balances, `SIM-2085` for pending reconciliation, and `SIM-3048` for local-only balances.

Mock sessions and their changes are held in the server process and reset on sign-out or server restart. Run the local server on loopback and use public sample IDs and text.

Choose **English** or **Tiếng Việt** from the globe menu on the sign-in screen or dashboard. The same setting is available under **Settings → Language**. The browser keeps the choice through reloads and sign-out.

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium --only-shell
npm run test:e2e
```

Use `npm start` to serve a production build. The runtime defaults to live access disabled unless mock mode is explicitly set locally. Vercel deployments disable mock sessions.

## Project

- `src/app` contains the App Router layouts, management routes, and same-origin admin API.
- `src/features` contains auth, dashboard, players, mail, record-management, and settings UI.
- `src/components` contains the shell, shadcn-style Radix primitives, and TanStack tables.
- `src/lib/api` contains the browser adapter, mock transport, fixtures, and live proxy registry.
- `tests` and `e2e` contain unit and browser tests.
- `public/branding/ufo.svg` is an original placeholder that can be replaced with official artwork.

See [architecture](docs/ARCHITECTURE.md), [design system](docs/DESIGN_SYSTEM.md), [integration matrix](docs/API_INTEGRATION_MATRIX.md), [tests](docs/TEST_REPORT.md), and [Vercel deployment preparation](docs/DEPLOY_VERCEL.md).
