"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { isLang, routeOf } from "@/lib/langs";
import { UI_STRINGS } from "@/lib/i18n";

export default function NotFound() {
  const params = useParams<{ lang?: string }>();
  const lang = params?.lang && isLang(params.lang) ? params.lang : "en";
  const t = UI_STRINGS[lang].notFound;
  return (
    <main className="site-main site-main--offset">
      <section className="r plain">
        <div className="r-in center">
          <div className="c vc_col-sm-12">
            <div className="tc">
              <span className="ten-label">404</span>
              <h2>{t.title}</h2>
              <p>{t.text}</p>
              <p>
                <Link className="ten-link-arrow" href={routeOf("home", lang)}>
                  {t.back}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
