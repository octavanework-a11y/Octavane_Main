# Changelog

## 2026-12-31 · Photographic 2.5D Gallery Upgrade
- Replaced flat procedural toon walls with 5 generated museum-grade monochrome architectural photographs (`scene-gate`, `scene-hall`, `scene-doors`, `scene-master`, `scene-canvas`) and an RGBA alpha-transparent matte-porcelain painter figurine (`painter-welcome.png`).
- Added GPU-composited 2.5D scroll dolly controller (`js/cinema-engine.mjs`) with zero wall clipping, 3D CSS perspective full-color gallery frames, tactile rolled archive tubes on a smoked-oak shelf, and 6 real 3D-hinged studio doors with bespoke fine-line SVG trade emblems.
- Verified on desktop (`1440x900`) and mobile (`390x844`): `0` console errors, `48/48` HTTP `200`, `0px` horizontal overflow, and zero dialog scrollbars.

## 2026-12-31 · V3 Initial Build
- Created `Re-Main-Atelier-Cinema/` as a unified cinematic 3D gallery walkthrough.
- Sculpted 8 watertight architectural `.glb` props using local `sculta 0.6.0` (`gallery-arch`, `gate-leaf`, `gallery-frame`, `archive-desk`, `canvas-roll`, `door-frame`, `door-leaf`, `directors-desk`).
- Built zero-dependency offline glTF 2.0 binary loader (`js/glb-loader.mjs`).
- Added continuous 6-act Catmull-Rom camera dolly, raycasted canvases/scrolls/doors/painter interactions, and paper-to-nocturnal-ink transition.
- Added accessible native `<dialog closedby="any">` inspection modal, bottom Chapter Rail, scroll progress indicator, validated enquiry form, and `Copy address`.
