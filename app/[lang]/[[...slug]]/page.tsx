import SitePage, { pageMetadata, routeFromSlug } from "@/components/SitePage";
import { LANGS, routesFor, type Lang } from "@/lib/content";

type Props = { params: Promise<{ lang: Lang; slug?: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return LANGS.flatMap((lang) =>
    routesFor(lang).map((route) => {
      const rest = lang === "en" ? route : route.slice(lang.length + 1);
      return { lang, slug: rest === "/" || rest === "" ? [] : rest.replace(/^\//, "").split("/") };
    }),
  );
}

export async function generateMetadata({ params }: Props) {
  const { lang, slug } = await params;
  return pageMetadata(lang, routeFromSlug(lang, slug));
}

export default async function Page({ params }: Props) {
  const { lang, slug } = await params;
  return <SitePage lang={lang} route={routeFromSlug(lang, slug)} />;
}
