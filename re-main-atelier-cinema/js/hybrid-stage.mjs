import * as THREE from '../vendor/three.module.min.js';
import { createPainterRig } from './painter-rig.mjs';
import { loadScultaGLB } from './glb-loader.mjs';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

function createSoftShadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.04, size / 2, size / 2, size * 0.48);
    grad.addColorStop(0.0, 'rgba(17, 16, 14, 0.50)');
    grad.addColorStop(0.38, 'rgba(17, 16, 14, 0.24)');
    grad.addColorStop(0.74, 'rgba(17, 16, 14, 0.06)');
    grad.addColorStop(1.0, 'rgba(17, 16, 14, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function disposeObjectMaterials() {
  /* Handled gracefully on page unload by WebGL context cleanup */
}

/**
 * Unified Transparent Studio-Lit 3D Foreground Stage (`alpha: true`).
 * Layers matte-porcelain painter figurine, 6 physical Sculta wooden easel stands
 * holding full-color framed canvases, and the actual 3D smoked-oak archive desk
 * with 4 clickable rolled scrolls right over the monochrome Leica photography.
 * Smoothly fades to opacity 0 on Acts 4 (Master Room) and 5 (Blank Canvas).
 */
export function initHybridStage({
  canvas,
  featuredProjects,
  archiveProjects,
  callbacks = {}
}) {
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

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 45);
  camera.position.set(0, 1.48, 6.4);
  camera.lookAt(0, 1.18, 0);

  /* Warm gallery studio lighting matching scene-hall.jpg and scene-doors.jpg */
  const hemiLight = new THREE.HemisphereLight(0xFFFDF8, 0xA99E8E, 1.42);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xFFF8EE, 1.48);
  keyLight.position.set(3.8, 8.2, 6.2);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xE8EEF5, 0.54);
  fillLight.position.set(-5.2, 4.0, 4.2);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xFFE7CC, 0.70);
  rimLight.position.set(0.0, 5.0, -5.2);
  scene.add(rimLight);

  /* Shared museum PBR palette for Sculta watertight .glb props */
  const propPalette = {
    wood: new THREE.MeshStandardMaterial({ color: 0x4A3525, roughness: 0.52, metalness: 0.05 }),
    paper: new THREE.MeshStandardMaterial({ color: 0xF3EEE4, roughness: 0.84, metalness: 0.0 }),
    canvas: new THREE.MeshStandardMaterial({ color: 0xFAF8F3, roughness: 0.88, metalness: 0.0 }),
    stone: new THREE.MeshStandardMaterial({ color: 0xD7D1C5, roughness: 0.62, metalness: 0.14 }),
    graphite: new THREE.MeshStandardMaterial({ color: 0x52504A, roughness: 0.50, metalness: 0.16 }),
    charcoal: new THREE.MeshStandardMaterial({ color: 0x2A2926, roughness: 0.58, metalness: 0.08 }),
    ink: new THREE.MeshStandardMaterial({ color: 0x161615, roughness: 0.42, metalness: 0.14 }),
    accent: new THREE.MeshStandardMaterial({ color: 0xD85218, roughness: 0.36, metalness: 0.08, emissive: 0x3D1200, emissiveIntensity: 0.16 })
  };

  const shadowTex = createSoftShadowTexture();
  const makeContactShadow = (w, d, opacity = 0.58) => {
    const geo = new THREE.PlaneGeometry(w, d);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity,
      depthWrite: false
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.y = 0.006;
    return m;
  };

  /* -----------------------------------------------------------
   *  ACT 0 / 1 / 2 / 3 SHARED LIVE 3D PAINTER FIGURINE
   * ----------------------------------------------------------- */
  const painter = createPainterRig();
  scene.add(painter.root);
  painter.root.position.set(-1.25, 0.08, 0.55);
  painter.root.scale.setScalar(0.94);

  /* Friendly initial wave once mounted */
  window.setTimeout(() => {
    painter.triggerWave();
  }, 550);

  /* -----------------------------------------------------------
   *  ACT 1: 6 PHYSICAL 3D WOODEN GALLERY EASEL STANDS
   * ----------------------------------------------------------- */
  const galleryGroup = new THREE.Group();
  galleryGroup.visible = false;
  scene.add(galleryGroup);

  const texLoader = new THREE.TextureLoader();
  const easelSlots = [];
  const easelHitTargets = [];

  featuredProjects.forEach((proj, idx) => {
    const slot = new THREE.Group();
    slot.userData.plateIndex = idx;
    slot.userData.projectId = proj.id;

    /* Ground shadow directly beneath each tripod easel */
    const sh = makeContactShadow(2.2, 1.85, 0.54);
    sh.position.set(0, 0.006, -0.35);
    slot.add(sh);

    /* Holder for Sculta easel-stand.glb (filled asynchronously) */
    const standAnchor = new THREE.Group();
    slot.add(standAnchor);

    /* Framed 16:9 canvas resting cleanly on the easel ledge (z=-0.02..+0.02, tilted back -7 deg) */
    const framePivot = new THREE.Group();
    framePivot.position.set(0, 1.46, 0.0);
    framePivot.rotation.x = -0.12;
    slot.add(framePivot);

    const frameHolder = new THREE.Group();
    frameHolder.scale.setScalar(0.84);
    framePivot.add(frameHolder);

    /* Crisp fallback dark bezel until gallery-frame.glb mounts */
    const fallbackFrame = new THREE.Mesh(
      new THREE.BoxGeometry(2.50, 1.54, 0.11),
      propPalette.ink
    );
    fallbackFrame.position.z = -0.02;
    frameHolder.add(fallbackFrame);

    /* Full-color real website screenshot canvas with right-edge scrollbar cropped */
    const tex = texLoader.load(proj.image);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(0.988, 1);

    const screenMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.48,
      metalness: 0.02
    });
    const screenGeo = new THREE.PlaneGeometry(2.16, 1.215);
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(0, 0, 0.036);
    screenMesh.userData.plateIndex = idx;
    screenMesh.userData.projectId = proj.id;
    frameHolder.add(screenMesh);
    easelHitTargets.push(screenMesh);

    galleryGroup.add(slot);
    easelSlots.push({
      group: slot,
      standAnchor,
      frameHolder,
      fallbackFrame,
      screenMat,
      shadow: sh,
      curX: idx * 3.0,
      curY: 0.0,
      curZ: -idx * 1.4,
      curRotY: 0,
      curScale: 1
    });
  });

  /* -----------------------------------------------------------
   *  ACT 2: ACTUAL 3D ARCHIVE DESK + 4 CLICKABLE ROLLED SCROLLS
   * ----------------------------------------------------------- */
  const archiveGroup = new THREE.Group();
  archiveGroup.visible = false;
  scene.add(archiveGroup);

  const deskPivot = new THREE.Group();
  archiveGroup.add(deskPivot);

  const deskShadow = makeContactShadow(3.9, 2.0, 0.62);
  deskShadow.position.set(0, 0.006, 0);
  deskPivot.add(deskShadow);

  const deskModelHolder = new THREE.Group();
  deskPivot.add(deskModelHolder);

  const rollSlots = [];
  const rollHitTargets = [];
  const slotXPositions = [-0.84, -0.28, 0.28, 0.84];

  archiveProjects.slice(0, 4).forEach((proj, idx) => {
    const rollPivot = new THREE.Group();
    rollPivot.position.set(slotXPositions[idx], 0.954, 0.0);
    rollPivot.userData.archiveIndex = idx;
    rollPivot.userData.projectId = proj.id;

    /* Invisible slightly generous hitbox for effortless hover & click on each rolled canvas */
    const hitGeo = new THREE.CylinderGeometry(0.145, 0.145, 0.92, 12);
    hitGeo.rotateX(Math.PI / 2);
    const hitMesh = new THREE.Mesh(
      hitGeo,
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitMesh.userData.archiveIndex = idx;
    hitMesh.userData.projectId = proj.id;
    rollPivot.add(hitMesh);
    rollHitTargets.push(hitMesh);

    const meshHolder = new THREE.Group();
    rollPivot.add(meshHolder);

    deskPivot.add(rollPivot);
    rollSlots.push({
      proj,
      idx,
      pivot: rollPivot,
      meshHolder,
      baseY: 0.954,
      lift: 0,
      tilt: 0
    });
  });

  /* Load bespoke Sculta 0.6.0 watertight .glb assets in parallel */
  Promise.allSettled([
    loadScultaGLB('assets/models/easel-stand.glb', propPalette, { showEdges: false }),
    loadScultaGLB('assets/models/gallery-frame.glb', propPalette, { showEdges: false, preservePivot: true }),
    loadScultaGLB('assets/models/archive-desk.glb', propPalette, { showEdges: false }),
    loadScultaGLB('assets/models/canvas-roll.glb', propPalette, { showEdges: false, preservePivot: true })
  ]).then(([easelRes, frameRes, deskRes, rollRes]) => {
    if (easelRes.status === 'fulfilled') {
      const protoEasel = easelRes.value;
      easelSlots.forEach((slot) => {
        const clone = protoEasel.clone(true);
        clone.scale.setScalar(0.96);
        slot.standAnchor.add(clone);
      });
    }

    if (frameRes.status === 'fulfilled') {
      const protoFrame = frameRes.value;
      easelSlots.forEach((slot) => {
        const clone = protoFrame.clone(true);
        /* Rotate PI around Y so recessed front mat faces +Z toward camera */
        clone.rotation.y = Math.PI;
        slot.frameHolder.remove(slot.fallbackFrame);
        slot.frameHolder.add(clone);
        /* Place canvas slightly ahead of backing inside mat opening */
        const screen = slot.frameHolder.children.find((c) => c.userData?.projectId);
        if (screen) screen.position.z = 0.022;
      });
    }

    if (deskRes.status === 'fulfilled') {
      const desk = deskRes.value;
      /* Rotate PI around Y so beveled drawers & burnt-orange pulls face +Z toward visitor */
      desk.rotation.y = Math.PI;
      deskModelHolder.add(desk);
      desk.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(desk);
      /* Anchor each rolled canvas precisely onto the blotter/cradle surface */
      const blotterY = Number.isFinite(box.max.y) ? Math.min(box.max.y - 0.105, 0.872) : 0.872;
      rollSlots.forEach((r) => {
        r.baseY = blotterY + 0.082;
        r.pivot.position.y = r.baseY;
      });
    }

    if (rollRes.status === 'fulfilled') {
      const protoRoll = rollRes.value;
      rollSlots.forEach((r) => {
        const clone = protoRoll.clone(true);
        /* Rotate PI around Y so hanging tag & orange eyelet face +Z toward visitor */
        clone.rotation.y = Math.PI;
        r.meshHolder.add(clone);
      });
    }
  });

  /* -----------------------------------------------------------
   *  INTERACTION STATE (Raycast clicks, Roll hover, 360° Drag-to-spin)
   * ----------------------------------------------------------- */
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(0, 0);
  const pointerState = { x: 0, y: 0 };

  let currentU = 0;
  let activeActId = 'gate';
  let activePlateIdx = 0;
  let activeDoorPersona = 'painter';
  let activeDoorIndex = 0;
  let hoveredArchiveIdx = -1;
  let selectedArchiveIdx = 0;
  let userSpin = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragMoved = 0;
  let spinStart = 0;
  let paused = false;
  let rafId = 0;
  let lastTime = performance.now();

  const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

  const updatePointerNdc = (clientX, clientY) => {
    const r = canvas.getBoundingClientRect();
    pointerNdc.x = ((clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
    pointerNdc.y = -((clientY - r.top) / Math.max(1, r.height)) * 2 + 1;
    pointerState.x = pointerNdc.x;
    pointerState.y = -pointerNdc.y;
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
    if (activeActId === 'archive') {
      const hits = raycaster.intersectObjects(rollHitTargets, false);
      const nextHover = hits.length ? hits[0].object.userData.archiveIndex : -1;
      if (nextHover !== hoveredArchiveIdx) {
        hoveredArchiveIdx = nextHover;
        if (hoveredArchiveIdx >= 0) {
          selectedArchiveIdx = hoveredArchiveIdx;
          callbacks.onArchiveHover?.(archiveProjects[hoveredArchiveIdx], hoveredArchiveIdx);
        } else {
          callbacks.onArchiveHover?.(null, -1);
        }
      }
      canvas.style.cursor = hoveredArchiveIdx >= 0 ? 'pointer' : '';
    } else if (activeActId === 'gallery') {
      const hits = raycaster.intersectObjects(easelHitTargets, false);
      canvas.style.cursor = hits.length ? 'pointer' : '';
    } else if (activeActId === 'doors') {
      canvas.style.cursor = 'grab';
    } else if (activeActId === 'gate') {
      const pHits = raycaster.intersectObject(painter.root, true);
      canvas.style.cursor = pHits.length ? 'pointer' : 'grab';
    }
  }, { passive: true });

  window.addEventListener('pointerup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    updatePointerNdc(e.clientX, e.clientY);
    if (dragMoved > 8) return;

    raycaster.setFromCamera(pointerNdc, camera);

    if (activeActId === 'gallery') {
      const hits = raycaster.intersectObjects(easelHitTargets, false);
      if (hits.length) {
        const hitIdx = hits[0].object.userData.plateIndex;
        if (hitIdx === activePlateIdx) {
          callbacks.onProjectSelect?.(hits[0].object.userData.projectId);
        } else {
          callbacks.onPlateFocus?.(hitIdx);
        }
        return;
      }
    }

    if (activeActId === 'archive') {
      const hits = raycaster.intersectObjects(rollHitTargets, false);
      if (hits.length) {
        const projId = hits[0].object.userData.projectId;
        selectedArchiveIdx = hits[0].object.userData.archiveIndex;
        callbacks.onProjectSelect?.(projId);
        return;
      }
    }

    /* Clicking the live 3D painter makes him wave cheerfully */
    const pHits = raycaster.intersectObject(painter.root, true);
    if (pHits.length) {
      painter.triggerWave();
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
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  handleResize();
  window.addEventListener('resize', handleResize);

  /* -----------------------------------------------------------
   *  PUBLIC SYNC METHODS
   * ----------------------------------------------------------- */
  const syncState = ({ u, actId, plateIdx, doorPersona, doorIndex }) => {
    if (typeof u === 'number') currentU = u;
    if (actId && actId !== activeActId) {
      activeActId = actId;
      if (actId === 'gate' || actId === 'gallery') painter.setPersona('painter', false);
      else if (actId === 'archive') painter.setPersona('pressman', true);
      else if (actId === 'doors') painter.setPersona(activeDoorPersona, true);
      if (actId !== 'doors') userSpin = 0;
    }
    if (typeof plateIdx === 'number') activePlateIdx = plateIdx;
    if (doorPersona && doorPersona !== activeDoorPersona) {
      activeDoorPersona = doorPersona;
      if (activeActId === 'doors') painter.setPersona(doorPersona, true);
    }
    if (typeof doorIndex === 'number') activeDoorIndex = doorIndex;
  };

  const setSelectedArchive = (idx) => {
    selectedArchiveIdx = clamp(idx, 0, rollSlots.length - 1);
  };

  const setDoorPersona = (persona, doorIndex = 0) => {
    activeDoorPersona = persona;
    activeDoorIndex = doorIndex;
    painter.setPersona(persona, true);
  };

  const triggerWave = () => painter.triggerWave();

  /* -----------------------------------------------------------
   *  MAIN RENDER LOOP
   * ----------------------------------------------------------- */
  const tick = (now) => {
    rafId = window.requestAnimationFrame(tick);
    if (paused) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const reduced = reducedMotionMq.matches;
    const lerp = reduced ? 1 : Math.min(1, dt * 6.5);

    const isPortrait = camera.aspect < 0.85;

    /* Smoothly fade out the transparent 3D stage for approved pure-photo Acts 4 & 5 */
    const fadeOut = 1 - smoothstep(0.73, 0.79, currentU);
    canvas.style.opacity = fadeOut.toFixed(4);
    canvas.style.pointerEvents = fadeOut > 0.15 ? 'auto' : 'none';

    if (fadeOut <= 0.005) return;

    /* Responsive camera distance & gentle elevated angle on Archive so rolled scrolls read unmistakably */
    const camZ = isPortrait
      ? (activeActId === 'gate' ? 10.6 : 9.0)
      : (activeActId === 'archive' ? 6.5 : 6.4);
    const camY = isPortrait
      ? (activeActId === 'archive' ? 2.15 : 1.56)
      : (activeActId === 'archive' ? 2.18 : 1.48);
    const lookY = isPortrait
      ? (activeActId === 'archive' ? 0.92 : 1.06)
      : (activeActId === 'archive' ? 0.96 : (activeActId === 'doors' ? 1.02 : 1.18));
    camera.position.z += (camZ - camera.position.z) * lerp;
    camera.position.y += (camY - camera.position.y) * lerp;
    camera.lookAt(0, lookY, 0);

    /* Subtle key light lean toward active door side in Act 3 */
    const targetLightX = activeActId === 'doors'
      ? (activeDoorIndex < 3 ? -2.2 : 2.2)
      : 3.8;
    keyLight.position.x += (targetLightX - keyLight.position.x) * lerp;

    /* Act-specific 3D staging */
    let pX = -0.88;
    let pY = 0.12;
    let pZ = 0.20;
    let pScale = 0.86;
    let pYaw = 0.28;
    let pScene = 'hero';
    let showEasel = true;

    galleryGroup.visible = activeActId === 'gallery';
    archiveGroup.visible = activeActId === 'archive';

    if (activeActId === 'gate') {
      pX = isPortrait ? -0.10 : -0.92;
      pY = isPortrait ? 0.72 : 0.12;
      pZ = isPortrait ? 0.0 : 0.18;
      pScale = isPortrait ? 0.62 : 0.84;
      pYaw = 0.26;
      pScene = 'hero';
      showEasel = true;
    } else if (activeActId === 'gallery') {
      pX = isPortrait ? -0.95 : -1.72;
      pY = isPortrait ? 0.24 : 0.18;
      pZ = isPortrait ? 0.1 : 0.68;
      pScale = isPortrait ? 0.50 : 0.76;
      pYaw = 0.48;
      pScene = 'gallery';
      showEasel = false;
      painter.root.visible = !isPortrait;
    } else if (activeActId === 'archive') {
      pX = isPortrait ? 0.0 : -1.82;
      pY = isPortrait ? 0.22 : 0.16;
      pZ = isPortrait ? 0.1 : 0.62;
      pScale = isPortrait ? 0.50 : 0.76;
      pYaw = 0.42;
      pScene = 'gallery';
      showEasel = false;
      painter.root.visible = !isPortrait;
    } else if (activeActId === 'doors') {
      /* Compact museum scale so full figurine, tall Chef's Toque, Loupe & shoes clear headline and card */
      pX = 0.0;
      pY = isPortrait ? 0.58 : 0.24;
      pZ = isPortrait ? 0.2 : 0.45;
      pScale = isPortrait ? 0.56 : 0.62;
      pYaw = 0.0;
      pScene = 'services';
      showEasel = false;
      painter.root.visible = true;
    }

    if (activeActId === 'gate') painter.root.visible = true;

    painter.root.position.x += (pX - painter.root.position.x) * lerp;
    painter.root.position.y += (pY - painter.root.position.y) * lerp;
    painter.root.position.z += (pZ - painter.root.position.z) * lerp;
    const nextPS = painter.root.scale.x + (pScale - painter.root.scale.x) * lerp;
    painter.root.scale.setScalar(nextPS);

    painter.update(dt, {
      scene: pScene,
      walkSpeed: 0,
      pointerX: pointerState.x,
      pointerY: pointerState.y,
      userSpin: (activeActId === 'doors' || activeActId === 'gate') ? userSpin : 0,
      reducedMotion: reduced,
      darkFactor: 0,
      galleryDir: 1,
      showEasel,
      targetYaw: pYaw
    });

    /* Act 1: 6 physical wooden gallery easel stands stepping smoothly in depth */
    if (galleryGroup.visible) {
      const baseX = isPortrait ? 0.0 : 0.52;
      const baseY = isPortrait ? 0.26 : 0.22;
      const baseZ = isPortrait ? 0.45 : 0.85;
      const baseScale = isPortrait ? 0.80 : 0.90;

      easelSlots.forEach((slot, idx) => {
        const diff = idx - activePlateIdx;
        const abs = Math.abs(diff);
        const tX = baseX + diff * (isPortrait ? 2.5 : 2.90);
        const tY = baseY;
        const tZ = baseZ - abs * 1.48;
        const tRotY = diff === 0 ? -0.05 : -Math.sign(diff) * (0.36 + Math.min(abs - 1, 1) * 0.08);
        const tScale = abs === 0 ? baseScale : Math.max(0.56, baseScale * (0.86 - abs * 0.08));

        slot.curX += (tX - slot.curX) * lerp;
        slot.curY += (tY - slot.curY) * lerp;
        slot.curZ += (tZ - slot.curZ) * lerp;
        slot.curRotY += (tRotY - slot.curRotY) * lerp;
        slot.curScale += (tScale - slot.curScale) * lerp;

        slot.group.position.set(slot.curX, slot.curY, slot.curZ);
        slot.group.rotation.y = slot.curRotY;
        slot.group.scale.setScalar(slot.curScale);
        slot.group.visible = abs <= 2;

        const targetBrightness = diff === 0 ? 1.0 : 0.72;
        const curEm = slot.screenMat.color.r;
        const nextC = curEm + (targetBrightness - curEm) * lerp;
        slot.screenMat.color.setRGB(nextC, nextC, nextC);
      });
    }

    /* Act 2: Actual 3D Sculta archive desk + 4 rolled cotton-rag canvases */
    if (archiveGroup.visible) {
      const dX = isPortrait ? 0.0 : 0.44;
      const dY = isPortrait ? 0.24 : 0.22;
      const dZ = isPortrait ? 0.45 : 0.70;
      const dScale = isPortrait ? 0.74 : 0.94;

      deskPivot.position.x += (dX - deskPivot.position.x) * lerp;
      deskPivot.position.y += (dY - deskPivot.position.y) * lerp;
      deskPivot.position.z += (dZ - deskPivot.position.z) * lerp;
      const curDS = deskPivot.scale.x + (dScale - deskPivot.scale.x) * lerp;
      deskPivot.scale.setScalar(curDS);
      deskPivot.rotation.y = isPortrait ? 0 : -0.06;

      rollSlots.forEach((r) => {
        const isActive = r.idx === hoveredArchiveIdx || r.idx === selectedArchiveIdx;
        const targetLift = r.idx === hoveredArchiveIdx ? 0.11 : (isActive ? 0.045 : 0);
        const targetTilt = r.idx === hoveredArchiveIdx ? 0.12 : 0;
        r.lift += (targetLift - r.lift) * (reduced ? 1 : Math.min(1, dt * 10));
        r.tilt += (targetTilt - r.tilt) * (reduced ? 1 : Math.min(1, dt * 10));
        r.pivot.position.y = r.baseY + r.lift;
        r.meshHolder.rotation.z = r.tilt;
      });
    }

    renderer.render(scene, camera);
  };

  rafId = window.requestAnimationFrame(tick);

  return {
    syncState,
    setDoorPersona,
    setSelectedArchive,
    triggerWave,
    destroy() {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      disposeObjectMaterials();
      renderer.dispose();
    }
  };
}
