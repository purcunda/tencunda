import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageContent from "@/components/PageContent";
import { alternatesFor, findPage, routeOf, type Lang } from "@/lib/content";
import { UI_STRINGS } from "@/lib/i18n";

/** Public route for a language + catch-all slug ("/" for EN home, "/de" for DE home …). */
export function routeFromSlug(lang: Lang, slug?: string[]): string {
  const rest = (slug ?? []).join("/");
  if (lang === "en") return rest ? `/${rest}` : "/";
  return rest ? `/${lang}/${rest}` : `/${lang}`;
}

export function pageMetadata(lang: Lang, route: string): Metadata {
  const found = findPage(lang, route);
  if (!found) return {};
  const { key, page } = found;
  const alts = alternatesFor(key);
  return {
    title: page.title,
    description: page.description || undefined,
    alternates: {
      canonical: route,
      languages: { ...alts, "x-default": alts.en },
    },
    openGraph: { title: page.title, description: page.description || undefined, siteName: "Ten Restaurant", locale: lang },
  };
}

// Pages that open on a full-bleed photo get a transparent header over it.
const TRANSPARENT_HEADER = new Set(["home", "restaurant", "stay", "beach", "visit"]);

export default function SitePage({ lang, route }: { lang: Lang; route: string }) {
  const found = findPage(lang, route);
  if (!found) notFound();
  const { key, page } = found;
  const ui = UI_STRINGS[lang];
  const transparent = TRANSPARENT_HEADER.has(key);

  const nav = (["restaurant", "stay", "beach", "visit"] as const).map((k) => ({
    key: k,
    href: routeOf(k, lang),
    label: ui.nav[k],
  }));

  return (
    <>
      <Header
        lang={lang}
        activeKey={key}
        nav={nav}
        homeHref={routeOf("home", lang)}
        reserveHref={routeOf("visit", lang) + "#reservation"}
        alternates={alternatesFor(key)}
        ui={ui}
        transparent={transparent}
      />
      {page.css && <style dangerouslySetInnerHTML={{ __html: page.css }} />}
      <main className={`site-main${transparent ? "" : " site-main--offset"}`}>
        <PageContent html={page.html} ui={ui} rtl={lang === "ar"} />
      </main>
      <Footer lang={lang} ui={ui} />
    </>
  );
}
