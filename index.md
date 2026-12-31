# Octavane Main

Independent digital studio website for **Octavane** — zero-build static site (HTML, CSS, ESM JavaScript, 2D Canvas).

## Status & Branching Model

- **`main` (`V0 Live`)**: Strictly frozen baseline extracted from `misc/octavane_currentworking_12-11-2026.zip`.
- **`Ideations-by-Naman`**: Active development branch for iterative batches (`v0.1` → `v0.2` → `v0.3`).
- **Current Batch**: `v0.1` — Editorial Light Mode (default) + clean Light/Dark theme toggle; plus `Re-Main-2/`, `Re-Main-Atelier-3D/`, and `Re-Main-Atelier-Cinema/` concepts.
- **Preview Hub**: 5-preview GitHub Pages launcher on `gh-pages` (`v0-live/`, `v0.1/`, `re-main-2/`, `re-main-atelier-3d/`, `re-main-atelier-cinema/`).
- **Repository**: `https://github.com/octavanework-a11y/Octavane_Main`

## Stack

- Pure static HTML5 + CSS3 + ES Modules (`.mjs` / `.js`), zero bundler or runtime framework.
- Self-hosted fonts (`Manrope`, `Bodoni Moda` italic).
- Cloudflare Pages `_headers` (and multi-version GitHub Pages preview hub on `gh-pages`).

## Directory Map

```text
Main/
├── index.html                  # Primary single-page site (Hero, Bookshelf, Statement, Services, Contact)
├── 404.html                    # Theme-aware fallback page
├── theme.css / theme.js        # v0.1 Light Mode default + Light/Dark toggle & canvas event sync
├── opening.css / opening.js    # Intro vector curtain animation
├── home.css / home.js          # Header, hero orbit, floating preview cards, handoff controller
├── bookshelf.css / bookshelf.mjs / bookshelf-model.mjs  # 3D CSS project bookshelf
├── project-dialog.mjs          # Project detail modal with shared-element zoom morph
├── projects.mjs                # Portfolio metadata (10 projects)
├── statement.css / statement.js / statement-beats.mjs   # 5-beat manifesto sequence
├── section04.css / section04.js                         # Contact form & footer
├── refinements.css / typography.css                     # Optical refinements & font hierarchy
├── motion-model.mjs / motion-frame.mjs / hero-*.mjs     # Animation math & frame scheduler
├── playground/                 # Services interactive showcase + 2D Canvas scene engine
├── assets/                     # Fonts, brand logo, project & tunnel preview images
├── Re-Main-2/                  # Re-Main 2.0 Vite + GSAP + Lenis editorial showcase (dist/ gitignored)
├── Re-Main-Atelier-3D/         # Zero-build Three.js 3D Painter Atelier concept
├── Re-Main-Atelier-Cinema/     # Photographic Ink Gallery (2.5D scroll dolly + porcelain painter)
├── docs/                       # Live project documentation hub
└── misc/                       # Preserved original source archives (gitignored)
```

## Quick Commands

```powershell
# Local static preview
python -m http.server 8765 --bind 127.0.0.1

# Verify main stays strictly on V0 Live
git log main --oneline

# Check branches & tags
git branch -a; git tag -l
```

## Documentation Hub

- [docs/task.md](docs/task.md) — Active checklist & verification gates
- [docs/architecture.md](docs/architecture.md) — Sections, modules, theming & rendering boundaries
- [docs/changelog.md](docs/changelog.md) — Chronological milestone log (`V0 Live`, `v0.1`)
- [docs/bugs-and-fixes.md](docs/bugs-and-fixes.md) — Known issues & root-cause tracker (scroll fixes queued for `v0.2`)
- [docs/decisions.md](docs/decisions.md) — Concise ADRs
- [docs/roadmap-ideation.md](docs/roadmap-ideation.md) — Queued batches (`v0.2`, `v0.3`) & explicit non-goals
- [docs/runbook.md](docs/runbook.md) — Local preview, branching, release & GitHub Pages workflow
