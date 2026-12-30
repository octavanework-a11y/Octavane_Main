# Roadmap & Ideation

## Active Sequence
1. **`V0 Live`** — Done. Pure baseline on `main` & `v0-live`.
2. **`v0.1`** — Active. Default Light Mode + clean Light/Dark toggle on `Ideations-by-Naman`. Pause for live review after push.
3. **`v0.2`** — Queued. Desktop & mobile scroll optimization (native scroll-linked fluid dynamics, remove scroll-lock traps, replace `setInterval` pollers with `IntersectionObserver`).
4. **`v0.3`** — Queued. Stripe Press-inspired 3D bookshelf upgrade using ultra-smooth, lightweight CSS 3D (board overhang, layered page block, hover peek, 3/4 tilt, pointer specular sheen, per-book ambient tint, minimal volume bar).

## Explicit Non-Goals
- **No heavy WebGL/Three.js runtime** for the bookshelf (must stay fast and non-laggy on mid-range phones).
- **No copy, branding, or structural redesign** — preserve Octavane's existing layout, projects, typography, and studio voice.
- **No build-step migration** (no React/Vite/Tailwind rewrite unless explicitly requested later).
- **Do not push unapproved ideations to `main`** — keep `main` locked at `V0 Live`.
