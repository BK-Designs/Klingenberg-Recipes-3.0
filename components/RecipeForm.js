"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CameraIcon } from "./Icons";
import SearchableSelect from "./SearchableSelect";

// Shrink big phone photos in the browser (max 1600px, JPEG) before uploading
async function shrink(file) {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return await new Promise((res) => canvas.toBlob((b) => res(b || file), "image/jpeg", 0.85));
  } catch {
    return file;
  }
}

function savedPreview(image) {
  if (!image) return "";
  if (/^https?:\/\//.test(image) || image.startsWith("/")) return image;
  return (process.env.NEXT_PUBLIC_IMAGE_BASE || "") + image;
}

export default function RecipeForm({ recipe, categories = [] }) {
  const router = useRouter();
  const editing = Boolean(recipe?._id);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [image, setImage] = useState(recipe?.image ?? "");
  const [category, setCategory] = useState(recipe?.category ?? "");
  const [position, setPosition] = useState(recipe?.imagePosition ?? 50);
  const [ratio, setRatio] = useState(null); // width / height of the photo being shown
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (!file) return setPreview("");
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const shown = preview || savedPreview(image);
  const ingredientsRef = useRef(null);
  const directionsRef = useRef(null);

  // Inserts a "# " section-heading line at the cursor and puts the caret after it
  function addHeading(ref) {
    const el = ref.current;
    if (!el) return;
    const pos = el.selectionStart ?? el.value.length;
    const before = el.value.slice(0, pos);
    const after = el.value.slice(pos);
    const lead = before === "" || before.endsWith("\n") ? "" : "\n";
    const trail = after === "" || after.startsWith("\n") ? "" : "\n";
    el.value = `${before}${lead}# ${trail}${after}`;
    const caret = before.length + lead.length + 2;
    el.focus();
    el.setSelectionRange(caret, caret);
  }

  const call = (url, method, body) =>
    fetch(url, {
      method,
      headers: { "Content-Type": "application/json", "x-admin-password": password },
      body: body && JSON.stringify(body),
    });

  function pickFile(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) return setError("Choose an image file.");
    setError("");
    setPosition(50);
    setFile(f);
  }

  function removePhoto() {
    setFile(null);
    setImage("");
  }

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    data.image = image;
    data.imagePosition = position;
    // Reuse an existing category's spelling ("desserts" -> "Desserts") so we don't create near-duplicates
    const typed = category.trim();
    data.category = categories.find((c) => c.toLowerCase() === typed.toLowerCase()) ?? typed;

    if (file) {
      const body = new FormData();
      body.append("file", await shrink(file), "photo.jpg");
      const up = await fetch("/api/images", { method: "POST", headers: { "x-admin-password": password }, body });
      const upJson = await up.json();
      if (!up.ok) { setError(upJson.error || "Could not upload the photo."); setBusy(false); return; }
      data.image = upJson.image;
    }

    const res = editing ? await call(`/api/recipes/${recipe._id}`, "PUT", data) : await call("/api/recipes", "POST", data);
    const json = await res.json();
    if (!res.ok) { setError(json.error || "Could not save the recipe."); setBusy(false); return; }
    router.push(`/recipes/${json._id}`);
    router.refresh();
  }

  async function onDelete() {
    if (!confirm(`Delete "${recipe.title}"? This can't be undone.`)) return;
    setBusy(true);
    const res = await call(`/api/recipes/${recipe._id}`, "DELETE");
    if (!res.ok) { setError((await res.json()).error || "Could not delete the recipe."); setBusy(false); return; }
    router.push("/");
    router.refresh();
  }

  const v = (k) => recipe?.[k] ?? "";
  return (
    <form className="editor" onSubmit={onSubmit}>
      <aside className="tip">
        <p>Use “Add section heading” to split ingredients or steps into parts, like Sauce or Topping. A section heading is a line that starts with #.</p>
      </aside>

      <label className="field">
        <span className="label">Recipe title</span>
        <input className="title-input" name="title" defaultValue={v("title")} placeholder="e.g. Banana Bread With Pecans" required />
      </label>

      <div className="field">
        <span className="label">Photo</span>
        <label className={`uploader ${shown ? "has-image" : ""}`}>
          {shown && (
            <img
              className="uploader-img"
              src={shown}
              alt="Selected recipe photo"
              style={{ objectPosition: `${position}% ${position}%` }}
              onLoad={(e) => setRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)}
            />
          )}
          <span className="uploader-cta">
            <CameraIcon width={28} height={28} />
            <span className="label">{shown ? "Change photo" : "Add a photo"}</span>
          </span>
          <input type="file" accept="image/*" onChange={pickFile} />
        </label>
        {shown && <button type="button" className="link-btn" onClick={removePhoto}>Remove photo</button>}

        {shown && ratio && Math.abs(ratio - 16 / 9) > 0.04 && (
          <div className="position">
            <div className="position-head">
              <span className="label">Photo position</span>
              <button type="button" className="link-btn" onClick={() => setPosition(50)}>Center</button>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={position}
              onChange={(e) => setPosition(Number(e.target.value))}
              aria-label={ratio < 16 / 9 ? "Move the visible part of the photo up or down" : "Move the visible part of the photo left or right"}
            />
            <div className="position-ends">
              <span>{ratio < 16 / 9 ? "Top" : "Left"}</span>
              <span>{ratio < 16 / 9 ? "Bottom" : "Right"}</span>
            </div>
            <p className="hint">The preview above is what the recipe banner shows. Drag to choose which part of the photo is visible.</p>
          </div>
        )}
      </div>

      <div className="field">
        <span className="label" id="category-label">Category</span>

        <div className="only-mobile">
          <SearchableSelect
            label="Category"
            options={categories}
            value={category}
            onChange={setCategory}
            allowCustom
            allOption="No category"
            placeholder="Choose or add a category"
            searchPlaceholder="Search or type a new category"
          />
        </div>

        <div className="form-category only-desktop">
          <input
            id="category"
            name="category"
            aria-labelledby="category-label"
            list="category-options"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Pick one below or type a new category"
            autoComplete="off"
          />
          <datalist id="category-options">
            {categories.map((c) => <option key={c} value={c} />)}
          </datalist>
          {categories.length > 0 && (
            <div className="chips compact" role="group" aria-label="Existing categories">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`chip ${c.toLowerCase() === category.trim().toLowerCase() ? "on" : ""}`}
                  aria-pressed={c.toLowerCase() === category.trim().toLowerCase()}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid-2">
        <label className="field"><span className="label">Tag</span><input name="tag" defaultValue={v("tag")} placeholder="Cookie" /></label>
        <label className="field"><span className="label">Cook time</span><input name="cookTime" defaultValue={v("cookTime")} placeholder="30 minutes" /></label>
        <label className="field"><span className="label">Yields</span><input name="servings" defaultValue={v("servings")} placeholder="4 servings" /></label>
      </div>

      <div className="field">
        <div className="field-head">
          <label htmlFor="ingredients" className="label">Ingredients</label>
          <button type="button" className="link-btn" onClick={() => addHeading(ingredientsRef)}>+ Add section heading</button>
        </div>
        <textarea id="ingredients" ref={ingredientsRef} name="ingredients" rows={10} defaultValue={(recipe?.ingredients ?? []).join("\n")} placeholder="One ingredient per line" />
      </div>
      <div className="field">
        <div className="field-head">
          <label htmlFor="directions" className="label">Preparation</label>
          <button type="button" className="link-btn" onClick={() => addHeading(directionsRef)}>+ Add section heading</button>
        </div>
        <textarea id="directions" ref={directionsRef} name="directions" rows={10} defaultValue={(recipe?.directions ?? []).join("\n")} placeholder="One step per line" />
      </div>

      <label className="field"><span className="label">Source link</span><input name="sourceUrl" type="url" defaultValue={v("sourceUrl")} /></label>

      <label className="field">
        <span className="label">Edit password (only if the site has one)</span>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="off" />
      </label>

      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions">
        <button className="btn solid" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Add recipe"}</button>
        {editing && <button type="button" className="btn outline danger" onClick={onDelete} disabled={busy}>Delete recipe</button>}
      </div>
    </form>
  );
}
