# Backup of the live Railway setup (before connecting GitHub) — 2026-12-01

Until 2026-12-01 the `website` service ran as a **Railway Function** (image `ghcr.io/railwayapp/function-bun:1.4.4`).
`index.tsx` in this folder is that function's code, copied as-is. It unpacks the Next.js app from the
`N_PAYLOAD_*` / `N_PATCH*` service variables, builds it on the `/data` volume and runs `next start`.

Those variables are NOT deleted when the source is switched to GitHub, so the old version can be restored:
1. Railway → website → Settings → Source → Disconnect the repo.
2. Set the source image back to `ghcr.io/railwayapp/function-bun:1.4.4`.
3. Paste `index.tsx` into the Source Code tab and deploy.
