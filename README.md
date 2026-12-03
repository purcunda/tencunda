# TEN at Pür Cunda — tencunda.com

Next.js rebuild of the WordPress (Salient) site **Ten Restaurant**, ready for Vercel.

- 15 pages, EN (`/`, `/restaurant`, `/stay`, `/beach`, `/visit`, `/room-type-a`, `/room-type-b`, `/cookie-policy`)
  and TR (`/tr`, `/tr/restoran`, `/tr/misafirhane`, `/tr/plaj`, `/tr/ziyaret`, `/tr/oda-a`, `/tr/oda-b`).
- Page content lives in `content/pages.json` (HTML per page, converted from the original site).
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
