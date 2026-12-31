# Bugs & Fixes

## Verified During Photographic 2.5D Upgrade QA
- **`painter-welcome.png` alpha extraction:** Edge-seeded flood-fill removed the `#FFFFFF` backdrop while keeping the white artist smock intact; tuned lower threshold (`y > 0.855 * h`) to preserve pocket shading and erased one small stray floor shadow sliver.
- **Act 3 3D door `<span>` sizing:** Added `display: block` / `display: flex` to `.studio-door`, `.door-frame`, `.door-leaf__panel`, `.door-leaf__knob`, and `.door-caption` so all 6 paneled doors render full-height with crisp 3D hinge swings and zero mobile row collision.
- **Act 2 Archive smoked-oak shelf collision:** Positioned `.desk-surface` absolutely behind `.roll-tube` (`bottom: 72px`) with `margin-top: 28px` on `.roll-tag` so all 4 titles and domains sit cleanly on warm paper below the dark shelf edge.
- **Act 1 caption & side-bleed:** Moved `.museum-frame__label` above the top-right bezel (`top: -24px`), hid `left-2`/`right-2` flanking frames, and enforced `pointer-events: none` on inactive `.act-hud` layers so zero bleed or CTA occlusion occurs during transitions.
- **`#project-dialog` desktop scrollbar:** Set `.dialog-aperture { max-height: 44vh; }` and tighter padding so the modal fits cleanly inside `1440x900` with zero internal scrollbar.

## Verified During Build
- **`gallery-arch.sculta` gothic arch fill:** `fillet2d` on the opening rounded the arch corners below the circular rim. Replaced with exact `box` + `cyl` semicircular cutout (`WT=ok`).
- **`gate-leaf.sculta` syntax:** Replaced unsupported `enumerate()` with `range(8)` and `ring_segs=` with `rings=`.
- **`directors-desk.sculta` lamp arm offset:** Switched cylinder rotations to exact `sweep(circle2d(...), [...])` 3D rail paths with joint spheres so both architect lamps connect cleanly with zero gaps.
- **`door-leaf` hinge alignment:** Verified exported glTF `Z` normals via Node and anchored the right-jamb hinge at `x = +0.60` with `rotation.y = Math.PI` so the paneled face and burnt-orange knob face `+Z` and swing smoothly inward.
- **`painter-rig.mjs` yaw/spin accumulation:** Restored direct `baseYaw + spinOffset` assignment instead of additive accumulation during persona-swap hops.

## Verified During Visual QA Pass
- **Act 0 plaque / keystone overlap:** Raised `OCTAVANE GALLERY · NAMAN JAIN & SOHAM PANDIT` plaque onto the upper black cornice fascia (`y = 4.93, z = 2.57`) completely clear of the burnt-orange keystone.
- **Act 1 camera / painter occlusion:** Moved painter beside each painting at `scale = 0.84` and pulled gallery spline knots back along `+Z` so every full-color canvas reads unobstructed.
- **Act 3 6-door panoramic framing:** Pulled camera back to `z = -35.6`, compacted `.door-card`, and added smooth horizontal `doorLookOffsetX` panning so active open doors (`03 Tinkerer`, `05 Maître d'`) frame dead-center.
- **Act 4 Master Room separation:** Shifted `directors-desk` to `x = +1.65` and painter to `x = +0.05` so both sit clearly beside the left editorial card.
- **Act 5 Blank Canvas framing:** Positioned painter + easel at `x = -1.95` inside the nocturnal spotlight pool and tightened `.contact-panel` (`455px`) so both character and blank canvas sit unobstructed on desktop and above the card on mobile.
