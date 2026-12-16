import type { APIRoute } from "astro";
import sharp from "sharp";
import { avatarFile } from "../lib/avatar";

// /avatar.jpg: a stable 512 px copy of the profile photo for structured data and link previews.
// Built only when a photo is set in Keystatic.
export const GET: APIRoute = async () => {
  if (!avatarFile) return new Response(null, { status: 404 });
  const jpg = await sharp(avatarFile).resize(512, 512, { fit: "cover" }).flatten({ background: "#ffffff" }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpg), { headers: { "Content-Type": "image/jpeg" } });
};
