"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import Counter from "yet-another-react-lightbox/plugins/counter";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/counter.css";

export type GalleryImage = { src: string; alt: string; width: number; height: number };

/** Serves lightbox slides through the Next.js image optimizer in several widths. */
const WIDTHS = [828, 1200, 1920, 2560];
const optimized = (src: string, w: number) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=85`;

export default function Gallery({ images }: { images: GalleryImage[] }) {
  const [emblaRef, embla] = useEmblaCarousel({ loop: true, align: "center", skipSnaps: false });
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState<number | null>(null);

  // Distinguish a tap/click from a drag, so swiping doesn't open the lightbox.
  const dragged = useRef(false);

  const onSelect = useCallback(() => embla && setSelected(embla.selectedScrollSnap()), [embla]);
  useEffect(() => {
    if (!embla) return;
    const onDown = () => {
      dragged.current = false;
    };
    const onScroll = () => {
      dragged.current = true;
    };
    onSelect();
    embla.on("select", onSelect).on("reInit", onSelect).on("pointerDown", onDown).on("scroll", onScroll);
    return () => {
      embla.off("select", onSelect).off("reInit", onSelect).off("pointerDown", onDown).off("scroll", onScroll);
    };
  }, [embla, onSelect]);

  if (!images.length) return null;

  const slides = images.map((img) => ({
    src: optimized(img.src, 1920),
    alt: img.alt,
    width: img.width,
    height: img.height,
    srcSet: WIDTHS.filter((w) => w <= img.width * 1.2).map((w) => ({
      src: optimized(img.src, w),
      width: w,
      height: Math.round((img.height / img.width) * w),
    })),
  }));

  return (
    <div className="gallery">
      <div className="gallery__viewport" ref={emblaRef}>
        <div className="gallery__track">
          {images.map((img, i) => (
            <button
              type="button"
              key={img.src + i}
              className="gallery__slide"
              onClick={() => !dragged.current && setOpen(i)}
              aria-label={`Fotoğrafı büyüt ${i + 1} / ${images.length}`}
            >
              <Image
                src={img.src}
                alt={img.alt}
                width={img.width}
                height={img.height}
                quality={85}
                sizes="(min-width: 1000px) 45vw, 85vw"
              />
            </button>
          ))}
        </div>
      </div>

      <div className="gallery__controls">
        <button type="button" className="gallery__arrow" aria-label="Önceki" onClick={() => embla?.scrollPrev()}>
          ←
        </button>
        <div className="gallery__dots">
          {images.map((_, i) => (
            <button
              type="button"
              key={i}
              className={`gallery__dot${i === selected ? " is-active" : ""}`}
              aria-label={`${i + 1}. fotoğraf`}
              onClick={() => embla?.scrollTo(i)}
            />
          ))}
        </div>
        <button type="button" className="gallery__arrow" aria-label="Sonraki" onClick={() => embla?.scrollNext()}>
          →
        </button>
      </div>

      <Lightbox
        open={open !== null}
        index={open ?? 0}
        close={() => setOpen(null)}
        slides={slides}
        plugins={[Zoom, Counter]}
        on={{ view: ({ index }) => embla?.scrollTo(index, true) }}
        styles={{ container: { backgroundColor: "rgba(29, 29, 33, 0.96)" } }}
        zoom={{ maxZoomPixelRatio: 2.5 }}
      />
    </div>
  );
}
