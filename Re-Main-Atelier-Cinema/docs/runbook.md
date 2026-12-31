# Runbook

## Local Preview
```powershell
python -m http.server 8790 --bind 127.0.0.1 --directory c:\Users\naman\Documents\Antigravity\Projects\Octavane\Re-Main-Atelier-Cinema
```
Open `http://127.0.0.1:8790/` in a WebGL-capable browser.

## Re-exporting a Sculta 3D Prop
```powershell
$sculta = "C:\Users\naman\AppData\Local\npm-cache\_npx\25a423798c737677\node_modules\.bin\sculta.cmd"
& $sculta eval --strict --critique --profile visual --scene --out assets/models/<name>.glb --render <out.png> --view quad --size 768 misc/sculta/<name>.sculta
```

## Notes
- Zero build step required; deploy the directory as a static site (Cloudflare Pages, Netlify, etc.).
- Verify `0` em-dashes (`\u2014`) across `*.html`, `*.css`, `js/*.mjs`, and `data/*.mjs` after copy edits.
