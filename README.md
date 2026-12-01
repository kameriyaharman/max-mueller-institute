# Max Mueller Institute — website

Next.js 16 (App Router) + PostgreSQL. Public site + admin panel at `/admin`.

## Environment variables
- `DATABASE_URL` — Postgres connection string
- `SITE_URL` — public URL, e.g. https://www.maxmuellerinstitute.com (used for canonical tags, sitemap, share links)
- `SESSION_SECRET` — long random string for admin login sessions
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` — first admin account (created on first boot only)
- `UPLOAD_DIR` — folder for uploaded images, e.g. `/data/uploads` (mount a volume at `/data`)
- `AUTO_IMPORT` — `off` (default content is already imported)

## Run
npm install
npm run build
npm start

Database tables, seed content and content migrations run automatically on boot (`instrumentation.js` → `lib/boot.js`).
