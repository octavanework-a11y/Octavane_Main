# Bugs & Fixes

## Resolved in `v0.1`
- **Hardcoded dark SVG center orb**: `#orbit-core` gradient stops and `.orbit-horizon` fill were hardcoded to `#020303`/`#020404`, which would render a black hole on Light Mode. Fixed by binding stops/fills to `--orbit-*` CSS variables.
- **Dark flash during Project Dialog morph**: `project-dialog.mjs` animated to hardcoded `#1a1e1d` / `#ffffff28`. Fixed by reading live CSS custom properties (`--dialog-bg`, `--dialog-border`, `--dialog-shadow`).
- **Dark-only Services 2D canvas**: `playground/scene-engine.mjs` drew hardcoded dark hex values. Fixed with `LIGHT_PALETTE` / `DARK_PALETTE` switching on `octavane:theme-change`.
- **Root-absolute `404.html` asset paths**: Changed `/favicon.svg`, `/assets/...`, and `/` to relative paths so subfolder deployments (`/v0.1/`) resolve cleanly.
- **Dark Mode hero & services headline contrast**: `:root[data-theme="dark"]` initially did not restore `--studio-paper`, `--oct-paper`, and `--white`, leaving those variables dark after toggling from Light Mode. Restored all V0 Live dark custom properties inside `:root[data-theme="dark"]`.
- **Mobile `390px` header overflow**: Adding `.theme-toggle` beside `.header-cta` pushed `.mobile-menu-toggle` past `375px` client width. Tightened header padding/gaps/icon sizes at `@media (max-width: 520px)` so all 4 controls fit cleanly with zero horizontal overflow at `360px`, `375px`, and `390px`.
- **Duplicate `<select>` caret & active service tab seam (`v0.1` polish)**: Forced `appearance: none` + `select::picker-icon { display: none; }` on `#oct-subject`, removed duplicate `box-shadow` seam on `.opg__tab[aria-selected="true"]`, boosted Dark Mode `.theme-toggle` visibility, and deepened Light Mode `#octV5 .question` readability scrim.

## Open — Queued for `v0.2` (Scroll Optimization)
- **Hero scroll lock (`home.js`, `hero-playback.mjs`)**: First downward scroll/swipe triggers a 3.2s unskippable scroll lock and calls `preventDefault()` on `touchmove`.
- **Bookshelf trackpad inertia loop (`bookshelf.mjs`)**: Vertical `wheel` handler resets `lastWheel = now` on every incoming event during its 180ms cooldown, trapping smooth-wheel/trackpad momentum; per-frame `getBoundingClientRect()` on 11 DOM elements causes layout thrashing.
- **Statement scroll-lock & fling yank (`statement.js`)**: Non-passive `wheel`/`touchmove` handlers force ~2.1s programmatic scroll locks per beat, and `guardEntry()`/`touchend` yank mobile flings backward.
- **Idle polling timers**: Three `setInterval(..., 160)` timers (`section04.js`, `playground/playground.mjs`, `playground/v5-handoff.mjs`) wake up continuously instead of using `IntersectionObserver`.
