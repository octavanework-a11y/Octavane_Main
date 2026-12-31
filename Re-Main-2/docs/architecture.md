# Architecture

## Overview

`Re-Main-2/` upgrades Octavane's quiet editorial positioning with restrained inertial motion (`Lenis` + `GSAP ScrollTrigger`), tighter portfolio curation, a desktop cursor-tracked client archive, a full-height slide-over case drawer, and an interactive studio partnering workbench.

## Sections

1. **Header (`.site-header`)**: Solid `#F7F6F2` sticky bar with Octavane mark, 4 links (`Work`, `Partnering`, `Studio`, `Contact`), and mobile `Menu` / `Close` drawer (`#mobile-nav`).
2. **Hero (`#home`)**: Instant-paint display headline (`<h1>` always at `opacity: 1`), mono meta bar, concise positioning, `Model` and `Focus` facts, and two quiet actions.
3. **Selected Work (`#work`)**:
   - Curated 6-project layout: `01 Odd Assembly` lead 7:5 plate, staggered `02–05` editorial grid (`Katori Kitchen`, `Luxe Interiors`, `V'YU Industries`, `Mira Roams`), and `06 Everyday Tracker` closing spotlight.
   - Inner `[data-parallax-img]` elements have `112%` height and `calc(100% + 16px)` width inside `overflow: hidden` `16:9` frames to combine right-edge scrollbar cropping with safe GSAP `yPercent` parallax.
   - Expandable `Full client archive (04)` disclosure (`#client-archive-panel`) containing `07 Linkway Broadband`, `08 Prathamesh Broadband`, `09 WC Broadband`, and `10 Faiz Dental Clinic`, plus a desktop `(pointer: fine)` cursor-tracked `.archive-preview` plate powered by `gsap.quickTo`.
4. **Partnering Workbench (`#partnering`)**: Single-row scrollable ARIA `tablist` (`White-label build`, `Overflow sprint`, `Direct build`) using `hidden="until-found"` panels with inner wrappers, 4-stage workflow grid, deliverables list, and CTA buttons that pre-select the matching topic radio in `#enquiry-form`.
5. **Studio (`#studio`)**: Grounded two-engineer overview (`Naman Jain` & `Soham Pandit`) and 4 architectural standards rows.
6. **Contact & Footer (`#contact`)**: Deep ink (`#111110`) closing band with copyable email (`octavane.work@gmail.com`), accessible enquiry form (`mailto:` fallback or configurable `data-endpoint`), oversized `octavane.` typographic signature, and minimal footer.
7. **Case Drawer (`#case-drawer`)**: Right-docked full-height native `<dialog closedby="any">` hydrated from `src/data/projects.js` with `Prev`/`Next` cycling (buttons + arrow keys), 2×2 engineering & craft notes grid, Lenis pause/resume lock, and focus restoration.

## Boundaries & Constraints

- Zero location-specific elements (no clocks, timezones, cities, or regions).
- Zero em-dashes in copy, metadata, or data files.
- Full `prefers-reduced-motion: reduce` safety (Lenis and ScrollTrigger bypass cleanly to static visible states).
