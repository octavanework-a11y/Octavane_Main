# Architecture Decision Records (ADRs)

## ADR-001: Keep `main` strictly at `V0 Live`; iterate on `Ideations-by-Naman`
- **Decision**: `main` holds only the unmodified `V0 Live` baseline. All experimental/iterative versions (`v0.1`, `v0.2`, `v0.3`) live on `Ideations-by-Naman` with frozen per-version branches and tags.
- **Why**: Guarantees the live production baseline stays untouched and independently reviewable by teammates.

## ADR-002: Light Mode as default via `theme.css` cascade override
- **Decision**: Load `theme.css` last in `<head>` with `:root[data-theme="light"]` as default (persisted in `localStorage['octavane:theme']`, set synchronously before paint) rather than rewriting all 8 base stylesheets.
- **Why**: Minimizes diff surface, eliminates Dark Mode regressions, and prevents FOUC without adding a build tool or framework.

## ADR-003: Flip Statement Beat 4 to obsidian in Light Mode
- **Decision**: In Light Mode, render Statement Beat 4 (`.cream`) as warm charcoal `#18191a` with cream typography `#f5f1e9` and orange accents `#ff761a`.
- **Why**: Preserves the dramatic visual contrast interruption that Beat 4 delivers in Dark Mode.

## ADR-004: Zero-dependency CSS 3D for `v0.3` Bookshelf
- **Decision**: Upgrade the `v0.3` bookshelf using optimized CSS 3D + pointer-reactive specular sheen rather than Three.js WebGL.
- **Why**: Octavane sells fast, crafted websites — avoiding a heavy WebGL runtime keeps load times instant and phone frame rates smooth.

## ADR-005: Multi-version GitHub Pages preview hub (`gh-pages`)
- **Decision**: Publish frozen snapshots into `/v0-live/` and `/v0.1/` (plus future `/v0.2/`, `/v0.3/`) on an orphan `gh-pages` branch with a launcher `index.html`.
- **Why**: Provides permanent, independent review links for the team without keeping a local PC running.
