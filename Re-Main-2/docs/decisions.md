# Decisions (ADRs)

## ADR-001: Preserve `Main/` and `Re-Main/` (1.0) Untouched; Build 2.0 in `Re-Main-2/`
- **Decision**: Create `Re-Main-2/` as a sibling directory without modifying `Main/` (`backup/pre-intl-overhaul`) or `Re-Main/`.
- **Why**: Keeps earlier milestones 100% preserved offline for side-by-side comparison and instant rollback.

## ADR-002: Lightweight Vite + GSAP + Lenis + IBM Plex Mono
- **Decision**: Use Vite multi-page static bundling (`base: './'`, `outDir: 'dist'`) with `gsap`, `lenis`, and `@fontsource/ibm-plex-mono`.
- **Why**: Matches Octavane's proven `Gym Site Editorial` toolchain, keeps assets self-hosted with zero CDN dependency, and unlocks tactile scroll choreography and `quickTo` physics cleanly.

## ADR-003: Location-Neutral Positioning (No Clocks or Timezones)
- **Decision**: Omit all live clocks, timezone displays, city references, and region mentions from every component and metadata field.
- **Why**: Explicitly directed so the site speaks purely through visual craft, engineering rigor, and peer-to-peer clarity without location anchoring.

## ADR-004: Tighter Curation + Expandable Client Archive
- **Decision**: Present the 6 brand, editorial, and product builds on the main canvas and place the 4 commercial local-operator builds inside an expandable `Full client archive (04)` disclosure with desktop cursor-tracked previews.
- **Why**: Gives design-studio founders immediate visual confidence while staying 100% honest and keeping every shipped build accessible.

## ADR-005: Relative `@font-face` Rules in `index.html`
- **Decision**: Declare `@font-face` for `Manrope` and `Bodoni Moda` italic in `index.html` using `./assets/...`.
- **Why**: Guarantees clean relative resolution in both root (`octavane.pages.dev`) and subfolder preview deployments under `base: './'`.
