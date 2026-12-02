import { existsSync } from "node:fs";
import { spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { delimiter, dirname, isAbsolute } from "node:path";

if (existsSync(".env.local")) process.loadEnvFile?.(".env.local");

let node = process.execPath;
if (!process.version.startsWith("v24.")) {
  const configuredNode = process.env.ADMIN_DEV_NODE;
  const version =
    configuredNode && isAbsolute(configuredNode)
      ? spawnSync(configuredNode, ["--version"], {
          encoding: "utf8",
          timeout: 5000,
          windowsHide: true,
        })
      : null;
  if (!configuredNode || version?.status !== 0 || !version.stdout.trim().startsWith("v24.")) {
    console.error(
      `This project needs Node.js 24.x for development. The terminal is using ${process.version}.`,
    );
    console.error(
      "Switch the terminal to Node.js 24.x or set ADMIN_DEV_NODE to its absolute executable path in .env.local.",
    );
    process.exit(1);
  }
  node = configuredNode;
  console.log(`Using Node.js ${version.stdout.trim()} for development.`);
}

process.env.PATH = [dirname(node), process.env.PATH].filter(Boolean).join(delimiter);
process.env.ADMIN_DATA_MODE ??= "mock";
const require = createRequire(import.meta.url);
const child = spawn(
  node,
  [
    require.resolve("next/dist/bin/next"),
    "dev",
    "--hostname",
    "127.0.0.1",
    ...process.argv.slice(2),
  ],
  { stdio: "inherit", env: process.env },
);
child.on("error", (error) => {
  console.error(`Could not start the development server: ${error.message}`);
  process.exitCode = 1;
});
child.on("exit", (code) => {
  process.exitCode = code ?? 1;
});
