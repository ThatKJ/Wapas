// Build the browser copy of the engine from the exact TypeScript source.
// Node's own type stripper is used, so there is no second implementation to drift.
import { stripTypeScriptTypes } from "node:module";
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "web", "engine");
mkdirSync(outDir, { recursive: true });
for (const name of ["types", "index", "bank_reply", "workspace", "guide", "scam_check"]) {
  const source = readFileSync(join(root, "engine", "src", `${name}.ts`), "utf8");
  const js = stripTypeScriptTypes(source, { mode: "strip" })
    .replaceAll(/(from\s+["']\.\/[\w-]+)\.ts(["'])/g, "$1.js$2");
  writeFileSync(join(outDir, `${name}.js`), js);
}
mkdirSync(join(root, "web", "rules"), { recursive: true });
copyFileSync(join(root, "engine", "rules", "packs.json"), join(root, "web", "rules", "packs.json"));
mkdirSync(join(root, "web", "fixtures"), { recursive: true });
copyFileSync(join(root, "engine", "test", "fixtures", "cases.json"), join(root, "web", "fixtures", "cases.json"));
// Lambda cannot read ../engine, so ship the same rules file inside the package.
mkdirSync(join(root, "backend", "rules"), { recursive: true });
copyFileSync(join(root, "engine", "rules", "packs.json"), join(root, "backend", "rules", "packs.json"));
console.log("built web/engine/index.js, web/engine/bank_reply.js, web/rules/packs.json, web/fixtures/cases.json and backend/rules/packs.json");
