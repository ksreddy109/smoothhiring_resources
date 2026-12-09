#!/usr/bin/env node
/**
 * Ensures policy hub links resolve to slugs that exist in the static export.
 * Run after build: node tools/verify-policy-slugs.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "../apps/resources/out/resources/policy-templates");

// Spot-check: hub uses resolveListLabelToPolicySlug; export must include those paths.
const required = [
  "employee-pto-and-vacation-request-policy",
  "employee-payroll-advance-policy-template",
  "unlimited-vacation-policy-template",
  "employee-remote-work-policy-template",
];

const missing = required.filter(
  (slug) => !fs.existsSync(path.join(outDir, slug, "index.html"))
);

if (missing.length) {
  console.error("Missing policy template pages in out/:");
  for (const s of missing) console.error(`  - ${s}`);
  process.exit(1);
}

const legacy = required
  .map((s) => `${s}-template`)
  .filter((slug) => fs.existsSync(path.join(outDir, slug, "index.html")));

if (legacy.length) {
  console.error("Legacy -template slugs still exported (should use canonical slugs only):");
  for (const s of legacy) console.error(`  - ${s}`);
  process.exit(1);
}

console.log(`OK: ${required.length} canonical policy template paths exist in static export.`);
