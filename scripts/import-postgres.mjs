// Copies recipes from your old PostgreSQL database into MongoDB.
//
//   npm run import-postgres -- --inspect     list the tables/columns in the Postgres database
//   npm run import-postgres -- --dry-run     show how rows would be mapped, change nothing
//   npm run import-postgres                  import (upserts by title, so re-running is safe)
//
// Needs DATABASE_URL (Postgres) and MONGODB_URI in .env.local.
// Column names are mapped in scripts/lib/map-row.mjs.
// If your recipes aren't in a single table called "recipes", set PG_QUERY, or edit QUERY below.
import { MongoClient } from "mongodb";
import pg from "pg";
import { COLUMNS, toRecipe } from "./lib/map-row.mjs";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const inspect = args.includes("--inspect");

const QUERY = process.env.PG_QUERY || "SELECT * FROM recipes";
// If ingredients/directions live in their own tables, join them into one text column per recipe, e.g.
//   SELECT r.*,
//     (SELECT string_agg(i.text, E'\n' ORDER BY i.position) FROM ingredients i WHERE i.recipe_id = r.id) AS ingredients,
//     (SELECT string_agg(d.text, E'\n' ORDER BY d.position) FROM directions d WHERE d.recipe_id = r.id) AS directions
//   FROM recipes r

const source = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PGSSL === "true" ? { rejectUnauthorized: false } : undefined,
});
await source.connect();

if (inspect) {
  const { rows } = await source.query(
    `SELECT table_schema, table_name, column_name, data_type FROM information_schema.columns
     WHERE table_schema NOT IN ('pg_catalog', 'information_schema') ORDER BY 1, 2, ordinal_position`
  );
  let last = "";
  for (const r of rows) {
    const t = `${r.table_schema}.${r.table_name}`;
    if (t !== last) { console.log(`\n${t}`); last = t; }
    console.log(`  ${r.column_name}  (${r.data_type})`);
  }
  await source.end();
  process.exit(0);
}

const { rows } = await source.query(QUERY);
await source.end();
console.log(`Read ${rows.length} row(s) from Postgres${dryRun ? " (dry run)" : ""}`);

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
