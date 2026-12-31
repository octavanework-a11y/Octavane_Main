# Octavane Re-Main 2.0

Interactive editorial showcase for **Octavane**, a two-person custom web engineering studio co-founded by Naman Jain and Soham Pandit. Built in `Re-Main-2/` while keeping both `../Main/` and `../Re-Main/` (1.0) untouched offline.

## Status

- **Build State**: Active v2.0 build (`vite` + `gsap` + `lenis` + `@fontsource/ibm-plex-mono`)
- **Preserved Versions**: `../Main/` (`backup/pre-intl-overhaul` at `85e75b1`) and `../Re-Main/` (1.0)
- **Founders**: Naman Jain & Soham Pandit
- **Contact**: `octavane.work@gmail.com`

## Stack

- Vite multi-page static build (`index.html`, `404.html`, `base: './'`, `outDir: 'dist'`)
- `gsap` (`ScrollTrigger` + `quickTo`) and `lenis` inertial smooth scrolling
- Self-hosted `Manrope`, `Bodoni Moda` italic, and `@fontsource/ibm-plex-mono`
- Cloudflare Pages `_headers` security policy

## Directory Map

```text
Re-Main-2/
├── index.html          # Editorial showcase (Hero, Work, Archive, Partnering, Studio, Contact, Case Drawer)
├── 404.html            # Matching minimal 404 fallback
├── package.json        # Vite, GSAP, Lenis, IBM Plex Mono
├── vite.config.js      # Static build config (base './', multi-page dist/)
├── public/
│   ├── _headers        # Security headers
│   ├── favicon.svg     # Crisp split-octagon brand mark
│   └── assets/         # Self-hosted fonts, OFL licenses & 10 real project PNGs
├── src/
│   ├── main.js         # Entry module
│   ├── data/           # projects.js (10 real projects), partnering.js (3 engagement modes)
│   ├── js/             # motion.js, archive.js, caseDrawer.js, partnering.js, navigation.js, contact.js
│   └── styles/         # tokens.css, main.css
└── docs/               # Project Knowledge Hub
```

## Quick Commands

```powershell
# Dev server
npm run dev

# Production build
npm run build

# Local preview of built dist/
npm run preview -- --host 127.0.0.1 --port 4173
```

## Documentation Hub

- [docs/task.md](docs/task.md) : Active checklist and verification gates
- [docs/architecture.md](docs/architecture.md) : Sections, modules, motion architecture and boundaries
- [docs/changelog.md](docs/changelog.md) : Chronological v2.0 milestone log
- [docs/bugs-and-fixes.md](docs/bugs-and-fixes.md) : Open bugs and verified fixes
- [docs/decisions.md](docs/decisions.md) : ADRs explaining key design and stack choices
- [docs/roadmap-ideation.md](docs/roadmap-ideation.md) : Future ideas and explicit non-goals
- [docs/runbook.md](docs/runbook.md) : Local dev, build, QA and deployment steps
