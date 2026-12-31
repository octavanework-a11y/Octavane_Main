# Bugs & Fixes

## Prevented During Architecture
- **CSS `transform` fighting GSAP parallax**: Scoped CSS hover rule on `[data-parallax-img]` to `transition: scale` (separate property from GSAP `yPercent` transform).
- **Empty hidden tab strips**: Placed all padding, borders, and backgrounds on `.workbench-panel__inner` rather than `[role="tabpanel"]` so `hidden="until-found"` collapses cleanly.
- **Background scroll under Case Drawer**: Called `pauseScroll()` / `resumeScroll()` on `<dialog>` open and `close` events.
- **Relative font URLs under Vite `base: './'`**: Moved `@font-face` rules for `Manrope` and `Bodoni Moda` italic into `index.html` using `./assets/...`.
- **Zero location/timezone leaks**: Excluded all clocks, timezones, and region words from code and copy.

## Resolved in Initial Browser QA (`1440×900` & `390×844`)
- **Floating `#archive-preview` visible on narrow simulated pointer viewports**: Added `(max-width: 900px)` guard in CSS (`display: none !important`), tightened JS `matchMedia` to include `(min-width: 901px)`, and added a `resize` hide listener.
- **Desktop archive preview covering row title**: Repositioned `#archive-preview` cleanly above the cursor (`clientY - previewHeight - 24`, flipping below only near the top edge) so the row title, category, domain, and actions remain uncovered.
- **Mobile Partnering tab scroll affordance**: Tightened tab spacing at `<= 560px` and added a right-edge horizontal fade mask on `.workbench-tabs` to signal horizontal scroll cleanly.

## Active Issues
- None. Verified clean across `1440×900` desktop and `390×844` mobile with zero console errors, zero failed requests, and zero horizontal overflow.
