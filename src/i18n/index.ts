// Languages. English lives at /, Vietnamese at /vi/. Page text that isn't content
// (buttons, labels, captions) is in ./ui.ts; content has a Vietnamese copy under src/content/vi.
export const locales = ["en", "vi"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const localeMeta: Record<Locale, { lang: string; og: string; intl: string; label: string; short: string }> = {
  en: { lang: "en", og: "en_US", intl: "en-US", label: "English", short: "EN" },
  vi: { lang: "vi", og: "vi_VN", intl: "vi-VN", label: "Tiếng Việt", short: "VI" },
};

/** The locale of a URL path: "/vi" and "/vi/…" are Vietnamese, everything else English. */
export function localeFromPath(pathname: string): Locale {
  return /^\/vi(\/|$)/.test(pathname) ? "vi" : "en";
}

/** The same path without its locale prefix: "/vi/work/x/" → "/work/x/". */
export function stripLocale(pathname: string): string {
  return pathname.replace(/^\/vi(?=\/|$)/, "") || "/";
}

/** A site path in a locale: localePath("vi", "/#works") → "/vi/#works". */
export function localePath(locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === defaultLocale) return clean;
  return `/${locale}${clean}`;
}

export const otherLocale = (locale: Locale): Locale => (locale === "en" ? "vi" : "en");

export { ui, type UI } from "./ui";
