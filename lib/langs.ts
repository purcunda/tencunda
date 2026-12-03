// Client-safe language + route helpers (no page content imported here).
import routesJson from "@/content/routes.json";

export const LANGS = ["en", "tr", "de", "ru", "el", "fr", "nl", "it", "es", "ar"] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_META: Record<Lang, { native: string; dir: "ltr" | "rtl" }> = {
  en: { native: "English", dir: "ltr" },
  tr: { native: "Türkçe", dir: "ltr" },
  de: { native: "Deutsch", dir: "ltr" },
  ru: { native: "Русский", dir: "ltr" },
  el: { native: "Ελληνικά", dir: "ltr" },
  fr: { native: "Français", dir: "ltr" },
  nl: { native: "Nederlands", dir: "ltr" },
  it: { native: "Italiano", dir: "ltr" },
  es: { native: "Español", dir: "ltr" },
  ar: { native: "العربية", dir: "rtl" },
};

export function isLang(x: string): x is Lang {
  return (LANGS as readonly string[]).includes(x);
}

/** page key (home, restaurant, …) → language → public route */
export const ROUTES = routesJson as unknown as Record<string, Partial<Record<Lang, string>>>;

export function routeOf(key: string, lang: Lang): string {
  return ROUTES[key]?.[lang] ?? ROUTES.home[lang]!;
}

/** Every language version of a page; languages without that page fall back to their home page. */
export function alternatesFor(key: string): Record<Lang, string> {
  const out = {} as Record<Lang, string>;
  for (const l of LANGS) out[l] = routeOf(key, l);
  return out;
}

export const INSTAGRAM = "https://www.instagram.com/ten_cunda";
