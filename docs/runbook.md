# Runbook

## Local Preview
```powershell
cd C:\Users\naman\Documents\Antigravity\Projects\Octavane\Main
python -m http.server 8765 --bind 127.0.0.1
```
Open `http://127.0.0.1:8765/`.

## Branch & Release Workflow
- `main`: **Never commit here** — reserved for `V0 Live`.
- `Ideations-by-Naman`: Active branch for all `v0.x` batches.
- Per-version frozen snapshot:
  ```powershell
  git branch v0.x
  git push -u origin v0.x
  git tag -a v0.x -m "v0.x: <summary>"
  git push origin refs/tags/v0.x
  gh release create v0.x --repo octavanework-a11y/Octavane_Main --title "v0.x — <title>" --notes "<notes>"
  ```

## Multi-Version GitHub Pages (`gh-pages`)
- Each version tag is exported via `git archive <tag>` into its own subfolder (`/v0-live/`, `/v0.1/`, etc.) on the orphan `gh-pages` branch, with `.nojekyll` and a launcher `index.html`.
- One-time repo owner setup (if `has_pages` is `false`):
  1. Open `https://github.com/octavanework-a11y/Octavane_Main/settings/pages`.
  2. Under **Build and deployment → Source**, pick **Deploy from a branch**.
  3. Select branch **`gh-pages`** and folder **`/ (root)`**, then click **Save**.
  4. Preview hub URL: `https://octavanework-a11y.github.io/Octavane_Main/`
     - V0 Live: `https://octavanework-a11y.github.io/Octavane_Main/v0-live/`
     - v0.1: `https://octavanework-a11y.github.io/Octavane_Main/v0.1/`
     - Re-Main 2.0: `https://octavanework-a11y.github.io/Octavane_Main/re-main-2/`
     - Re-Main Atelier 3D: `https://octavanework-a11y.github.io/Octavane_Main/re-main-atelier-3d/`
     - Re-Main Atelier Cinema: `https://octavanework-a11y.github.io/Octavane_Main/re-main-atelier-cinema/`
