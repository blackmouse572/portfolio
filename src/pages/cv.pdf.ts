import type { APIRoute } from "astro";
import { renderCv } from "../lib/cv-pdf";

// /cv.pdf, generated at build time from the site content (see src/lib/cv-pdf.tsx).
export const GET: APIRoute = async () => {
  const pdf = await renderCv();
  return new Response(new Uint8Array(pdf), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": 'inline; filename="cv.pdf"' },
  });
};
