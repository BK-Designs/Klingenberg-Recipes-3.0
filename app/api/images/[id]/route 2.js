import { Readable } from "node:stream";
import { ObjectId } from "mongodb";
import { imageBucket } from "@/lib/images";

export async function GET(_req, { params }) {
  const { id } = await params;
  if (!ObjectId.isValid(id)) return new Response("Not found", { status: 404 });

  const bucket = await imageBucket();
  const [file] = await bucket.find({ _id: new ObjectId(id) }).toArray();
  if (!file) return new Response("Not found", { status: 404 });

  return new Response(Readable.toWeb(bucket.openDownloadStream(file._id)), {
    headers: {
      "Content-Type": file.metadata?.contentType || "application/octet-stream",
      "Content-Length": String(file.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
