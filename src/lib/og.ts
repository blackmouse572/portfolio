// 1200×630 social cards, drawn at build time with Satori and rasterised with sharp.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import satori from "satori";
import sharp from "sharp";
import { site } from "./content";
import { gmtLabel } from "./derive";
import { SITE_URL } from "./seo";

type Node = { type: string; props: { style?: Record<string, unknown>; children?: unknown } };
const h = (type: string, style: Record<string, unknown>, ...children: unknown[]): Node => ({
  type,
  props: { style: { display: "flex", ...style }, children: children.length === 1 ? children[0] : children },
});

const fontFile = (pkg: string, file: string) => readFile(join(process.cwd(), "node_modules", pkg, "files", file));

let fontsPromise: Promise<Parameters<typeof satori>[1]["fonts"]> | undefined;
function fonts() {
  fontsPromise ??= (async () => {
    const geist = async (weight: 400 | 500 | 600) => [
      { name: "Geist", weight, style: "normal" as const, data: await fontFile("@fontsource/geist", `geist-latin-${weight}-normal.woff`) },
      { name: "Geist", weight, style: "normal" as const, data: await fontFile("@fontsource/geist", `geist-latin-ext-${weight}-normal.woff`) },
      { name: "Geist", weight, style: "normal" as const, data: await fontFile("@fontsource/geist", `geist-vietnamese-${weight}-normal.woff`) },
    ];
    return [
      { name: "Geist Serif", weight: 400, style: "normal" as const, data: await fontFile("@fontsource/geist-serif", "geist-serif-latin-400-normal.woff") },
      ...(await geist(400)),
      ...(await geist(500)),
      ...(await geist(600)),
    ];
  })();
  return fontsPromise;
}

const C = {
  bg: "#f7f7f7",
  fg: "#18181b",
  muted: "#71717a",
  border: "#e4e4e7",
  surface: "#ffffff",
  accent: "#3b82f6",
};

const host = SITE_URL.replace(/^https?:\/\//, "");

function monogram(size: number) {
  return h(
    "div",
    {
      width: size,
      height: size,
      borderRadius: size / 4,
      backgroundImage: "linear-gradient(180deg, #45454c 0%, #1c1c21 60%, #0f0f12 100%)",
      color: "#fcfcfc",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "Geist Serif",
      fontSize: size * 0.53,
      letterSpacing: -1,
      paddingBottom: size * 0.06,
    },
    site.profile.initials,
  );
}

function frame(eyebrow: string, title: string, body: string, footLeft: string) {
  const { profile } = site;
  const titleSize = title.length > 48 ? 64 : title.length > 28 ? 76 : 96;
  return h(
    "div",
    {
      width: 1200,
      height: 630,
      boxSizing: "border-box",
      backgroundColor: C.bg,
      backgroundImage:
        "radial-gradient(circle at 92% 8%, rgba(147,197,253,0.55) 0%, rgba(247,247,247,0) 42%), radial-gradient(circle at 78% 100%, rgba(196,181,253,0.45) 0%, rgba(247,247,247,0) 45%)",
      padding: 64,
      flexDirection: "column",
      justifyContent: "space-between",
      fontFamily: "Geist",
      color: C.fg,
    },
    h(
      "div",
      { alignItems: "center", gap: 20 },
      monogram(64),
      h(
        "div",
        { flexDirection: "column" },
        h("div", { fontSize: 30, fontWeight: 600 }, profile.name),
        h("div", { fontSize: 22, color: C.muted }, [profile.nativeName, profile.role].filter(Boolean).join(" · ")),
      ),
    ),
    h(
      "div",
      { flexDirection: "column", gap: 20, maxWidth: 1040 },
      eyebrow
        ? h(
            "div",
            { fontSize: 22, fontWeight: 500, color: C.accent, textTransform: "uppercase", letterSpacing: 2 },
            eyebrow,
          )
        : h("div", {}),
      h("div", { fontFamily: "Geist Serif", fontSize: titleSize, lineHeight: 1.05, letterSpacing: -2 }, title),
      body
        ? h(
            "div",
            { fontSize: 28, lineHeight: 1.4, color: C.muted, display: "block", lineClamp: 2, overflow: "hidden" },
            body,
          )
        : h("div", {}),
    ),
    h(
      "div",
      { justifyContent: "space-between", alignItems: "center", fontSize: 22, color: C.muted, borderTop: `1px solid ${C.border}`, paddingTop: 24 },
      h("div", {}, footLeft),
      h("div", { fontWeight: 500, color: C.fg }, host),
    ),
  );
}

async function render(node: Node, width = 1200, height = 630): Promise<ArrayBuffer> {
  const svg = await satori(node as never, { width, height, fonts: await fonts() });
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true }).toBuffer();
  return new Uint8Array(png).buffer;
}

export function homeCard() {
  const { profile, hero } = site;
  const title = [hero.headline, hero.headlineMuted].filter(Boolean).join(" ");
  const foot = [profile.location, gmtLabel(profile.timezone), hero.badge].filter(Boolean).join(" · ");
  return render(frame("", title, "", foot));
}

export function projectCard(p: { title: string; summary: string; tags: string[]; role?: string; years: string }) {
  const foot = ["Case study", p.role && p.role.length <= 40 ? p.role : "", p.years].filter(Boolean).join(" · ");
  return render(frame(p.tags.join(" · "), p.title, p.summary.replace(/\s+/g, " ").trim(), foot));
}

export function touchIcon() {
  return render(
    h("div", { width: 180, height: 180, alignItems: "center", justifyContent: "center", backgroundColor: "#0f0f12" }, monogram(180)),
    180,
    180,
  );
}
