import * as THREE from '../vendor/three.module.min.js';
import { createPainterRig } from './painter-rig.mjs';

/**
 * Persistent full-viewport WebGL controller.
 * Tracks dedicated `.painter-slot[data-painter-scene]` DOM elements and
 * smoothly guides the single 3D painter across the page without overlapping copy.
 */
export function initAtelier3D() {
  const canvas = document.getElementById('atelier-canvas');
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch {
    document.documentElement.classList.add('no-webgl');
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();

  /* Perspective camera at z=12 with clean subtle parallax depth */
  const FOV = 32;
  const CAM_Z = 12;
  const camera = new THREE.PerspectiveCamera(FOV, window.innerWidth / window.innerHeight, 0.5, 40);
  camera.position.set(0, 0, CAM_Z);

  /* Studio lighting (interpolates smoothly on dark Blank Canvas contact band) */
  const hemi = new THREE.HemisphereLight(0xFFFFFF, 0xD2CEC4, 0.95);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xFFFDF8, 1.35);
  keyLight.position.set(4.5, 6.2, 7.5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xFFE7DA, 0.55);
  rimLight.position.set(-5.0, 3.2, -3.5);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xFFFFFF, 0.35);
  fillLight.position.set(-3.5, -1.5, 4.5);
  scene.add(fillLight);

  const rig = createPainterRig();
  scene.add(rig.root);

  const slots = Array.from(document.querySelectorAll('.painter-slot[data-painter-scene]'));
  const contactBand = document.getElementById('contact');
  const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

  const state = {
    scene: 'hero',
    persona: 'painter',
    pointerX: 0,
    pointerY: 0,
    userSpin: 0,
    galleryDir: 1,
    darkFactor: 0
  };

  let curX = 0;
  let curY = 0;
  let curScale = 1;
  let initialized = false;
  let lastTime = performance.now();
  let rafId = 0;

  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });

  window.addEventListener(
    'pointermove',
    (e) => {
      state.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      state.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true }
  );

  /* Click-to-wave & drag-to-spin directly on `.painter-slot` interactive regions */
  let dragging = false;
  let dragStartX = 0;
  let spinAtStart = 0;
  let movedDist = 0;

  slots.forEach((slot) => {
    slot.addEventListener('pointerdown', (e) => {
      if (slot.dataset.painterScene === 'services') {
        dragging = true;
        dragStartX = e.clientX;
        spinAtStart = state.userSpin;
        movedDist = 0;
        slot.setPointerCapture?.(e.pointerId);
      } else {
        rig.triggerWave();
      }
    });

    slot.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - dragStartX;
      movedDist = Math.abs(dx);
      state.userSpin = spinAtStart + dx * 0.014;
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      if (movedDist < 6) {
        rig.triggerWave();
      }
    };
    slot.addEventListener('pointerup', endDrag);
    slot.addEventListener('pointercancel', endDrag);
  });

  /**
   * Projects a DOMRect center & height into 3D world space on the z=0 plane.
   */
  const worldHeightAtZero = () => 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAM_Z;

  const findActiveSlot = () => {
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    let bestSlot = null;
    let bestScore = 0;

    for (const slot of slots) {
      const r = slot.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const visTop = Math.max(0, r.top);
      const visBot = Math.min(vh, r.bottom);
      const visH = Math.max(0, visBot - visTop);
      if (visH <= 0) continue;

      const visFraction = visH / Math.min(r.height, vh);
      const centerDist = Math.abs((r.top + r.bottom) * 0.5 - vh * 0.48) / vh;
      const score = visFraction - centerDist * 0.35;

      if (r.right > 0 && r.left < vw && score > bestScore) {
        bestScore = score;
        bestSlot = { slot, rect: r, visFraction };
      }
    }
    return bestSlot;
  };

  const renderFrame = (now) => {
    rafId = window.requestAnimationFrame(renderFrame);
    const dt = (now - lastTime) * 0.001;
    lastTime = now;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const worldH = worldHeightAtZero();
    const worldW = worldH * (vw / vh);

    const active = findActiveSlot();
    const targetDark = contactBand
      ? contactBand.getBoundingClientRect().top <= vh * 0.58
        ? 1
        : 0
      : 0;

    const reduced = reducedMotionMq.matches;
    state.darkFactor += (targetDark - state.darkFactor) * (reduced ? 1 : Math.min(1, dt * 6));

    /* Update lighting mood between Warm Paper Gallery and Dramatic Dark Blank Canvas */
    hemi.intensity = 0.95 + state.darkFactor * 0.28;
    keyLight.intensity = 1.35 + state.darkFactor * 0.35;
    rimLight.intensity = 0.55 + state.darkFactor * 1.15;
    rimLight.color.setHex(0xFFE7DA).lerp(new THREE.Color(0xFFAA7C), state.darkFactor * 0.45);
    fillLight.intensity = 0.35 + state.darkFactor * 0.4;

    if (!active) {
      rig.root.visible = false;
      renderer.render(scene, camera);
      return;
    }

    rig.root.visible = true;
    const { slot, rect } = active;
    const newScene = slot.dataset.painterScene || 'hero';
    if (newScene !== state.scene) {
      state.scene = newScene;
      if (newScene !== 'services') state.userSpin = 0;
    }

    /* Convert slot screen coordinates to world coordinates on z=0 */
    const cxPx = rect.left + rect.width * 0.5;
    const bottomPx = rect.bottom - rect.height * 0.06;

    const targetX = ((cxPx / vw) - 0.5) * worldW;
    const targetY = (0.5 - (bottomPx / vh)) * worldH;

    /* Scale figure cleanly with generous headroom for tall hats (Chef's Toque & Antenna Orb) */
    const slotWorldH = (rect.height / vh) * worldH;
    const hasEasel = newScene === 'hero' || newScene === 'contact';
    const rawScale = hasEasel
      ? Math.min(slotWorldH / 3.0, ((rect.width / vw) * worldW) / 2.85)
      : Math.min(slotWorldH / 3.25, ((rect.width / vw) * worldW) / 1.9);
    const targetScale = Math.max(0.24, Math.min(1.55, rawScale));

    if (!initialized || reduced) {
      curX = targetX;
      curY = targetY;
      curScale = targetScale;
      initialized = true;
    } else {
      const k = Math.min(1, dt * 7.2);
      curX += (targetX - curX) * k;
      curY += (targetY - curY) * k;
      curScale += (targetScale - curScale) * k;
    }

    const dist = Math.hypot(targetX - curX, targetY - curY);
    const walkSpeed = Math.min(1.2, dist * 0.85);

    rig.root.position.set(curX, curY, 0);
    rig.root.scale.setScalar(curScale);

    rig.update(dt, {
      scene: state.scene,
      walkSpeed,
      pointerX: state.pointerX,
      pointerY: state.pointerY,
      userSpin: state.userSpin,
      reducedMotion: reduced,
      darkFactor: state.darkFactor,
      galleryDir: state.galleryDir
    });

    renderer.render(scene, camera);
  };

  rafId = window.requestAnimationFrame(renderFrame);

  return {
    setPersona(id, withBounce = true) {
      state.persona = id;
      rig.setPersona(id, withBounce);
    },
    triggerWave() {
      rig.triggerWave();
    },
    nudgeGallery(direction = 1) {
      state.galleryDir = direction >= 0 ? 1 : -1;
      rig.triggerWave();
    },
    destroy() {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      renderer.dispose();
    }
  };
}
