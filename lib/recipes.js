import { ObjectId } from "mongodb";
import { recipesCollection } from "./mongodb";

const collation = { locale: "en", strength: 2 }; // case-insensitive sorting

export const toLines = (v) =>
  (Array.isArray(v) ? v : String(v ?? "").split("\n")).map((s) => String(s).trim()).filter(Boolean);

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
  };
}

const serialize = ({ _id, updatedAt, ...rest }) => ({ _id: _id.toString(), ...rest });

export const isValidId = (id) => ObjectId.isValid(id);

export function isAuthorized(req) {
  const pw = process.env.ADMIN_PASSWORD;
  return !pw || req.headers.get("x-admin-password") === pw;
}

// --- "Made X times" searching ---------------------------------------------------
// Typed in the search box:  made:0   made:>2   made:>=1   made:<3   (a missing count counts as 0)
// Or from the filter chips: ?made=0 (never made), ?made=1+ (made at least once), ?made=3+
export function parseMadeQuery(q) {
  const m = /\bmade:\s*(>=|<=|>|<|=)?\s*(\d+)/i.exec(q);
  if (!m) return { text: q.trim(), made: null };
  return { text: q.replace(m[0], " ").replace(/\s+/g, " ").trim(), made: { op: m[1] || "=", n: Number(m[2]) } };
}

export function parseMadeParam(v) {
  const m = /^(\d+)(\+)?$/.exec(v || "");
  return m ? { op: m[2] ? ">=" : "=", n: Number(m[1]) } : null;
}

function madeCondition({ op, n }) {
  switch (op) {
    case ">": return { madeCount: { $gt: n } };
    case ">=": return n <= 0 ? {} : { madeCount: { $gte: n } };
    case "<": return n <= 0 ? { madeCount: { $lt: 0 } } : { madeCount: { $not: { $gte: n } } };
    case "<=": return { madeCount: { $not: { $gt: n } } };
    default: return n === 0 ? { madeCount: { $not: { $gt: 0 } } } : { madeCount: n };
  }
}

export async function listRecipes({ q = "", category = "", made = "" } = {}) {
  const col = await recipesCollection();
  const typed = parseMadeQuery(q);
  const conditions = [];
  if (category) conditions.push({ category });
  for (const f of [typed.made, parseMadeParam(made)]) if (f) conditions.push(madeCondition(f));
  if (typed.text) {
    const rx = new RegExp(typed.text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    conditions.push({ $or: [{ title: rx }, { tag: rx }, { ingredients: rx }] });
  }
  const filter = conditions.length ? { $and: conditions } : {};
  const docs = await col.find(filter, { collation }).sort({ title: 1 }).toArray();
  return docs.map(serialize);
}

export async function setMadeCount(id, n) {
  const col = await recipesCollection();
  const res = await col.updateOne({ _id: new ObjectId(id) }, { $set: { madeCount: n } });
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
