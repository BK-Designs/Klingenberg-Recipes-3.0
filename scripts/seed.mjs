// Usage: npm run seed            (loads data/recipes.seed.json)
//        npm run seed -- my.json (any JSON array of recipes)
import { readFile } from "node:fs/promises";
import { MongoClient } from "mongodb";

const file = process.argv[2] || "data/recipes.seed.json";
const recipes = JSON.parse(await readFile(file, "utf8"));

const client = await new MongoClient(process.env.MONGODB_URI).connect();
const col = client.db(process.env.MONGODB_DB || "klingenberg_recipes").collection("recipes");

await col.createIndex({ title: 1 });
for (const r of recipes) {
  await col.updateOne({ title: r.title }, { $set: { ...r, updatedAt: new Date() } }, { upsert: true });
}
console.log(`Seeded ${recipes.length} recipes from ${file}`);
await client.close();
