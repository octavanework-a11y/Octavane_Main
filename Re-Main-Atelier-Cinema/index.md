# Octavane · The Ink Gallery (Photographic 2.5D Upgrade)

A refined, museum-grade photographic walkthrough for **Octavane** (Naman Jain & Soham Pandit). Pairs fine-art monochrome architectural photography and a matte-porcelain waving painter cutout with a GPU-composited 2.5D scroll dolly, 3D CSS perspective full-color canvases, four tactile linen-tied archive rolls, six 3D-hinged studio doors, an airy Master Room studio spread, and a nocturnal Blank Canvas commission room.

## Status
- **Active Version:** Photographic 2.5D Upgrade (`Re-Main-Atelier-Cinema/`)
- **Preserved baselines:** `Main/`, `Re-Main/`, `Re-Main-2/`, `Re-Main-Atelier/` (V1), and `Re-Main-Atelier-3D/` (V2) remain untouched.
- **Zero runtime CDNs:** 100% self-contained local fonts, photography, cutout PNG, screenshots, and ES modules.

## Directory Map
```text
Re-Main-Atelier-Cinema/
├── index.html              # Semantic 6-act HUD, photographic stage, dialog
├── styles.css              # Editorial monograph styling, 3D frames & hinged doors
├── favicon.svg / 404.html / _headers
├── data/
│   ├── projects.mjs        # 10 real Octavane projects (exact URLs & statuses)
│   └── gallery-chapters.mjs# 6-act scroll bands, curator notes, 6 lineage doors
├── js/
│   ├── cinema-engine.mjs   # GPU-composited 2.5D dolly, cross-dissolves, parallax
│   └── main.mjs            # Frames, rolls, 3D doors, SVGs, dialog, form, copy
├── assets/
│   ├── scenes/*.jpg        # 5 monochrome architectural gallery photographs
│   ├── characters/*.png    # RGBA matte-porcelain waving painter cutout
│   ├── *.png               # 10 project screenshots (scrollbar cropped)
│   └── *.ttf               # Self-hosted Manrope & Bodoni Moda italic
└── docs/                   # Knowledge Hub documentation
```

*(Earlier Sculta `.glb` and Three.js files remain archived in `misc/sculta/`, `assets/models/`, `vendor/`, and `js/` unused by `index.html`.)*

## Local Preview
```powershell
python -m http.server 8790 --bind 127.0.0.1 --directory .
```

## Docs
- [Architecture](docs/architecture.md)
- [Active Tasks](docs/task.md)
- [Changelog](docs/changelog.md)
- [Bugs & Fixes](docs/bugs-and-fixes.md)
- [Decisions](docs/decisions.md)
- [Roadmap & Ideation](docs/roadmap-ideation.md)
- [Runbook](docs/runbook.md)
