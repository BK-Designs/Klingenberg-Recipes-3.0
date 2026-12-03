import { NextResponse } from "next/server";
import { cleanRecipe, createRecipe, isAuthorized, listRecipes } from "@/lib/recipes";

export async function GET(req) {
  const p = new URL(req.url).searchParams;
  const recipes = await listRecipes({ q: p.get("q") ?? "", category: p.get("category") ?? "", made: p.get("made") ?? "" });
  return NextResponse.json(recipes);
}

export async function POST(req) {
  if (!isAuthorized(req)) return NextResponse.json({ error: "Wrong or missing password." }, { status: 401 });
  const data = cleanRecipe(await req.json());
  if (!data.title) return NextResponse.json({ error: "A recipe needs a title." }, { status: 400 });
  const _id = await createRecipe(data);
  return NextResponse.json({ _id }, { status: 201 });
}
