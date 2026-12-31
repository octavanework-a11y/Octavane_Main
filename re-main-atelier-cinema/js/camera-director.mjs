import * as THREE from '../vendor/three.module.min.js';
import { createPainterRig } from './painter-rig.mjs';
import { buildGalleryWorld } from './gallery-world.mjs';
import { createGalleryEnvironment } from './pbr-materials.mjs';
import { GALLERY_ACTS, LINEAGE_DOORS } from '../data/gallery-chapters.mjs';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * Cohesive PBR 3D Gallery Director (Acts 0-3) seamlessly carrying the live 3D
 * character into the approved Master Room (Act 4) & Blank Canvas (Act 5) photos
 * via a calm dedicated Finale Studio Camera (zero hat-zoom or door clipping).
 */
export async function initGalleryCinema({ projects, callbacks }) {
  const canvas = document.getElementById('cinema-canvas');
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
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.background = null;
  scene.fog = new THREE.Fog(0xF1EDE5, 22, 58);

  const envTex = createGalleryEnvironment(renderer);
  scene.environment = envTex;
  if ('environmentIntensity' in scene) {
    scene.environmentIntensity = 0.65;
  }

  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.2, 85);

  const hemi = new THREE.HemisphereLight(0xFFFDF8, 0xB8AC97, 0.92);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xFFF7E9, 1.52);
  keyLight.position.set(4.5, 10.5, 11.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1.0;
  keyLight.shadow.camera.far = 36;
  const shSize = 11;
  keyLight.shadow.camera.left = -shSize;
  keyLight.shadow.camera.right = shSize;
  keyLight.shadow.camera.top = shSize;
  keyLight.shadow.camera.bottom = -shSize;
  keyLight.shadow.bias = -0.00045;
  keyLight.shadow.normalBias = 0.025;
  scene.add(keyLight);
  scene.add(keyLight.target);

  const fillLight = new THREE.DirectionalLight(0xE8EEF6, 0.42);
  fillLight.position.set(-6.0, 4.5, 6.0);
  scene.add(fillLight);

  const gallery = await buildGalleryWorld(renderer, projects);
  scene.add(gallery.world);

  const rig = createPainterRig();
  rig.root.position.set(-1.42, 0, 5.1);
  rig.root.scale.setScalar(0.88);
  rig.triggerWave();
  scene.add(rig.root);

  const painterHit = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.55, 1.15, 4, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  painterHit.position.set(0, 1.15, 0);
  painterHit.userData = { kind: 'painter' };
  rig.root.add(painterHit);

  const masterLayer = document.querySelector('.scene-layer[data-scene="master"]');
  const contactLayer = document.querySelector('.scene-layer[data-scene="contact"]');
  const masterImg = masterLayer?.querySelector('img') || null;
  const contactImg = contactLayer?.querySelector('img') || null;

  /* Continuous corridor camera spline across Acts 0-3 (gliding forward through 6 doors in Act 3) */
  const camU = [
    0.00, 0.08, 0.15,
    0.205, 0.252, 0.30, 0.348, 0.395, 0.44,
    0.475, 0.525, 0.575,
    0.595, 0.675, 0.755
  ];

  const camPoints = [
    new THREE.Vector3(0.62, 2.12, 13.0),   // 0.00  Act 0 Exterior Glass Portico
    new THREE.Vector3(0.0, 1.98, 6.2),     // 0.08  Wide open bronze/glass doors
    new THREE.Vector3(0.0, 1.96, 0.8),     // 0.15  Enter Exhibition Hall
    new THREE.Vector3(1.22, 2.04, 0.1),    // 0.205 Plate 01 Odd
    new THREE.Vector3(-1.22, 2.04, -3.45), // 0.252 Plate 02 Katori
    new THREE.Vector3(1.22, 2.04, -7.0),   // 0.30  Plate 03 Luxe
    new THREE.Vector3(-1.22, 2.04, -10.55),// 0.348 Plate 04 V'YU
    new THREE.Vector3(1.22, 2.04, -14.1),  // 0.395 Plate 05 Mira
    new THREE.Vector3(-1.22, 2.04, -17.65),// 0.44  Plate 06 Everyday
    new THREE.Vector3(0.0, 2.08, -24.0),   // 0.475 Portal #1
    new THREE.Vector3(-1.24, 2.52, -26.5), // 0.525 Act 2 Archive Desk
    new THREE.Vector3(0.0, 2.02, -34.8),   // 0.575 Portal #2
    new THREE.Vector3(0.0, 2.08, -36.8),   // 0.595 Act 3 start (Doors 01/04)
    new THREE.Vector3(0.0, 2.04, -38.6),   // 0.675 Act 3 mid (Doors 02/05)
    new THREE.Vector3(0.0, 2.02, -40.2)    // 0.755 Act 3 end (Doors 03/06)
  ];

  const lookPoints = [
    new THREE.Vector3(0.46, 2.18, 2.0),    // 0.00
    new THREE.Vector3(0.0, 1.90, -3.5),    // 0.08
    new THREE.Vector3(0.0, 1.86, -10.0),   // 0.15
    new THREE.Vector3(-2.05, 1.40, -4.2),  // 0.205
    new THREE.Vector3(2.05, 1.40, -7.75),  // 0.252
    new THREE.Vector3(-2.05, 1.40, -11.3), // 0.30
    new THREE.Vector3(2.05, 1.40, -14.85), // 0.348
    new THREE.Vector3(-2.05, 1.40, -18.4), // 0.395
    new THREE.Vector3(2.05, 1.40, -21.95), // 0.44
    new THREE.Vector3(0.0, 1.72, -31.5),   // 0.475
    new THREE.Vector3(1.38, 0.90, -30.8),  // 0.525
    new THREE.Vector3(0.0, 1.78, -46.0),   // 0.575
    new THREE.Vector3(0.0, 1.15, -45.6),   // 0.595
    new THREE.Vector3(0.0, 1.12, -47.0),   // 0.675
    new THREE.Vector3(0.0, 1.12, -48.6)    // 0.755
  ];

  /* Painter stays cleanly clear of entrance doors at u=0.08 and walks straight down x=0 */
  const painterPoints = [
    new THREE.Vector3(-1.42, 0, 5.10),     // 0.00  Courtyard left (easel hidden at u>=0.032)
    new THREE.Vector3(-0.35, 0, 3.65),     // 0.08  Outside wide-open doors, zero head clip
    new THREE.Vector3(0.0, 0, -1.50),      // 0.15  Inside hall center
    new THREE.Vector3(-0.22, 0, -4.55),    // 0.205 Plate 01
    new THREE.Vector3(0.22, 0, -8.10),     // 0.252 Plate 02
    new THREE.Vector3(-0.22, 0, -11.65),   // 0.30  Plate 03
    new THREE.Vector3(0.22, 0, -15.20),    // 0.348 Plate 04
    new THREE.Vector3(-0.22, 0, -18.75),   // 0.395 Plate 05
    new THREE.Vector3(0.22, 0, -22.30),    // 0.44  Plate 06
    new THREE.Vector3(0.0, 0, -25.4),      // 0.475 Portal #1
    new THREE.Vector3(-0.78, 0, -30.2),    // 0.525 Beside oak Archive Desk
    new THREE.Vector3(0.0, 0, -36.8),      // 0.575 Portal #2
    new THREE.Vector3(0.0, 0, -44.6),      // 0.595 Doors 01/04
    new THREE.Vector3(0.0, 0, -46.0),      // 0.675 Doors 02/05
    new THREE.Vector3(0.0, 0, -47.2)       // 0.755 Doors 03/06
  ];

  const sampleCurve = (points, u) => {
    const out = new THREE.Vector3();
    if (u <= camU[0]) return out.copy(points[0]);
    if (u >= camU[camU.length - 1]) return out.copy(points[points.length - 1]);
    let seg = 0;
    for (let i = 0; i < camU.length - 1; i += 1) {
      if (u >= camU[i] && u <= camU[i + 1]) {
        seg = i;
        break;
      }
    }
    const localT = smoothstep(0, 1, (u - camU[seg]) / Math.max(0.0001, camU[seg + 1] - camU[seg]));
    return out.lerpVectors(points[seg], points[seg + 1], localT);
  };

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(0, 0);
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

  let targetU = 0;
  let currentU = 0;
  let activeActId = 'gate';
  let activePlateIdx = 0;
  let activeDoorIdx = 0;
  let hoveredArchiveIdx = -1;
  let userSpin = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragMoved = 0;
  let spinStart = 0;
  let paused = false;
  let rafId = 0;
  let lastTime = performance.now();

  const readScrollU = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return clamp(window.scrollY / maxScroll, 0, 1);
  };
  targetU = readScrollU();
  currentU = targetU;

  window.addEventListener('scroll', () => {
    targetU = readScrollU();
  }, { passive: true });

  const updatePointerNdc = (cx, cy) => {
    const r = canvas.getBoundingClientRect();
    pointerNdc.x = ((cx - r.left) / Math.max(1, r.width)) * 2 - 1;
    pointerNdc.y = -((cy - r.top) / Math.max(1, r.height)) * 2 + 1;
    pointer.x = pointerNdc.x;
    pointer.y = -pointerNdc.y;
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (activeActId === 'master' || activeActId === 'contact') return;
    isDragging = true;
    dragStartX = e.clientX;
    dragMoved = 0;
    spinStart = userSpin;
    updatePointerNdc(e.clientX, e.clientY);
    if (activeActId === 'doors' || activeActId === 'gate') {
      canvas.setPointerCapture?.(e.pointerId);
    }
  });

  window.addEventListener('pointermove', (e) => {
    updatePointerNdc(e.clientX, e.clientY);
    if (isDragging && (activeActId === 'doors' || activeActId === 'gate')) {
      const dx = e.clientX - dragStartX;
      dragMoved = Math.max(dragMoved, Math.abs(dx));
      userSpin = spinStart + dx * 0.012;
      canvas.style.cursor = 'grabbing';
      return;
    }

    if (activeActId === 'master' || activeActId === 'contact') {
      canvas.style.cursor = '';
      return;
    }

    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(gallery.interactive, false);
    const archiveHit = hits.find((h) => h.object.userData.kind === 'archive');
    const nextHover = archiveHit ? archiveHit.object.userData.archiveIndex : -1;
    if (nextHover !== hoveredArchiveIdx) {
      hoveredArchiveIdx = nextHover;
      gallery.setHoveredArchive(hoveredArchiveIdx);
      if (hoveredArchiveIdx >= 0) {
        const roll = gallery.rollObjects[hoveredArchiveIdx];
        if (roll) callbacks.onArchiveHover?.(roll.proj, hoveredArchiveIdx);
      }
    }

    if (hits.length) canvas.style.cursor = 'pointer';
    else if (activeActId === 'doors') canvas.style.cursor = 'grab';
    else canvas.style.cursor = '';
  }, { passive: true });

  window.addEventListener('pointerup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    if (dragMoved > 8) return;
    updatePointerNdc(e.clientX, e.clientY);
    raycaster.setFromCamera(pointerNdc, camera);

    const pHits = raycaster.intersectObject(painterHit, false);
    if (pHits.length) {
      rig.triggerWave();
      return;
    }

    const hits = raycaster.intersectObjects(gallery.interactive, false);
    if (!hits.length) return;
    const data = hits[0].object.userData;
    if (data.kind === 'plate') {
      if (data.plateIndex === activePlateIdx) callbacks.onProjectSelect?.(data.projectId);
      else focusPlate(data.plateIndex);
    } else if (data.kind === 'archive') {
      callbacks.onProjectSelect?.(data.projectId);
    } else if (data.kind === 'door') {
      focusDoor(data.doorIndex);
    }
  });

  document.addEventListener('visibilitychange', () => {
    paused = document.hidden;
    if (!paused) lastTime = performance.now();
  });

  const handleResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.fov = w / h < 0.85 ? 54 : 40;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  handleResize();
  window.addEventListener('resize', handleResize);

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

  const focusPlate = (idx) => {
    const safe = clamp(idx, 0, 5);
    activePlateIdx = safe;
    const plateU = camU[3] + safe * ((camU[8] - camU[3]) / 5);
    scrollToU(plateU);
    callbacks.onPlateChange?.(safe);
  };

  const focusDoor = (idx) => {
    const safe = clamp(idx, 0, LINEAGE_DOORS.length - 1);
    setActiveDoor(safe);
    const doorU = 0.595 + (safe + 0.5) * ((0.755 - 0.595) / 6);
    scrollToU(doorU);
    callbacks.onDoorSelect?.(safe);
  };

  const setActiveDoor = (idx) => {
    const safe = clamp(idx, 0, LINEAGE_DOORS.length - 1);
    activeDoorIdx = safe;
    gallery.setActiveDoor(safe);
    const door = LINEAGE_DOORS[safe];
    if (door && activeActId === 'doors') {
      rig.setPersona(door.persona, true);
    }
  };

  const setHoveredArchive = (idx) => {
    hoveredArchiveIdx = idx;
    gallery.setHoveredArchive(idx);
  };

  const tick = (now) => {
    rafId = window.requestAnimationFrame(tick);
    if (paused) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const reduced = reducedMotionMq.matches;
    const ease = reduced ? 1 : Math.min(1, dt * 6.5);

    const prevU = currentU;
    currentU += (targetU - currentU) * ease;
    pointer.sx += (pointer.x - pointer.sx) * ease;
    pointer.sy += (pointer.y - pointer.sy) * ease;

    const activeAct = GALLERY_ACTS.find((a) => currentU >= a.start && currentU <= a.end) || GALLERY_ACTS[GALLERY_ACTS.length - 1];
    if (activeAct.id !== activeActId) {
      activeActId = activeAct.id;
      callbacks.onActChange?.(activeAct.id, activeAct);
      if (activeActId === 'gate' || activeActId === 'gallery') rig.setPersona('painter', false);
      else if (activeActId === 'archive') rig.setPersona('pressman', true);
      else if (activeActId === 'doors') rig.setPersona(LINEAGE_DOORS[activeDoorIdx]?.persona || 'painter', true);
      else if (activeActId === 'master') rig.setPersona('draftsman', false);
      else if (activeActId === 'contact') rig.setPersona('painter', false);
      if (activeActId !== 'doors') userSpin = 0;
    }

    if (activeActId === 'gallery') {
      const norm = clamp((currentU - 0.175) / (0.45 - 0.175), 0, 0.999);
      const nextPlate = Math.floor(norm * 6);
      if (nextPlate !== activePlateIdx) {
        activePlateIdx = nextPlate;
        callbacks.onPlateChange?.(activePlateIdx);
      }
    }

    /* Scroll-step smoothly through all 6 lineage doors just like the 6 showcase sites */
    if (activeActId === 'doors') {
      const normDoor = clamp((currentU - 0.595) / (0.755 - 0.595), 0, 0.999);
      const nextDoor = Math.floor(normDoor * 6);
      if (nextDoor !== activeDoorIdx) {
        setActiveDoor(nextDoor);
        callbacks.onDoorSelect?.(nextDoor);
      }
    }

    /* Approved photo finale cross-dissolves behind our live 3D character */
    const masterOpacity = smoothstep(0.755, 0.795, currentU) * (1 - smoothstep(0.865, 0.915, currentU));
    const contactOpacity = smoothstep(0.865, 0.915, currentU);

    if (masterLayer) {
      masterLayer.style.opacity = masterOpacity.toFixed(4);
      masterLayer.style.visibility = masterOpacity > 0.002 ? 'visible' : 'hidden';
      if (masterImg) {
        const s = reduced ? 1.02 : 1.02 + smoothstep(0.77, 0.89, currentU) * 0.05;
        const px = reduced ? 0 : -pointer.sx * 8;
        const py = reduced ? 0 : -pointer.sy * 6;
        masterImg.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
      }
    }
    if (contactLayer) {
      contactLayer.style.opacity = contactOpacity.toFixed(4);
      contactLayer.style.visibility = contactOpacity > 0.002 ? 'visible' : 'hidden';
      if (contactImg) {
        const s = reduced ? 1.01 : 1.01 + smoothstep(0.88, 1.0, currentU) * 0.04;
        const px = reduced ? 0 : -pointer.sx * 8;
        const py = reduced ? 0 : -pointer.sy * 6;
        contactImg.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
      }
    }

    const inFinale = currentU >= 0.78;
    gallery.world.visible = !inFinale;
    canvas.style.opacity = '1';
    canvas.style.pointerEvents = (activeActId === 'master' || activeActId === 'contact') ? 'none' : 'auto';
    scene.fog = inFinale ? null : scene.fog || new THREE.Fog(0xF1EDE5, 22, 58);

    const isPortrait = camera.aspect < 0.85;

    if (!inFinale) {
      /* Acts 0-3: Full PBR 3D Gallery World */
      if ('environmentIntensity' in scene) scene.environmentIntensity = 0.65;
      hemi.intensity = 0.92;
      keyLight.intensity = 1.52;

      const camPos = sampleCurve(camPoints, Math.min(currentU, 0.755));
      const lookAt = sampleCurve(lookPoints, Math.min(currentU, 0.755));
      if (!reduced) {
        camPos.x += pointer.sx * 0.20;
        camPos.y += -pointer.sy * 0.12;
      }
      camera.position.copy(camPos);
      camera.lookAt(lookAt);

      const focusZ = lookAt.z;
      keyLight.position.set(4.4, 10.5, focusZ + 6.5);
      keyLight.target.position.set(0, 0, focusZ);
      keyLight.target.updateMatrixWorld();

      const pPos = sampleCurve(painterPoints, Math.min(currentU, 0.755));
      rig.root.position.copy(pPos);
      const pScale = activeActId === 'doors' ? 0.74 : (activeActId === 'gate' ? 0.88 : (activeActId === 'archive' ? 0.78 : 0.80));
      rig.root.scale.setScalar(pScale);

      const walkSpeed = Math.min(1.4, Math.abs(currentU - prevU) * 140);
      const pYaw = activeActId === 'gate'
        ? 0.28
        : activeActId === 'gallery'
          ? (activePlateIdx % 2 === 0 ? -0.45 : 0.45)
          : activeActId === 'archive'
            ? 0.65
            : 0.0;

      rig.update(dt, {
        scene: activeActId === 'gate' ? 'hero' : (activeActId === 'doors' ? 'services' : 'gallery'),
        walkSpeed,
        pointerX: pointer.sx,
        pointerY: pointer.sy,
        userSpin: (activeActId === 'doors' || activeActId === 'gate') ? userSpin : 0,
        reducedMotion: reduced,
        darkFactor: 0,
        galleryDir: activePlateIdx % 2 === 0 ? -1 : 1,
        showEasel: currentU < 0.032,
        targetYaw: pYaw
      });

      gallery.updateWorld(dt, currentU, reduced);
    } else {
      /* Acts 4 & 5: Dedicated Calm Finale Studio Camera (zero hat-zoom!) carrying live 3D character cleanly across both rooms */
      camera.position.set(0, 1.48, 6.4);
      camera.lookAt(0, 1.24, 0);

      const darkMix = smoothstep(0.865, 0.915, currentU);
      const cX = THREE.MathUtils.lerp(isPortrait ? 0.72 : -0.18, isPortrait ? -0.74 : -0.52, darkMix);
      const cY = THREE.MathUtils.lerp(isPortrait ? 0.45 : -0.58, isPortrait ? 0.78 : -0.68, darkMix);
      const cZ = THREE.MathUtils.lerp(isPortrait ? -0.35 : 0.42, isPortrait ? -0.45 : 0.48, darkMix);
      const cScale = THREE.MathUtils.lerp(isPortrait ? 0.44 : 0.68, isPortrait ? 0.42 : 0.86, darkMix);
      const cYaw = THREE.MathUtils.lerp(0.24, -0.34, darkMix);

      rig.root.position.set(cX, cY, cZ);
      rig.root.scale.setScalar(cScale);

      keyLight.position.set(THREE.MathUtils.lerp(3.5, -2.5, darkMix), 6.2, 5.2);
      keyLight.target.position.set(cX, cY, cZ);
      keyLight.target.updateMatrixWorld();
      keyLight.intensity = THREE.MathUtils.lerp(1.42, 1.18, darkMix);
      hemi.intensity = THREE.MathUtils.lerp(0.95, 0.42, darkMix);
      if ('environmentIntensity' in scene) {
        scene.environmentIntensity = THREE.MathUtils.lerp(0.62, 0.28, darkMix);
      }

      rig.update(dt, {
        scene: darkMix > 0.5 ? 'contact' : 'studio',
        walkSpeed: 0,
        pointerX: pointer.sx,
        pointerY: pointer.sy,
        userSpin: 0,
        reducedMotion: reduced,
        darkFactor: darkMix * 0.78,
        galleryDir: 1,
        showEasel: false,
        targetYaw: cYaw
      });
    }

    renderer.render(scene, camera);
  };

  rafId = window.requestAnimationFrame(tick);

  return {
    scrollToAct,
    focusPlate,
    focusDoor,
    setActiveDoor,
    setHoveredArchive,
    triggerWave: () => rig.triggerWave(),
    destroy() {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      envTex?.dispose();
      renderer.dispose();
    }
  };
}
