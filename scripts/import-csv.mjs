// Imports recipes from a CSV file into MongoDB.
//
//   npm run import-csv -- recipes.csv --dry-run    show how the file maps, change nothing
//   npm run import-csv -- recipes.csv              import (upserts by title, so re-running is safe)
//   npm run import-csv -- recipes.csv --delimiter ";"      other separators (use "tab" for tab-separated)
//
// The first row must be column headers. Column names are mapped in scripts/lib/map-row.mjs.
import { readFile } from "node:fs/promises";
import { parse } from "csv-parse/sync";
import { MongoClient } from "mongodb";
import { COLUMNS, toRecipe } from "./lib/map-row.mjs";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const di = args.indexOf("--delimiter");
let delimiter = di >= 0 ? args[di + 1] : ",";
if (delimiter === "tab") delimiter = "\t";
const file = args.find((a, i) => !a.startsWith("--") && (di < 0 || i !== di + 1));
if (!file) {
  console.error('Usage: npm run import-csv -- path/to/recipes.csv [--dry-run] [--delimiter ";"]');
  process.exit(1);
}

const rows = parse(await readFile(file, "utf8"), {
  columns: true,
  bom: true,
  delimiter,
  skip_empty_lines: true,
  relax_quotes: true,
  relax_column_count: true,
});
console.log(`Read ${rows.length} row(s) from ${file}${dryRun ? " (dry run)" : ""}`);
if (rows.length) console.log(`Columns found: ${Object.keys(rows[0]).join(", ")}`);

const recipes = rows.map(toRecipe);
const valid = recipes.filter((r) => r.title);
if (valid.length !== recipes.length) console.log(`Skipping ${recipes.length - valid.length} row(s) with no title`);

if (dryRun) {
  console.log("\nFirst mapped recipe:\n", JSON.stringify(valid[0], null, 2));
  const empty = Object.keys(COLUMNS).filter((f) => valid.every((r) => !r[f] || r[f].length === 0));
  if (empty.length) console.log(`\nFields empty for EVERY row (check the COLUMNS mapping): ${empty.join(", ")}`);
  process.exit(0);
}

const client = await new MongoClient(process.env.MONGODB_URI).connect();
const col = client.db(process.env.MONGODB_DB || "klingenberg_recipes").collection("recipes");
await col.createIndex({ title: 1 });
for (const r of valid) {
  await col.updateOne({ title: r.title }, { $set: { ...r, updatedAt: new Date() } }, { upsert: true });
}
console.log(`Imported ${valid.length} recipe(s) into MongoDB.`);
await client.close();
