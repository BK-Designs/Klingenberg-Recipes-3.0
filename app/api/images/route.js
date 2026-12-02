import { NextResponse } from "next/server";
import { ALLOWED_TYPES, MAX_BYTES, imageBucket } from "@/lib/images";
import { isAuthorized } from "@/lib/recipes";

export async function POST(req) {
  if (!isAuthorized(req)) return NextResponse.json({ error: "Wrong or missing password." }, { status: 401 });

  const file = (await req.formData()).get("file");
  if (!file || typeof file === "string") return NextResponse.json({ error: "No photo was attached." }, { status: 400 });
  if (!ALLOWED_TYPES.includes(file.type))
    return NextResponse.json({ error: "Use a JPEG, PNG, WebP or GIF photo." }, { status: 415 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "That photo is over 5 MB." }, { status: 413 });

  const bytes = Buffer.from(await file.arrayBuffer());
  const bucket = await imageBucket();
  const id = await new Promise((resolve, reject) => {
    const up = bucket.openUploadStream("recipe-photo", { metadata: { contentType: file.type } });
    up.on("error", reject);
    up.on("finish", () => resolve(up.id));
    up.end(bytes);
  });
  return NextResponse.json({ image: `/api/images/${id}` }, { status: 201 });
}
