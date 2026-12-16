// The profile photo set in Keystatic (site.json → profile.avatar), resolved to an image Astro
// can optimize. Photos live in src/assets/profile/. Empty means "show the monogram instead".
import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";
import { site } from "./content";

const files = import.meta.glob<{ default: ImageMetadata }>("/src/assets/profile/*.{png,jpg,jpeg,webp,avif}", {
  eager: true,
});

export const avatar: ImageMetadata | undefined = site.profile.avatar ? files[site.profile.avatar]?.default : undefined;

if (site.profile.avatar && !avatar) {
  throw new Error(`profile.avatar "${site.profile.avatar}" was not found in src/assets/profile/`);
}

/** A square, optimized copy at `size` px, for places that need a plain URL (React, JSON-LD). */
export async function avatarSrc(size: number, format: "webp" | "png" | "jpg" = "webp"): Promise<string | undefined> {
  if (!avatar) return undefined;
  const img = await getImage({ src: avatar, width: size, height: size, fit: "cover", format });
  return img.src;
}

/** Absolute file path of the original, for the PDF CV (rendered in Node at build time). */
export const avatarFile = site.profile.avatar ? `${process.cwd()}${site.profile.avatar}` : undefined;
