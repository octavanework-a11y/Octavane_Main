# Runbook

## Local Preview
From `Re-Main-Atelier-3D/`:

```powershell
python -m http.server 8789 --bind 127.0.0.1
```

Open `http://127.0.0.1:8789/`.

## QA Checklist
1. Confirm WebGL initialized (`documentElement` does not have `no-webgl`) with `0` console errors and `0` failed requests.
2. Confirm `0px` horizontal overflow at `1440px` desktop and `390px` mobile.
3. Inspect the 3D painter visually in Hero, Gallery curator strip, Lineage stage (Maître d' toque + Tinkerer gears), Studio alcove, and Dark Blank Canvas contact band.
4. Confirm gallery `Next`/marker controls, curator speech note updates, `<dialog>` project notes, header `.is-dark` inversion, `Copy address`, and `© 2027 Octavane` footer.
