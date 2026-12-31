# Octavane · The 3D Painter Atelier (`Re-Main-Atelier-3D`)

Interactive 3D creative concept of the **Octavane** website featuring a single persistent cartoony 3D painter (cel-shaded monochrome clay & ink with sparse burnt-orange accents) who guides visitors across the entire site: from his easel in the Hero, through the full-color framed Gallery Walkthrough, across six **Merwan Bakery lineage-inspired** hats and props, past the two-engineer Studio note, and down to the dark Blank Canvas commission band.

## Status & Backups Preserved

- **Active Concept**: `Re-Main-Atelier-3D/` (zero-build static HTML5 + CSS3 + ES modules + vendored `three@0.172.0`)
- **Untouched Backups**: `../Main/`, `../Re-Main/`, and `../Re-Main-Atelier/` (2D ink spot-art edition)
- **Founders**: Naman Jain & Soham Pandit
- **Contact**: `octavane.work@gmail.com`

## Directory Map

```text
Re-Main-Atelier-3D/
├── index.html          # Single-page site with dedicated .painter-slot alcoves
├── 404.html            # Matching minimal 404 fallback
├── styles.css          # Warm paper & ink tokens, gallery rail, lineage rack & dark band
├── favicon.svg         # Split-octagon brand mark
├── _headers            # Cloudflare Pages security headers
├── vendor/
│   ├── three.module.min.js
│   └── three.core.min.js
├── data/
│   └── projects.mjs    # 10 real Octavane projects (6 gallery plates + 4 archive rows)
├── js/
│   ├── painter-rig.mjs # Articulated cel-shaded 3D painter + easel + 6 lineage hat/prop sets
│   ├── atelier-3d.mjs  # Full-viewport transparent WebGL slot projection & lighting controller
│   └── main.mjs        # Header inversion, gallery carousel, lineage tabs, dialog & form
├── assets/             # Self-hosted Manrope + Bodoni Moda italic fonts & 10 project screenshots
└── docs/               # Project Knowledge Hub
```

## Quick Commands

```powershell
# Local static preview from Re-Main-Atelier-3D/
python -m http.server 8789 --bind 127.0.0.1
```

## Documentation Hub

- [docs/task.md](docs/task.md) : Live checklist and verification gates
- [docs/architecture.md](docs/architecture.md) : 3D rig, frustum slot projection & section flow
- [docs/changelog.md](docs/changelog.md) : Chronological build log
- [docs/bugs-and-fixes.md](docs/bugs-and-fixes.md) : QA findings and verified fixes
- [docs/decisions.md](docs/decisions.md) : ADRs for the 3D painter concept
- [docs/roadmap-ideation.md](docs/roadmap-ideation.md) : Next enhancements and explicit non-goals
- [docs/runbook.md](docs/runbook.md) : Local preview and QA checklist
