// Server-only: page content for every language.
import site from "@/content/site.json";
import type { Lang } from "@/lib/langs";

export * from "@/lib/langs";

export type PageData = {
  route: string;
  title: string;
  description: string;
  html: string;
  css: string;
};

type Site = { langs: Lang[]; pages: Record<string, Partial<Record<Lang, PageData>>> };
const SITE = site as unknown as Site;

export function findPage(lang: Lang, route: string): { key: string; page: PageData } | undefined {
  for (const [key, byLang] of Object.entries(SITE.pages)) {
    const page = byLang[lang];
    if (page && page.route === route) return { key, page };
  }
  return undefined;
}

export function routesFor(lang: Lang): string[] {
  return Object.values(SITE.pages)
    .map((byLang) => byLang[lang]?.route)
    .filter((r): r is string => !!r);
}
