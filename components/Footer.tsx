import Link from "next/link";
import { INSTAGRAM, routeOf, type Lang } from "@/lib/langs";
import type { UI } from "@/lib/i18n";

export default function Footer({ lang, ui }: { lang: Lang; ui: UI }) {
  const links: [string, string][] = [
    [routeOf("restaurant", lang), ui.nav.restaurant],
    [routeOf("beach", lang), ui.nav.beach],
    [routeOf("stay", lang), ui.footStay],
    [routeOf("visit", lang), ui.nav.visit],
    [routeOf("visit", lang) + "#reservation", ui.reservations],
  ];
  return (
    <footer className="ten-footer">
      <div className="ten-footer-inner">
        <div className="ten-footer-col">
          <div className="ten-footer-logo">TEN</div>
          <div className="ten-footer-tag">{ui.tag}</div>
          <div className="ten-footer-text">
            {ui.addr[0]}
            <br />
            {ui.addr[1]}
          </div>
        </div>
        <div className="ten-footer-col">
          <div className="ten-footer-title">{ui.contact}</div>
          <div className="ten-footer-text">
            <a href="mailto:ten@purcunda.com">ten@purcunda.com</a>
            <br />
            <a href="tel:+902669991010" className="ltr">
              +90 266 999 10 10
            </a>
            <br />
            <a href={INSTAGRAM} target="_blank" rel="noopener">
              Instagram
            </a>
          </div>
        </div>
        <div className="ten-footer-col">
          <div className="ten-footer-title">{ui.navigate}</div>
          <div className="ten-footer-text">
            {links.map(([href, label]) => (
              <span key={href}>
                <Link href={href}>{label}</Link>
                <br />
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="ten-footer-bottom">
        <div>© {new Date().getFullYear()} TEN at Pür Cunda</div>
        <div className="ten-footer-bottom__links">
          <Link href={routeOf("cookie-policy", lang)}>{ui.cookie}</Link>
          <a href={INSTAGRAM} target="_blank" rel="noopener">
            Instagram
          </a>
        </div>
      </div>
    </footer>
  );
}
