import { GridFSBucket, ObjectId } from "mongodb";
import { getDb } from "./mongodb";

export const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const MAX_BYTES = 5 * 1024 * 1024;

export async function imageBucket() {
  return new GridFSBucket(await getDb(), { bucketName: "images" });
}

// Only photos uploaded through this app look like /api/images/<24 hex chars>
const ownedId = (v) => /^\/api\/images\/([a-f0-9]{24})$/.exec(v || "")?.[1] ?? null;

export async function removeImage(value) {
  const id = ownedId(value);
  if (!id) return;
  try {
    await (await imageBucket()).delete(new ObjectId(id));
  } catch {
    /* already gone */
  }
}
