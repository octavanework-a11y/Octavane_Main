# Runbook

## Local Development

```powershell
Set-Location "c:\Users\naman\Documents\Antigravity\Projects\Octavane\Re-Main-2"
npm run dev
```

## Production Build & Preview

```powershell
Set-Location "c:\Users\naman\Documents\Antigravity\Projects\Octavane\Re-Main-2"
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

Open `http://127.0.0.1:4173/`.

## Deployment (Cloudflare Pages)

- Build command: `npm run build`
- Build output directory: `dist`
- `public/_headers` copies verbatim into `dist/_headers` with `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin`.

## Offline Preservation

- `../Main/` remains untouched on Git branch `backup/pre-intl-overhaul` (`85e75b1`).
- `../Re-Main/` (1.0) remains untouched in place.
