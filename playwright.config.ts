import { defineConfig } from "@playwright/test";
const port = Number(process.env.PLAYWRIGHT_PORT ?? 3100);
const origin = "http://127.0.0.1:" + port;
const serverMode = process.env.PLAYWRIGHT_PRODUCTION === "1" ? "start" : "dev";
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 60000,
  reporter: "list",
  use: {
    baseURL: origin,
    headless: true,
    viewport: { width: 1440, height: 900 },
    trace: "retain-on-failure",
  },
  webServer: {
    command:
      "node node_modules/next/dist/bin/next " + serverMode + " --hostname 127.0.0.1 --port " + port,
    url: origin + "/login",
    timeout: 120000,
    reuseExistingServer: false,
    env: { ADMIN_DATA_MODE: "mock", APP_ORIGIN: origin },
  },
});
