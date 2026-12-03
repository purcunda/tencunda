import Image from "next/image";
import Link from "next/link";
import parse, { domToReact, Element, type DOMNode, type HTMLReactParserOptions } from "html-react-parser";
import imageSizes from "@/content/images.json";
import Gallery, { type GalleryImage } from "@/components/Gallery";
import type { UI } from "@/lib/i18n";

const SIZES = imageSizes as unknown as Record<string, [number, number]>;
const QUALITY = 85;

function dims(src: string): [number, number] | undefined {
  return SIZES[decodeURI(src)] ?? SIZES[src];
}

function classes(el: Element): string[] {
  return (el.attribs.class ?? "").split(/\s+/).filter(Boolean);
}

/** Rough rendered width of an element based on the column it sits in, for `sizes`. */
function sizesFor(el: Element): string {
  let frac = 1;
  for (let p = el.parent; p; p = (p as Element).parent) {
    if (!(p instanceof Element)) continue;
    const m = classes(p).join(" ").match(/vc_col-sm-(\d+)/);
    if (m) frac *= Number(m[1]) / 12;
  }
  const vw = Math.max(20, Math.round(frac * 100));
  return vw >= 100 ? "100vw" : `(min-width: 1000px) ${vw}vw, 100vw`;
}

/** Splits a CSS declaration string into a map. */
function cssMap(style = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const decl of style.split(";")) {
    const i = decl.indexOf(":");
    if (i > 0) out[decl.slice(0, i).trim().toLowerCase()] = decl.slice(i + 1).trim();
  }
  return out;
}

export default function PageContent({ html, ui, rtl }: { html: string; ui: UI; rtl: boolean }) {
  let bgCount = 0;

  const options: HTMLReactParserOptions = {
    replace(node: DOMNode) {
      if (!(node instanceof Element)) return;
      const cls = classes(node);

      // Section background image → <Image fill>. The first one is the hero: load it first.
      if (cls.includes("r-bg")) {
        const css = cssMap(node.attribs.style);
        const m = css["background-image"]?.match(/url\(["']?([^"')]+)["']?\)/);
        if (!m) return;
        const isHero = bgCount++ === 0;
        return (
          <div className="r-bg" style={css["background-color"] ? { backgroundColor: css["background-color"] } : undefined}>
            <Image
              src={m[1]}
              alt=""
              fill
              sizes="100vw"
              quality={QUALITY}
              priority={isHero}
              style={{ objectFit: "cover", objectPosition: css["background-position"] ?? "center" }}
            />
          </div>
        );
      }

      // Room galleries → carousel + lightbox
      if (cls.includes("gal")) {
        const images: GalleryImage[] = [];
        const collect = (n: DOMNode) => {
          if (!(n instanceof Element)) return;
          if (n.name === "img" && n.attribs.src) {
            const d = dims(n.attribs.src);
            if (d) images.push({ src: n.attribs.src, alt: n.attribs.alt ?? "", width: d[0], height: d[1] });
          }
          n.children.forEach((c) => collect(c as DOMNode));
        };
        collect(node);
        return (
          <Gallery
            images={images}
            rtl={rtl}
            labels={{ prev: ui.prev, next: ui.next, enlarge: ui.enlarge, photo: ui.photo }}
          />
        );
      }

      // Content images
      if (node.name === "img" && node.attribs.src) {
        const d = dims(node.attribs.src);
        if (!d) return; // unknown file: leave the plain <img>
        return (
          <Image
            src={node.attribs.src}
            alt={node.attribs.alt ?? ""}
            width={d[0]}
            height={d[1]}
            quality={QUALITY}
            sizes={sizesFor(node)}
            className={node.attribs.class}
          />
        );
      }

      // Internal links → client-side navigation
      if (node.name === "a") {
        const href = node.attribs.href;
        if (href && href.startsWith("/") && !href.startsWith("//")) {
          const { href: _h, class: className, style: _s, ...rest } = node.attribs;
          return (
            <Link href={href} className={className} {...rest}>
              {domToReact(node.children as DOMNode[], options)}
            </Link>
          );
        }
      }
    },
  };

  return <>{parse(html, options)}</>;
}
