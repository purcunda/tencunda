"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { INSTAGRAM, NAV, RESERVE, type Lang } from "@/lib/content";

export default function Header({
  lang,
  route,
  altHref,
  transparent,
}: {
  lang: Lang;
  route: string;
  altHref: string;
  transparent: boolean;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const clear = transparent && !scrolled && !open;
  const home = lang === "en" ? "/" : "/tr";

  return (
    <header className={`site-header${clear ? " is-clear" : ""}${open ? " is-open" : ""}`}>
      <div className="site-header__bar">
        <Link href={home} className="site-header__logo" aria-label="TEN" onClick={() => setOpen(false)}>
          <img src={clear ? "/logo-ivory.png" : "/logo-terracotta.png"} alt="Ten Restaurant" width={768} height={253} />
        </Link>

        <nav className="site-header__nav" aria-label="Main">
          {NAV[lang].map((item) => (
            <Link key={item.href} href={item.href} className={route === item.href ? "is-active" : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="site-header__tools">
          <Link href={altHref} className="site-header__lang" hrefLang={lang === "en" ? "tr" : "en"}>
            {lang === "en" ? "TR" : "EN"}
          </Link>
          <a href={INSTAGRAM} target="_blank" rel="noopener" className="site-header__ig" aria-label="Instagram">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
            </svg>
          </a>
          <Link href={RESERVE[lang].href} className="site-header__reserve">
            {RESERVE[lang].label}
          </Link>
          <button
            type="button"
            className="site-header__burger"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <div className="site-menu" hidden={!open}>
        <nav aria-label="Mobile">
          {NAV[lang].map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
          <Link href={RESERVE[lang].href} onClick={() => setOpen(false)}>
            {RESERVE[lang].label}
          </Link>
        </nav>
        <div className="site-menu__foot">
          <Link href={altHref} onClick={() => setOpen(false)}>
            {lang === "en" ? "Türkçe" : "English"}
          </Link>
          <a href={INSTAGRAM} target="_blank" rel="noopener">
            Instagram
          </a>
        </div>
      </div>
    </header>
  );
}
