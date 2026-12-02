import { access, mkdir } from "node:fs/promises";
import openapiTS, { astToString } from "openapi-typescript";
import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const candidates = process.argv[2] ? [process.argv[2]] : ["docs/openapi.json", "docs/openapi.yaml"];
for (const path of candidates) {
  try {
    await access(path);
  } catch {
    continue;
  }
  const schema = await openapiTS(pathToFileURL(resolve(path)));
  await mkdir("src/types/generated", { recursive: true });
  await writeFile("src/types/generated/admin-api.ts", astToString(schema));
  console.log("Generated src/types/generated/admin-api.ts");
  process.exit(0);
}
console.error("Import the backend OpenAPI contract into docs/openapi.json or pass its path.");
process.exitCode = 1;
