# Architectural Decisions

- **ADR-005 · Photographic 2.5D stage over flat procedural toon geometry:** Real fine-art monochrome architectural photography paired with a matte-porcelain collectible cutout and CSS 3D perspective frames/doors achieves far higher editorial polish, zero wall-clipping, and lighter runtime overhead than flat-shaded primitive walls.
- **ADR-001 · Zero-dependency `.glb` loader:** Instead of downloading or bundling `GLTFLoader.js`, a small `~180`-line ES module decodes Sculta's standard glTF 2.0 binary chunks directly into Three.js cel-shaded toon materials with `EdgesGeometry` ink outlines.
- **ADR-002 · Keep Sculta source scripts in `misc/sculta/`:** Preserves parametric repeatability so props can be tweaked and re-exported in ~100 ms.
- **ADR-003 · Pure monochrome world + color canvases:** Only Octavane's six featured website canvases carry full color; architectural accents remain restrained to burnt orange (`#C84308` / `#FF6B2B`).
- **ADR-004 · Scroll-driven spline + direct chapter rail:** Delivers cinematic walkthrough pacing without wheel-inertia hijacking, paired with instant jumps for visitors in a hurry.
