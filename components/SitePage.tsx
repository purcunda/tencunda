import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageContent from "@/components/PageContent";
import { alternateRoute, getPage, type Lang } from "@/lib/content";

export function routeFromSlug(lang: Lang, slug?: string[]): string {
  const rest = (slug ?? []).join("/");
  if (lang === "en") return rest ? `/${rest}` : "/";
  return rest ? `/tr/${rest}` : "/tr";
}

export function pageMetadata(route: string): Metadata {
  const page = getPage(route);
  if (!page) return {};
  const alt = alternateRoute(route, page.lang);
  return {
    title: page.title,
    description: page.description || undefined,
    alternates: {
      canonical: route,
      languages: page.lang === "en" ? { tr: alt, en: route } : { en: alt, tr: route },
    },
    openGraph: { title: page.title, description: page.description || undefined, siteName: "Ten Restaurant" },
  };
}

export default function SitePage({ route }: { route: string }) {
  const page = getPage(route);
  if (!page) notFound();

  // Pages that open with a full-bleed image get a transparent header over it.
  const transparent = page.transparentHeader;

  return (
    <>
      <Header lang={page.lang} route={route} altHref={alternateRoute(route, page.lang)} transparent={transparent} />
      {page.css && <style dangerouslySetInnerHTML={{ __html: page.css }} />}
      <main className={`site-main${transparent ? "" : " site-main--offset"}`}>
        <PageContent html={page.html} />
      </main>
      <Footer lang={page.lang} />
    </>
  );
}
