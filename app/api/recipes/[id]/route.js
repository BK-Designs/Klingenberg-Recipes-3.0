import { NextResponse } from "next/server";
import { removeImage } from "@/lib/images";
import { cleanRecipe, deleteRecipe, getRecipe, isAuthorized, isValidId, MAX_NOTES, setNotes, updateRecipe } from "@/lib/recipes";

const notFound = () => NextResponse.json({ error: "Recipe not found." }, { status: 404 });
const denied = () => NextResponse.json({ error: "Wrong or missing password." }, { status: 401 });

export async function GET(_req, { params }) {
  const { id } = await params;
  const recipe = await getRecipe(id);
  return recipe ? NextResponse.json(recipe) : notFound();
}

export async function PUT(req, { params }) {
  const { id } = await params;
  if (!isAuthorized(req)) return denied();
  if (!isValidId(id)) return notFound();
  const data = cleanRecipe(await req.json());
  if (!data.title) return NextResponse.json({ error: "A recipe needs a title." }, { status: 400 });
  const before = await getRecipe(id);
  if (!(await updateRecipe(id, data))) return notFound();
  if (before?.image && before.image !== data.image) await removeImage(before.image);
  return NextResponse.json({ _id: id });
}

export async function DELETE(req, { params }) {
  const { id } = await params;
  if (!isAuthorized(req)) return denied();
  if (!isValidId(id)) return notFound();
  const before = await getRecipe(id);
  if (!(await deleteRecipe(id))) return notFound();
  if (before?.image) await removeImage(before.image);
  return NextResponse.json({ ok: true });
}

// Inline notes editing on the recipe page. Follows the same edit password as other changes.
export async function PATCH(req, { params }) {
  const { id } = await params;
  if (!isAuthorized(req)) return denied();
  if (!isValidId(id)) return notFound();
  const { notes } = await req.json();
  if (typeof notes !== "string") return NextResponse.json({ error: "Notes must be text." }, { status: 400 });
  const clean = notes.replace(/\r\n/g, "\n").trim();
  if (clean.length > MAX_NOTES) return NextResponse.json({ error: `Notes are limited to ${MAX_NOTES} characters.` }, { status: 400 });
  return (await setNotes(id, clean)) ? NextResponse.json({ _id: id, notes: clean }) : notFound();
}
