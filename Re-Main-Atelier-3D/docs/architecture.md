# Architecture

## Overview
A single persistent transparent WebGL canvas (`#atelier-canvas`, `position: fixed; inset: 0; pointer-events: none; z-index: 30;`) renders one articulated 3D cartoony painter figurine across every section of the page. Dedicated `.painter-slot[data-painter-scene]` DOM containers reserve clear whitespace so the 3D character travels cleanly alongside copy without overlapping headings, buttons, or framed canvases.

## Six Lineage Personas (`js/painter-rig.mjs`)
Inspired by Merwan Bakery's storytelling lineage murals:
1. `painter` (**The Painter**): French beret, paintbrush with burnt-orange tip, kidney palette (`Custom Brand & Editorial Websites`).
2. `draftsman` (**The Twin Draftsman**): Architectural visor cap, drafting compass, T-square ruler (`White-Label & Overflow Engineering`).
3. `tinkerer` (**The Cousin Tinkerer**): Watchmaker headband loupe, precision tweezers, 3 continuously spinning interlocking gears (`Web Apps & Digital Products`).
4. `alchemist` (**The Sibling Automator**): Inventor cap with coiled antenna + glowing burnt-orange spark orb, conductor baton, orbiting 3D node-graph cluster (`AI & Workflow Automation`).
5. `maitre` (**The Family Maître d'**): Tall fluted chef's toque, domed service cloche tray, menu card (`Digital Menus & Ordering`).
6. `pressman` (**The Uncle Pressman**): Flat press cap, magnifying glass, rolled proof sheet (`Site Care & Performance`).

## Rendering & Lighting
- **Cel-shaded clay + ink:** `THREE.MeshToonMaterial` with a 3-step `DataTexture` gradient map + `THREE.BackSide` inverted-hull outlines.
- **No-WebGL fallback:** If WebGL initialization throws, `no-webgl` is added to `<html>` so static fallback captions show inside each `.painter-slot`.
- **Dark-band mood shift:** Entering `#contact` (`#111110`) smoothly interpolates rim/key light intensity, outline contrast, and canvas emissive highlight while `.site-header` inverts to `.is-dark`.
