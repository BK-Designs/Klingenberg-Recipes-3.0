import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not set. Copy .env.example to .env.local.");

// Reuse one connection across hot reloads in dev
const clientPromise = (globalThis._mongoClient ??= new MongoClient(uri).connect());

export async function getDb() {
  const client = await clientPromise;
  return client.db(process.env.MONGODB_DB || "klingenberg_recipes");
}

export async function recipesCollection() {
  return (await getDb()).collection("recipes");
}
