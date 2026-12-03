import { NextResponse, type NextRequest } from "next/server";
import routes from "@/content/routes.json";

/**
 * Language routing
 *  - English lives at the root ("/", "/restaurant"); every other language has a
 *    prefix ("/de/restaurant", "/tr/restoran"). Internally all pages live under
 *    app/[lang], so unprefixed URLs are rewritten to "/en/…".
 *  - On an unprefixed (English) URL we pick the visitor's language:
 *      1. an explicit choice from the language menu (NEXT_LOCALE cookie), else
 *      2. the browser's Accept-Language header
 *    and redirect to the same page in that language. Search engine bots are
 *    never redirected, so every language stays indexable.
 */

const LOCALES = ["en", "tr", "de", "ru", "el", "fr", "nl", "it", "es", "ar"];
const PREFIXED = new Set(LOCALES.filter((l) => l !== "en"));
const BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|quora|whatsapp|telegram|discord|preview|lighthouse|pagespeed|headless/i;

const ROUTES = routes as Record<string, Record<string, string>>;
const EN_ROUTE_TO_KEY = new Map(Object.entries(ROUTES).map(([key, byLang]) => [byLang.en, key]));

/** Best supported language from an Accept-Language header, e.g. "de-DE,de;q=0.9,en;q=0.8". */
function preferred(header: string | null): string | null {
  if (!header) return null;
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { lang: tag.trim().toLowerCase().split("-")[0], q: q ? parseFloat(q.split("=")[1]) : 1 };
    })
    .filter((x) => x.lang && !Number.isNaN(x.q))
    .sort((a, b) => b.q - a.q);
  for (const { lang } of ranked) if (LOCALES.includes(lang)) return lang;
  return null;
}

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const first = pathname.split("/")[1];

  // Already in a non-English language: serve as is.
  if (PREFIXED.has(first)) return NextResponse.next();

  // English URL: maybe send the visitor to their own language.
  const key = EN_ROUTE_TO_KEY.get(pathname.replace(/\/$/, "") || "/");
  if (key) {
    const chosen = req.cookies.get("NEXT_LOCALE")?.value;
    let target: string | null = null;
    if (chosen && LOCALES.includes(chosen)) target = chosen;
    else if (!BOT.test(req.headers.get("user-agent") ?? "")) target = preferred(req.headers.get("accept-language"));

    const dest = target && target !== "en" ? ROUTES[key][target] ?? ROUTES.home[target] : null;
    if (dest) {
      const url = req.nextUrl.clone();
      url.pathname = dest;
      url.search = search;
      const res = NextResponse.redirect(url, 307);
      res.headers.set("Vary", "Accept-Language, Cookie");
      return res;
    }
  }

  const url = req.nextUrl.clone();
  url.pathname = `/en${pathname === "/" ? "" : pathname}`;
  const res = NextResponse.rewrite(url);
  res.headers.set("Vary", "Accept-Language, Cookie");
  return res;
}

export const config = {
  // Skip Next internals, images and any path with a file extension.
  matcher: ["/((?!_next/|uploads/|api/|.*\\.[a-zA-Z0-9]+$).*)"],
};
