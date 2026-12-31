# Task Checklist

## Completed
- [x] Scaffold `Re-Main-Atelier-3D/` leaving `Main/`, `Re-Main/`, and `Re-Main-Atelier/` untouched
- [x] Copy real fonts, licenses, `_headers`, `favicon.svg`, `404.html`, `data/projects.mjs`, and 10 screenshots
- [x] Vendor offline `three@0.172.0` (`three.module.min.js` + `three.core.min.js`) into `vendor/`
- [x] Build articulated cel-shaded 3D cartoony painter rig + easel + 6 swappable lineage hat/prop sets (`js/painter-rig.mjs`)
- [x] Build persistent transparent WebGL viewport controller tracking DOM `.painter-slot` alcoves (`js/atelier-3d.mjs`)
- [x] Build `index.html`, `styles.css`, and `js/main.mjs` with zero em-dashes and full keyboard/reduced-motion support
- [x] Create Project Knowledge Hub (`index.md` + `docs/*`)

## Verification Gates
- [x] Static checks: zero em-dashes, all assets & vendored modules present
- [x] Desktop (`1440px`) browser QA: WebGL active, `0` console errors, `0` failed requests, `0px` horizontal overflow, screenshots inspected
- [x] Mobile (`390px`) browser QA: `0px` horizontal overflow, mobile drawer works, screenshots inspected
- [x] Verify 3D hat swaps (`The Family Maître d'`, `The Cousin Tinkerer`, `The Sibling Automator`), dark-band header inversion, `Copy address`, `<dialog>`, and `© 2027 Octavane`
