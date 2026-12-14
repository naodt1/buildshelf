import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

// Vercel functions accept request bodies up to 4.5 MB.
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const EXT: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" };

export const allowedImage = (type: string) => type in EXT;

/** Detects the image type from its bytes, so a declared Content-Type can't lie. */
export function sniffImage(buf: Buffer): string | null {
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 3).toString("latin1") === "GIF") return "image/gif";
  if (buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP") return "image/webp";
  return null;
}

/** Stores an image in Vercel Blob when configured, else in public/uploads (dev only). */
export async function storeImage(data: File | Buffer, folder = "projects"): Promise<string> {
  const buf = Buffer.isBuffer(data) ? data : Buffer.from(await data.arrayBuffer());
  const type = sniffImage(buf);
  if (!type) throw new Error("Not a PNG, JPG, WebP or GIF");
  const name = `${randomBytes(12).toString("hex")}.${EXT[type]}`;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`${folder}/${name}`, buf, { access: "public", contentType: type });
    return blob.url;
  }
  // Serverless filesystems are read-only; local disk is a dev-only fallback.
  if (process.env.VERCEL || process.env.NODE_ENV === "production") throw new Error("Image uploads need BLOB_READ_WRITE_TOKEN");
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), buf);
  return `/uploads/${name}`;
}

/** Best-effort delete of an image we stored. */
export async function removeImage(url: string) {
  try {
    if (url.startsWith("/uploads/") && isOurImageUrl(url)) await unlink(path.join(process.cwd(), "public", url));
    else if (isOurImageUrl(url) && process.env.BLOB_READ_WRITE_TOKEN) await (await import("@vercel/blob")).del(url);
  } catch {}
}

/** Only accept image URLs we issued. */
export function isOurImageUrl(url: string) {
  if (/^\/uploads\/[a-f0-9]{24}\.(png|jpg|webp|gif)$/.test(url)) return true;
  try {
    return new URL(url).hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}
