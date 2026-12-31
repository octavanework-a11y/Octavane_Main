# Bugs and Fixes

## Resolved
1. **Tall-hat headroom & gallery header clearance**
   - **Cause**: Scaling the 3D figurine by `slotWorldH / 2.55` measured head-to-feet without tall hats, letting the Chef's Toque and Automator's antenna orb poke slightly above `.lineage-stage` and letting the small gallery curator beret kiss the sticky header.
   - **Fix**: Updated `atelier-3d.mjs` scaling divisors (`3.0` with easel, `3.25` without easel) and added `z-index: 120; isolation: isolate;` on `.site-header`. Verified clean headroom in `gallery-3d-desktop-v2.png`, `lineage-maitre-desktop-v2.png`, and `lineage-alchemist-desktop-v2.png`.
2. **Left-hand prop orientations**
   - **Cause**: Arm pitch (`shoulder` + `elbow` bends) rotated the Maître d' service cloche and Tinkerer interlocking gears sideways/edge-on.
   - **Fix**: Counter-tilted `trayGroup`, `gearCluster`, and `palette` inside `js/painter-rig.mjs` and adjusted the `contact` arm gesture so the domed cloche sits level horizontally, all 3 gears face the camera cleanly, and the brush gestures visibly toward the blank canvas. Verified in v2 screenshots.
