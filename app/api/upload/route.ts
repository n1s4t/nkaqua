import { NextResponse } from "next/server";
import sharp from "sharp";
import { getAdminAccess } from "@/lib/admin";
import { isSameOrigin, validUploadLength, readBoundedBody, MAX_IMAGE_BYTES, MAX_UPLOAD_FILES } from "@/lib/security";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  const { supabase, user, isAdmin } = await getAdminAccess();
  if (!user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  if (!isAdmin) return NextResponse.json({ error: "Administrator access required" }, { status: 403 });
  if (!request.headers.get("content-type")?.startsWith("multipart/form-data;")) {
    return NextResponse.json({ error: "Expected multipart upload" }, { status: 415 });
  }
  if (!validUploadLength(request.headers.get("content-length"))) {
    return NextResponse.json({ error: "Upload must be smaller than 3 MB" }, { status: 413 });
  }
  const { data: allowed, error: quotaError } = await supabase.rpc("consume_admin_upload_quota");
  if (quotaError) return NextResponse.json({ error: "Upload service unavailable" }, { status: 503 });
  if (!allowed) return NextResponse.json({ error: "Too many uploads. Try again in a minute." }, { status: 429, headers: { "Retry-After": "60" } });

  try {
    const body = await readBoundedBody(request);
    if (!body || body.byteLength !== Number(request.headers.get("content-length"))) {
      return NextResponse.json({ error: "Invalid upload size" }, { status: 413 });
    }
    const form = await new Response(body, { headers: { "content-type": request.headers.get("content-type")! } }).formData();
    const files = form.getAll("files");
    if (files.length < 1 || files.length > MAX_UPLOAD_FILES || files.some(file => !(file instanceof File))) {
      return NextResponse.json({ error: "Choose between 1 and 3 images" }, { status: 400 });
    }
    const images: Buffer[] = [];
    for (const entry of files) {
      const file = entry as File;
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size === 0 || file.size > MAX_IMAGE_BYTES) {
        return NextResponse.json({ error: "Use JPEG, PNG or WebP images up to 2 MB each" }, { status: 400 });
      }
      try {
        const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 25_000_000 });
        const metadata = await image.metadata();
        if (!['jpeg', 'png', 'webp'].includes(metadata.format || '') || (metadata.pages || 1) > 1) throw new Error('Unsupported image');
        images.push(await image.rotate().resize(1600, 1600, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer());
      } catch {
        return NextResponse.json({ error: "Invalid or oversized image" }, { status: 400 });
      }
    }
    const paths: string[] = [];
    const urls: string[] = [];
    for (const image of images) {
      const path = `${user.id}/${crypto.randomUUID()}.webp`;
      const { error } = await supabase.storage.from("products").upload(path, image, { contentType: "image/webp", upsert: false });
      if (error) {
        if (paths.length) await supabase.storage.from("products").remove(paths);
        return NextResponse.json({ error: "Could not store images. Please try again." }, { status: 503 });
      }
      paths.push(path);
      urls.push(supabase.storage.from("products").getPublicUrl(path).data.publicUrl);
    }
    return NextResponse.json({ urls });
  } catch {
    return NextResponse.json({ error: "Could not process upload" }, { status: 400 });
  }
}
