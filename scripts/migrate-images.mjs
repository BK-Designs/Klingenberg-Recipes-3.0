// Copies recipe photos into MongoDB (GridFS) and points each recipe at the stored copy.
//
//   npm run migrate-images -- --dry-run          preview, change nothing
//   npm run migrate-images                       download from NEXT_PUBLIC_IMAGE_BASE (your live site)
//   npm run migrate-images -- --dir ./img        read from a local folder of photos instead
//   npm run migrate-images -- --base https://example.com/img/   override the download base URL
//
// Safe to re-run: recipes already pointing at /api/images/... are skipped.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { GridFSBucket, MongoClient } from "mongodb";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const value = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);

const dryRun = flag("--dry-run");
const dir = value("--dir");
const base = value("--base") ?? process.env.NEXT_PUBLIC_IMAGE_BASE ?? "";

const TYPES = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif" };
const typeFor = (name, header) => TYPES[path.extname(name.split("?")[0]).toLowerCase()] ?? (header || "").split(";")[0];

async function load(image) {
  if (/^https?:\/\//.test(image)) {
    const res = await fetch(image);
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${image}`);
    return { bytes: Buffer.from(await res.arrayBuffer()), type: typeFor(image, res.headers.get("content-type")) };
  }
  if (dir) {
    return { bytes: await readFile(path.join(dir, image)), type: typeFor(image) };
  }
  if (!base) throw new Error("No source: pass --dir <folder> or set NEXT_PUBLIC_IMAGE_BASE");
  const url = base + encodeURIComponent(image);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return { bytes: Buffer.from(await res.arrayBuffer()), type: typeFor(image, res.headers.get("content-type")) };
}

const client = await new MongoClient(process.env.MONGODB_URI).connect();
const db = client.db(process.env.MONGODB_DB || "klingenberg_recipes");
const recipes = db.collection("recipes");
const bucket = new GridFSBucket(db, { bucketName: "images" });

const todo = await recipes
  .find({ image: { $exists: true, $nin: ["", null], $not: /^\/api\/images\// } })
  .toArray();
console.log(`${todo.length} recipe(s) with photos to copy${dryRun ? " (dry run)" : ""}`);

const stored = new Map(); // same source file used by several recipes is stored once
let moved = 0, failed = 0;

for (const r of todo) {
  try {
    if (dryRun) { console.log(`  would copy  ${r.title}  <-  ${r.image}`); continue; }

    let url = stored.get(r.image);
    if (!url) {
      const { bytes, type } = await load(r.image);
      if (!Object.values(TYPES).includes(type)) throw new Error(`unsupported type "${type}"`);
      const id = await new Promise((resolve, reject) => {
        const up = bucket.openUploadStream(r.image, { metadata: { contentType: type } });
        up.on("error", reject);
        up.on("finish", () => resolve(up.id));
        up.end(bytes);
      });
      url = `/api/images/${id}`;
      stored.set(r.image, url);
    }
    await recipes.updateOne({ _id: r._id }, { $set: { image: url } });
    moved++;
    console.log(`  ok          ${r.title}`);
  } catch (err) {
    failed++;
    console.log(`  FAILED      ${r.title}  (${r.image}): ${err.message}`);
  }
}

if (!dryRun) console.log(`Done. ${moved} copied, ${failed} failed (failed recipes keep their old image value).`);
await client.close();
