import { NextResponse } from "next/server";
import { removeImage } from "@/lib/images";
import { cleanRecipe, deleteRecipe, getRecipe, isAuthorized, isValidId, setMadeCount, updateRecipe } from "@/lib/recipes";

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

// Lightweight update for the "Made X times" counter. It does not need the edit password.
export async function PATCH(req, { params }) {
  const { id } = await params;
  if (!isValidId(id)) return notFound();
  const n = Number((await req.json()).madeCount);
  if (!Number.isInteger(n) || n < 0 || n > 9999)
    return NextResponse.json({ error: "Made count must be a whole number from 0 to 9999." }, { status: 400 });
  return (await setMadeCount(id, n)) ? NextResponse.json({ _id: id, madeCount: n }) : notFound();
}
