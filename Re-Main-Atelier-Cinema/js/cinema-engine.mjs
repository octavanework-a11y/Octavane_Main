import { GALLERY_ACTS } from '../data/gallery-chapters.mjs';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * Pure GPU-composited 2.5D Photographic Cinema Controller.
 * Maps native document scroll (u in [0, 1]) to silky photographic cross-dissolves,
 * subtle forward Ken Burns dolly zoom straight through the open iron gate,
 * Act 1 continuous 6-plate perspective stepping, and light/dark header inversion.
 */
export function initCinemaEngine({ callbacks }) {
  const sceneLayers = Array.from(document.querySelectorAll('.scene-layer[data-scene]'));
  const sceneImgs = new Map(sceneLayers.map((el) => [el.dataset.scene, el.querySelector('img')]));
  const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  let targetU = 0;
  let currentU = 0;
  let activeActId = 'gate';
  let activePlateIdx = 0;
  let rafId = 0;
  let paused = false;

  const readScrollU = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return clamp(window.scrollY / maxScroll, 0, 1);
  };

  targetU = readScrollU();
  currentU = targetU;

  window.addEventListener('scroll', () => {
    targetU = readScrollU();
  }, { passive: true });

  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    paused = document.hidden;
  });

  const scrollToU = (u, instant = false) => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({
      top: clamp(u, 0, 1) * maxScroll,
      behavior: instant || reducedMotionMq.matches ? 'instant' : 'smooth'
    });
  };

  const scrollToAct = (actId) => {
    const act = GALLERY_ACTS.find((a) => a.id === actId);
    if (act) scrollToU(act.anchor);
  };

  const focusPlate = (index) => {
    const safe = clamp(index, 0, 5);
    activePlateIdx = safe;
    const plateU = 0.175 + (safe + 0.5) * ((0.44 - 0.175) / 6);
    scrollToU(plateU);
    callbacks.onPlateChange?.(safe);
  };

  /**
   * Computes crisp overlapping opacity weights for each photographic backdrop.
   */
  const computeWeights = (u) => {
    const gOut = 1 - smoothstep(0.11, 0.18, u);
    const hIn = smoothstep(0.10, 0.17, u);
    const hOut = 1 - smoothstep(0.41, 0.48, u);
    const aIn = smoothstep(0.41, 0.48, u);
    const aOut = 1 - smoothstep(0.55, 0.62, u);
    const dIn = smoothstep(0.55, 0.62, u);
    const dOut = 1 - smoothstep(0.74, 0.80, u);
    const mIn = smoothstep(0.74, 0.80, u);
    const mOut = 1 - smoothstep(0.85, 0.91, u);
    const cIn = smoothstep(0.85, 0.91, u);

    return {
      gate: gOut,
      gallery: hIn * hOut,
      archive: aIn * aOut,
      doors: dIn * dOut,
      master: mIn * mOut,
      contact: cIn
    };
  };

  const tick = () => {
    rafId = window.requestAnimationFrame(tick);
    if (paused) return;

    const reduced = reducedMotionMq.matches;
    const ease = reduced ? 1 : 0.1;
    currentU += (targetU - currentU) * ease;
    pointer.sx += (pointer.x - pointer.sx) * (reduced ? 1 : 0.08);
    pointer.sy += (pointer.y - pointer.sy) * (reduced ? 1 : 0.08);

    const activeAct = GALLERY_ACTS.find((a) => currentU >= a.start && currentU <= a.end) || GALLERY_ACTS[GALLERY_ACTS.length - 1];
    if (activeAct.id !== activeActId) {
      activeActId = activeAct.id;
      callbacks.onActChange?.(activeAct.id, activeAct);
    }

    if (activeActId === 'gallery') {
      const norm = clamp((currentU - 0.175) / (0.44 - 0.175), 0, 0.999);
      const nextPlate = Math.floor(norm * 6);
      if (nextPlate !== activePlateIdx) {
        activePlateIdx = nextPlate;
        callbacks.onPlateChange?.(activePlateIdx);
      }
    }

    callbacks.onFrame?.({ u: currentU, actId: activeActId, plateIdx: activePlateIdx, pointer });

    /* Drive GPU-composited cross-dissolve & subtle dolly zoom across all 6 photos */
    const weights = computeWeights(currentU);
    const px = reduced ? 0 : -pointer.sx * 12;
    const py = reduced ? 0 : -pointer.sy * 8;

    sceneLayers.forEach((layer) => {
      const key = layer.dataset.scene;
      const w = weights[key] ?? 0;
      layer.style.opacity = w.toFixed(4);
      layer.style.visibility = w > 0.002 ? 'visible' : 'hidden';

      const img = sceneImgs.get(key);
      if (!img) return;

      let scale = 1.03;
      if (!reduced) {
        if (key === 'gate') {
          /* Gentle luminous foyer entrance establishing view flowing straight into the hall */
          scale = 1.01 + smoothstep(0.0, 0.17, currentU) * 0.10;
        } else if (key === 'gallery') {
          scale = 1.04 + smoothstep(0.12, 0.46, currentU) * 0.14;
        } else if (key === 'archive') {
          scale = 1.24 + smoothstep(0.42, 0.58, currentU) * 0.08;
        } else if (key === 'doors') {
          scale = 1.02 + smoothstep(0.56, 0.78, currentU) * 0.08;
        } else if (key === 'master') {
          scale = 1.02 + smoothstep(0.76, 0.89, currentU) * 0.07;
        } else if (key === 'contact') {
          scale = 1.01 + smoothstep(0.87, 1.0, currentU) * 0.05;
        }
      }

      img.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
    });
  };

  rafId = window.requestAnimationFrame(tick);

  return {
    scrollToAct,
    focusPlate,
    destroy() {
      window.cancelAnimationFrame(rafId);
    }
  };
}
