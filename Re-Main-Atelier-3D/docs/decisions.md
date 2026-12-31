# Decisions (ADRs)

## ADR-001: Preserve `Re-Main-Atelier/` as 2D Backup
- **Decision**: Build the 3D character walkthrough strictly inside sibling folder `Re-Main-Atelier-3D/`.
- **Why**: Keeps the verified 2D ink-spot monograph intact alongside `Main/` and `Re-Main/` so all three concepts can be compared side by side.

## ADR-002: Vendored Three.js r172 with Cel-Shaded Monochrome Clay Rig
- **Decision**: Vendor `three.module.min.js` + `three.core.min.js` locally and render a procedural articulated figurine using `MeshToonMaterial` + inverted-hull outlines.
- **Why**: Guarantees zero external runtime dependencies, instant local/Cloudflare Pages hosting, crisp monochrome black-and-white storybook styling with tiny burnt-orange accents, and smooth animated 6-hat swaps (spinning gears, orbiting nodes, waving arms, walk cycle).

## ADR-003: Single Fixed Canvas + Dedicated DOM `.painter-slot` Alcoves
- **Decision**: Project the 3D character into visible `.painter-slot` rectangles instead of spawning 5 separate WebGL contexts or floating over text.
- **Why**: Uses only one WebGL context (fast, safe on mobile Safari), keeps the same painter visibly traveling between sections, and guarantees zero collision with copy or framed canvases.
