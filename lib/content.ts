import pages from "@/content/pages.json";

export type Lang = "en" | "tr";

export type PageData = {
  lang: Lang;
  route: string;
  title: string;
  description: string;
  html: string;
  css: string;
  transparentHeader: boolean;
};

const all = pages as Record<string, PageData>;

export function getPage(route: string): PageData | undefined {
  return Object.values(all).find((p) => p.route === route);
}

export function routesFor(lang: Lang): string[] {
  return Object.values(all)
    .filter((p) => p.lang === lang)
    .map((p) => p.route);
}

/** EN route ↔ TR route */
const PAIRS: [string, string][] = [
  ["/", "/tr"],
  ["/restaurant", "/tr/restoran"],
  ["/stay", "/tr/misafirhane"],
  ["/beach", "/tr/plaj"],
  ["/visit", "/tr/ziyaret"],
  ["/room-type-a", "/tr/oda-a"],
  ["/room-type-b", "/tr/oda-b"],
  ["/cookie-policy", "/tr"],
];

export function alternateRoute(route: string, lang: Lang): string {
  const pair = PAIRS.find(([en, tr]) => (lang === "en" ? en : tr) === route);
  if (!pair) return lang === "en" ? "/tr" : "/";
  return lang === "en" ? pair[1] : pair[0];
}

export const NAV: Record<Lang, { href: string; label: string }[]> = {
  en: [
    { href: "/restaurant", label: "Restaurant" },
    { href: "/stay", label: "Stay" },
    { href: "/beach", label: "Beach" },
    { href: "/visit", label: "Visit" },
  ],
  tr: [
    { href: "/tr/restoran", label: "Restoran" },
    { href: "/tr/misafirhane", label: "Misafirhane" },
    { href: "/tr/plaj", label: "Plaj" },
    { href: "/tr/ziyaret", label: "Ziyaret" },
  ],
};

export const RESERVE: Record<Lang, { href: string; label: string }> = {
  en: { href: "/visit#reservation", label: "Reservation" },
  tr: { href: "/tr/ziyaret#reservation", label: "Rezervasyon" },
};

export const INSTAGRAM = "https://www.instagram.com/ten_cunda";
