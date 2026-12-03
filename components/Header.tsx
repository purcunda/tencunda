"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { INSTAGRAM, LANGS, LANG_META, type Lang } from "@/lib/langs";
import type { UI } from "@/lib/i18n";

type NavItem = { key: string; href: string; label: string };

/** Remember an explicit language choice so the middleware stops auto-redirecting. */
function rememberLang(lang: Lang) {
  document.cookie = `NEXT_LOCALE=${lang}; path=/; max-age=31536000; samesite=lax`;
}

export default function Header({
  lang,
  activeKey,
  nav,
  homeHref,
  reserveHref,
  alternates,
  ui,
  transparent,
}: {
  lang: Lang;
  activeKey: string;
  nav: NavItem[];
  homeHref: string;
  reserveHref: string;
  alternates: Record<Lang, string>;
  ui: UI;
  transparent: boolean;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  useEffect(() => {
    if (!langOpen) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !langRef.current?.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [langOpen]);

  const clear = transparent && !scrolled && !open;

  const langLinks = (onPick?: () => void) =>
    LANGS.map((l) => (
      <a
        key={l}
        href={alternates[l]}
        hrefLang={l}
        lang={l}
        aria-current={l === lang ? "true" : undefined}
        className={l === lang ? "is-active" : undefined}
        onClick={() => {
          rememberLang(l);
          onPick?.();
        }}
      >
        {LANG_META[l].native}
      </a>
    ));

  return (
    <header className={`site-header${clear ? " is-clear" : ""}${open ? " is-open" : ""}`}>
      <div className="site-header__bar">
        <Link href={homeHref} className="site-header__logo" aria-label="TEN" onClick={() => setOpen(false)}>
          <img src={clear ? "/logo-ivory.png" : "/logo-terracotta.png"} alt="Ten Restaurant" width={768} height={253} />
        </Link>

        <nav className="site-header__nav" aria-label={ui.menu}>
          {nav.map((item) => (
            <Link key={item.key} href={item.href} className={activeKey === item.key ? "is-active" : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="site-header__tools">
          <div className="lang-switch" ref={langRef}>
            <button
              type="button"
              className="site-header__lang"
              aria-haspopup="true"
              aria-expanded={langOpen}
              aria-label={ui.language}
              onClick={() => setLangOpen((o) => !o)}
            >
              {lang.toUpperCase()}
              <span className="lang-switch__caret" aria-hidden="true" />
            </button>
            {langOpen && <div className="lang-switch__menu">{langLinks(() => setLangOpen(false))}</div>}
          </div>
          <a href={INSTAGRAM} target="_blank" rel="noopener" className="site-header__ig" aria-label="Instagram">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
            </svg>
          </a>
          <Link href={reserveHref} className="site-header__reserve">
            {ui.reserve}
          </Link>
          <button
            type="button"
            className="site-header__burger"
            aria-label={ui.menu}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <div className="site-menu" hidden={!open}>
        <nav aria-label={ui.menu}>
          {nav.map((item) => (
            <Link key={item.key} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
          <Link href={reserveHref} onClick={() => setOpen(false)}>
            {ui.reserve}
          </Link>
        </nav>
        <div className="site-menu__foot">
          <div className="site-menu__langs" aria-label={ui.language}>
            {langLinks(() => setOpen(false))}
          </div>
          <a href={INSTAGRAM} target="_blank" rel="noopener">
            Instagram
          </a>
        </div>
      </div>
    </header>
  );
}
