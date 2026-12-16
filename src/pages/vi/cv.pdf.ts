import type { APIRoute } from "astro";
import { renderCv } from "../../lib/cv-pdf";

// /vi/cv.pdf, the Vietnamese CV, generated at build time like /cv.pdf.
export const GET: APIRoute = async () => {
  const pdf = await renderCv("vi");
  return new Response(new Uint8Array(pdf), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": 'inline; filename="cv-vi.pdf"' },
  });
};
