import Link from "next/link";
import { INSTAGRAM, type Lang } from "@/lib/content";

const T = {
  en: {
    tag: "Coast to Table",
    addr: ["Cunda Island (Alibey Adası)", "Ayvalık, Turkey"],
    contact: "Contact",
    nav: "Navigate",
    links: [
      ["/restaurant", "Restaurant"],
      ["/beach", "Beach"],
      ["/stay", "Stay"],
      ["/visit", "Visit"],
      ["/visit#reservation", "Reservations"],
    ],
    cookie: ["/cookie-policy", "Cookie Policy"],
  },
  tr: {
    tag: "Kıyıdan Sofraya",
    addr: ["Cunda Adası (Alibey Adası)", "Ayvalık, Türkiye"],
    contact: "İletişim",
    nav: "Menü",
    links: [
      ["/tr/restoran", "Restoran"],
      ["/tr/plaj", "Plaj"],
      ["/tr/misafirhane", "Konaklama"],
      ["/tr/ziyaret", "Ziyaret"],
      ["/tr/ziyaret#reservation", "Rezervasyon"],
    ],
    cookie: ["/cookie-policy", "Çerez Politikası"],
  },
} as const;

export default function Footer({ lang }: { lang: Lang }) {
  const t = T[lang];
  return (
    <footer className="ten-footer">
      <div className="ten-footer-inner">
        <div className="ten-footer-col">
          <div className="ten-footer-logo">TEN</div>
          <div className="ten-footer-tag">{t.tag}</div>
          <div className="ten-footer-text">
            {t.addr[0]}
            <br />
            {t.addr[1]}
          </div>
        </div>
        <div className="ten-footer-col">
          <div className="ten-footer-title">{t.contact}</div>
          <div className="ten-footer-text">
            <a href="mailto:ten@purcunda.com">ten@purcunda.com</a>
            <br />
            <a href="tel:+902669991010">+90 266 999 10 10</a>
            <br />
            <a href={INSTAGRAM} target="_blank" rel="noopener">
              Instagram
            </a>
          </div>
        </div>
        <div className="ten-footer-col">
          <div className="ten-footer-title">{t.nav}</div>
          <div className="ten-footer-text">
            {t.links.map(([href, label]) => (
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
          <Link href={t.cookie[0]}>{t.cookie[1]}</Link>
          <a href={INSTAGRAM} target="_blank" rel="noopener">
            Instagram
          </a>
        </div>
      </div>
    </footer>
  );
}
