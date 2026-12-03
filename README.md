# TEN at Pür Cunda — tencunda.com

Next.js rebuild of the WordPress (Salient) site **Ten Restaurant**, ready for Vercel.

- 10 languages: EN (no prefix: `/`, `/restaurant`, …), TR (`/tr`, `/tr/restoran`, …) and
  DE, RU, EL, FR, NL, IT, ES, AR (`/de/restaurant`, `/ar/stay`, …). Arabic is rendered right-to-left.
- `middleware.ts` sends visitors on an English URL to their browser language (Accept-Language),
  unless they picked a language in the menu (cookie `NEXT_LOCALE`). Bots are never redirected.

## Content & translations

- `content/pages.json` — original EN + TR pages (HTML converted from the WordPress site). EN is the source.
- `content/i18n/source.json` — the EN text blocks (`python scripts/i18n_extract.py content/pages.json content/i18n/source.json`).
- `content/i18n/<lang>.txt` — translations, one `@@ <index>` entry per block; `||` separates the pieces of a
  block that contains inline tags. Missing entries stay in English.
- `python scripts/i18n_build.py` → `content/site.json` (all pages, all languages) + `content/routes.json`.
  Run it after editing any text, then commit. (Needs Python with `beautifulsoup4`.)
- Interface strings (menu, footer, gallery, 404): `lib/i18n.ts`.
- Brand styles: `app/ten.css` (the original TEN stylesheet). Layout/grid: `app/base.css`.
- Header / footer / nav: `components/`, `lib/content.ts`.
- Images: `public/uploads/` (same paths as `wp-content/uploads`).

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

Deploy: import the repo in Vercel (framework preset: Next.js, no env vars needed).
Optional: `NEXT_PUBLIC_SITE_URL` for canonical URLs (default `https://tencunda.com`).
