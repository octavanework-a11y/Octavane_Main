# Architecture

## Overview

Octavane is a zero-build static studio website organized into four vertical sections with progressive enhancement and minimal ES module JavaScript:

1. **Opening & Hero (`opening.*`, `home.*`, `hero-orbit.mjs`, `hero-playback.mjs`)**
   - Vector curtain intro (`sessionStorage`-gated once per session).
   - Split editorial headline + SVG orbital backdrop (`.hero-orbit`) + 4 interactive preview cards (`Luxe`, `Linkway`, `Katori`, `V’YU`).
2. **Bookshelf Portfolio (`bookshelf.*`, `bookshelf-model.mjs`, `project-dialog.mjs`, `projects.mjs`)**
   - 10 CSS 3D hardcover volumes driven by sticky vertical scroll, horizontal drag/swipe, wheel, and keyboard arrows.
   - Clicking any volume opens the native `<dialog id="project-dialog">` via a shared-element zoom morph.
3. **Belief Manifesto (`statement.*`, `statement-beats.mjs`)**
   - 5-beat sticky scroll sequence: Intro → Copy/Paste/Repeat → Browser Tunnel → Contrast Sheet (`#18191a` in Light Mode / `#eeeae1` in Dark Mode) → Orange Wipe.
4. **Services Playground & Contact (`playground/*`, `section04.*`)**
   - Interactive 6-service showcase backed by a procedural 2D `<canvas>` (`PlaygroundScene`) + accessible portal modal (`.opg__portal`).
   - Contact enquiry form (`mailto:` draft fallback or configured endpoint) + giant editorial footer.

## Theming Layer (`v0.1`)

- **Default**: Light Mode (`data-theme="light"`, warm alabaster `#f6f2ea`, warm stone `#ede8de`, `#141616` ink, `#ff6614` / `#c43d00` orange).
- **Override**: Stored in `localStorage['octavane:theme']` (`'light'` or `'dark'`).
- **FOUC Prevention**: Synchronous inline script in `<head>` runs before stylesheets, sets `document.documentElement.dataset.theme`, `<meta name="color-scheme">`, and `<meta name="theme-color">`.
- **Cascade**: `theme.css` loads last in `<head>` so semantic tokens override base dark styles cleanly without duplicating layout geometry.
- **Non-CSS Surfaces**:
  - Hero SVG `#orbit-core` & `.orbit-horizon` bind to `--orbit-*` CSS variables.
  - `project-dialog.mjs` reads `--dialog-bg`, `--dialog-border`, `--dialog-shadow` before running Web Animations.
  - `playground/scene-engine.mjs` switches between `LIGHT_PALETTE` and `DARK_PALETTE` on `octavane:theme-change`.

## Branch & Preview Topology

```text
main (frozen)  ──▶ V0 Live (55c353c) [branch: v0-live, tag: v0-live]
Ideations-by-Naman ──▶ v0.1 [branch: v0.1, tag: v0.1] ──▶ (future v0.2, v0.3)
gh-pages (orphan)  ──▶ /index.html launcher + /v0-live/ + /v0.1/
```
