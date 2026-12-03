import SitePage, { pageMetadata, routeFromSlug } from "@/components/SitePage";
import { routesFor } from "@/lib/content";

type Props = { params: Promise<{ slug?: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return routesFor("en").map((r) => ({ slug: r === "/" ? [] : r.slice(1).split("/") }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return pageMetadata(routeFromSlug("en", slug));
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <SitePage route={routeFromSlug("en", slug)} />;
}
