import { ObjectId } from "mongodb";
import { recipesCollection } from "./mongodb";

const collation = { locale: "en", strength: 2 }; // case-insensitive sorting

export const toLines = (v) =>
  (Array.isArray(v) ? v : String(v ?? "").split("\n")).map((s) => String(s).trim()).filter(Boolean);

// Where the 16:9 banner crop is centred on the photo: 0 = top/left, 50 = centre, 100 = bottom/right
function clampPosition(v) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : 50;
}

export function cleanRecipe(body) {
  const s = (k) => String(body[k] ?? "").trim();
  return {
    title: s("title"),
    category: s("category"),
    tag: s("tag"),
    cookTime: s("cookTime"),
    servings: s("servings"),
    ingredients: toLines(body.ingredients),
    directions: toLines(body.directions),
    sourceUrl: s("sourceUrl"),
    image: s("image"),
    imagePosition: clampPosition(body.imagePosition),
  };
}

const serialize = ({ _id, updatedAt, ...rest }) => ({ _id: _id.toString(), ...rest });

export const isValidId = (id) => ObjectId.isValid(id);

export function isAuthorized(req) {
  const pw = process.env.ADMIN_PASSWORD;
  return !pw || req.headers.get("x-admin-password") === pw;
}

export async function listRecipes({ q = "", category = "" } = {}) {
  const col = await recipesCollection();
  const filter = {};
  if (category) filter.category = category;
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: rx }, { tag: rx }, { ingredients: rx }];
  }
  const docs = await col.find(filter, { collation }).sort({ title: 1 }).toArray();
  return docs.map(serialize);
}

export const MAX_NOTES = 10000;

export async function setNotes(id, notes) {
  const col = await recipesCollection();
  const res = await col.updateOne({ _id: new ObjectId(id) }, { $set: { notes } });
  return res.matchedCount > 0;
}

export async function listCategories() {
  const col = await recipesCollection();
  return (await col.distinct("category")).filter(Boolean).sort();
}

export async function getRecipe(id) {
  if (!isValidId(id)) return null;
  const col = await recipesCollection();
  const doc = await col.findOne({ _id: new ObjectId(id) });
  return doc ? serialize(doc) : null;
}

export async function createRecipe(data) {
  const col = await recipesCollection();
  const res = await col.insertOne({ ...data, updatedAt: new Date() });
  return res.insertedId.toString();
}

export async function updateRecipe(id, data) {
  const col = await recipesCollection();
  const res = await col.updateOne({ _id: new ObjectId(id) }, { $set: { ...data, updatedAt: new Date() } });
  return res.matchedCount > 0;
}

export async function deleteRecipe(id) {
  const col = await recipesCollection();
  const res = await col.deleteOne({ _id: new ObjectId(id) });
  return res.deletedCount > 0;
}

export function imageUrl(image) {
  if (!image) return "";
  if (/^https?:\/\//.test(image) || image.startsWith("/")) return image;
  const base = process.env.NEXT_PUBLIC_IMAGE_BASE || "";
  return base ? base + image : "";
}
