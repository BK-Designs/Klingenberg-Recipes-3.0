// Shared by import-postgres.mjs and import-csv.mjs: turns one source row into a recipe document.
// Edit COLUMNS if your column names differ.

// ---- Column mapping: first matching column name (case-insensitive) wins. Edit to fit your schema.
export const COLUMNS = {
  legacyId: ["RecipeID", "id"],
  title: ["title", "name", "recipe_name", "recipe"],
  category: ["category", "categories", "course", "type"],
  tag: ["tag", "tags", "subcategory"],
  cookTime: ["cook_time", "cooktime", "time", "total_time", "duration"],
servings: ["servings", "servingssize", "serves", "yield", "yields", "serving_size"],
  ingredients: ["ingredients", "ingredient_list"],
  directions: ["directions", "instructions", "steps", "method", "preparation"],
  sourceUrl: ["source_url", "sourceurl", "source", "url", "link"],
  image: ["image", "image_file", "image_filename", "image_url", "photo", "picture", "filename","pic"]
};

export const pick = (row, names) => {
  const keys = Object.keys(row);
  for (const n of names) {
    const k = keys.find((key) => key.toLowerCase() === n.toLowerCase());
    if (k !== undefined && row[k] != null && row[k] !== "" && row[k] !== "\\N") return row[k];
  }
  return undefined;
};

const decode = (s) =>
  s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'");

export function toLines(v) {
  if (v == null) return [];
  if (Array.isArray(v)) return v.flatMap(toLines);
  if (typeof v === "object") return toLines(Object.values(v));
  const s = String(v).trim();
  if (s.startsWith("{") && s.endsWith("}")) {
    const items = [...s.slice(1, -1).matchAll(/"((?:[^"\\]|\\.)*)"|([^,]+)/g)].map((m) => (m[1] ?? m[2]).replace(/\\(.)/g, "$1"));
    return toLines(items);
  }
  if (s.startsWith("[")) {
    try { return toLines(JSON.parse(s)); } catch { /* plain text */ }
  }
  return decode(s.replace(/<\s*br\s*\/?>|<\/(li|p|div)>/gi, "\n").replace(/<[^>]+>/g, ""))
    .split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
}

export const toText = (v, unit) => {
  if (v == null) return "";
  if (Array.isArray(v)) return v.join(", ");
  if (typeof v === "number" && unit) return `${v} ${unit}`;
  return decode(String(v).trim());
};

export function toRecipe(row) {
  const get = (field) => pick(row, COLUMNS[field]);
  return {
    title: toText(get("title")),
    category: toText(get("category")),
    tag: toText(get("tag")),
    cookTime: toText(get("cookTime"), "minutes"),
    servings: toText(get("servings"), "servings"),
    ingredients: toLines(get("ingredients")),
    directions: toLines(get("directions")),
    sourceUrl: toText(get("sourceUrl")),
    image: toText(get("image")),
    legacyId: get("legacyId") ?? null,
  };
}
