# Task Checklist

## Phase 0 — `V0 Live` Baseline
- [x] Preserve original `.zip` archives in `misc/` (excluded from Git via `.gitignore`)
- [x] Extract `octavane_currentworking_12-11-2026.zip` into `Main/`
- [x] Initialize Git on `main`, push `V0 Live` to `octavanework-a11y/Octavane_Main`
- [x] Create frozen `v0-live` branch, annotated tag `v0-live`, and GitHub Release `V0 Live — Baseline`
- [x] Create `Ideations-by-Naman` side branch (`main` remains strictly at `V0 Live`)

## Batch 1 — `v0.1` Default Light Mode + Toggle (Active)
- [x] Add `theme.css` (editorial Light Mode default, faithful Dark Mode preservation, forced-colors safe)
- [x] Add `theme.js` (persistence, cross-tab sync, `octavane:theme-change` event)
- [x] Add zero-FOUC inline script, `<meta name="color-scheme">`, and `.theme-toggle` to `index.html`
- [x] Theme hero `<svg class="hero-orbit">` fills/strokes via CSS variables
- [x] Update `404.html` with matching theme tokens and relative paths
- [x] Replace hardcoded dark animation colors in `project-dialog.mjs` with computed CSS variables
- [x] Add Light/Dark palettes and live redraw listener to `playground/scene-engine.mjs`
- [x] Create Knowledge Hub (`index.md` + `docs/`)
- [x] Verify desktop (`1440×900`) and mobile (`390×844`) visually in both Light and Dark modes (0 console errors, 0 failed requests, Dark Mode contrast & mobile header overflow fixed)
- [x] Commit & push `v0.1` on `Ideations-by-Naman`, branch `v0.1`, tag `v0.1`, and Release
- [x] Publish multi-version `gh-pages` preview hub (`/v0-live/`, `/v0.1/`)
- [ ] Pause for user live review before starting Batch 2 (`v0.2`)

## Queued After Live Review
- [ ] Batch 2 (`v0.2`): Desktop & mobile scroll optimization (remove scroll-lock traps & polling)
- [ ] Batch 3 (`v0.3`): Lightweight, silky-smooth Stripe Press-inspired 3D bookshelf upgrade
