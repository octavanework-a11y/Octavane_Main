# Changelog

## 2026-12-31 · 3D Painter Concept v1 (`Re-Main-Atelier-3D`)
- Kept `Main/`, `Re-Main/`, and `Re-Main-Atelier/` untouched as safe backups.
- Vendored `three@0.172.0` (`three.module.min.js` + `three.core.min.js`) locally inside `vendor/`.
- Built `js/painter-rig.mjs` featuring a cel-shaded monochrome cartoony painter figurine with inverted-hull outlines, blinking eyes, cursor tracking, walk cycle, spin-hop hat swap, studio easel, and 6 lineage hat/prop sets (including Merwan Bakery chef toque homage).
- Built `js/atelier-3d.mjs` projecting DOM `.painter-slot` alcoves into 3D frustum coordinates with dark-band lighting interpolation, click-to-wave, and horizontal drag-to-spin on the Lineage stage.
- Connected `index.html`, `styles.css`, and `js/main.mjs` with curator speech notes in the gallery, 6-card Lineage switcher, and enquiry topic pills that swap the 3D painter's hat live beside the Blank Canvas.
