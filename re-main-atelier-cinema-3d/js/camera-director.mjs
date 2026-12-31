import * as THREE from '../vendor/three.module.min.js';
import { createPainterRig } from './painter-rig.mjs';
import { buildGalleryWorld } from './gallery-world.mjs';
import { GALLERY_ACTS, LINEAGE_DOORS } from '../data/gallery-chapters.mjs';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * Orchestrates the unified 3D Gallery World, continuous corridor Catmull-Rom
 * camera spline, corridor-bound 3D painter spline (zero wall clipping), raycast
 * interactions, and seamless paper-to-nocturnal-ink lighting transition.
 */
export async function initGalleryCinema({ projects, callbacks }) {
  const canvas = document.getElementById('cinema-canvas');
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch {
    document.documentElement.classList.add('no-webgl');
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0xF7F6F2, 1);

  const scene = new THREE.Scene();
  const bgLight = new THREE.Color(0xF7F6F2);
  const bgDark = new THREE.Color(0x111110);
  scene.background = bgLight.clone();
  scene.fog = new THREE.Fog(0xF7F6F2, 18, 46);

  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.25, 95);

  /* Gallery lighting rig (interpolates cleanly into Act 5 nocturnal spotlight) */
  const hemi = new THREE.HemisphereLight(0xFFFFFF, 0xD2CEC4, 1.05);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xFFFDF8, 1.32);
  keyLight.position.set(5.5, 9.0, 8.5);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xFFFFFF, 0.45);
  fillLight.position.set(-5.0, 3.0, 4.0);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xFFE7DA, 0.55);
  rimLight.position.set(-4.0, 5.0, -7.0);
  scene.add(rimLight);

  /* Dedicated local nocturnal spotlight illuminating the Blank Canvas chamber */
  const contactSpot = new THREE.PointLight(0xFFF6EA, 0, 15, 1.45);
  contactSpot.position.set(-1.5, 4.2, -69.5);
  scene.add(contactSpot);

  const gallery = await buildGalleryWorld(renderer, projects);
  scene.add(gallery.world);

  const rig = createPainterRig();
  rig.root.position.set(-1.35, 0, 4.75);
  rig.triggerWave();
  scene.add(rig.root);

  /* Register painter figurine hitbox so clicking him makes him wave */
  const painterHit = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.55, 1.15, 4, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  painterHit.position.set(0, 1.15, 0);
  painterHit.userData = { kind: 'painter' };
  rig.root.add(painterHit);

  /* Continuous corridor camera spline: strictly inside open walkway x in [-1.25, +1.25] through all 4 portals */
  const camU = [
    0.00, 0.085, 0.16,
    0.21, 0.255, 0.30, 0.345, 0.39, 0.435,
    0.465, 0.515, 0.565,
    0.675, 0.76,
    0.825, 0.89, 0.97
  ];

  const camPoints = [
    new THREE.Vector3(0.45, 2.10, 12.2),   // 0.00  Act 0 Exterior Gate
    new THREE.Vector3(0.0, 2.02, 5.6),     // 0.085 Approach open gate
    new THREE.Vector3(0.0, 2.00, 0.8),     // 0.16  Through open gate into Hall
    new THREE.Vector3(1.10, 1.98, 0.2),    // 0.21  Plate 01 Odd (left @ z=-4.0)
    new THREE.Vector3(-1.10, 1.98, -3.4),  // 0.255 Plate 02 Katori (right @ z=-7.6)
    new THREE.Vector3(1.10, 1.98, -7.0),   // 0.30  Plate 03 Luxe (left @ z=-11.2)
    new THREE.Vector3(-1.10, 1.98, -10.6), // 0.345 Plate 04 V'YU (right @ z=-14.8)
    new THREE.Vector3(1.10, 1.98, -14.2),  // 0.39  Plate 05 Mira (left @ z=-18.4)
    new THREE.Vector3(-1.10, 1.98, -17.8), // 0.435 Plate 06 Everyday (right @ z=-22.0)
    new THREE.Vector3(0.0, 2.05, -23.6),   // 0.465 Align cleanly before Portal #1 (z=-24.8)
    new THREE.Vector3(-0.95, 2.22, -26.8), // 0.515 Act 2 Right-Side Archive Alcove
    new THREE.Vector3(0.0, 2.05, -34.0),   // 0.565 Align straight through Portal #2 (z=-36.5)
    new THREE.Vector3(0.0, 2.02, -37.2),   // 0.675 Act 3 Symmetrical 6-Door Corridor
    new THREE.Vector3(0.0, 2.05, -50.8),   // 0.76  Center corridor into Portal #3 (z=-53.8)
    new THREE.Vector3(-0.95, 2.05, -54.8), // 0.825 Act 4 Right-Side Master Room Alcove
    new THREE.Vector3(0.0, 1.98, -62.2),   // 0.89  Align straight through Dark Portal #4 (z=-64.5)
    new THREE.Vector3(0.35, 1.88, -65.2)   // 0.97  Act 5 Nocturnal Blank Canvas Chamber
  ];

  const lookPoints = [
    new THREE.Vector3(0.65, 2.02, 2.0),    // 0.00  Gate & waving painter
    new THREE.Vector3(0.0, 1.98, -3.0),    // 0.085 Through arch
    new THREE.Vector3(0.0, 1.95, -9.0),    // 0.16  Inside hall
    new THREE.Vector3(-1.65, 1.92, -4.0),  // 0.21  Plate 01
    new THREE.Vector3(1.65, 1.92, -7.6),   // 0.255 Plate 02
    new THREE.Vector3(-1.65, 1.92, -11.2), // 0.30  Plate 03
    new THREE.Vector3(1.65, 1.92, -14.8),  // 0.345 Plate 04
    new THREE.Vector3(-1.65, 1.92, -18.4), // 0.39  Plate 05
    new THREE.Vector3(1.65, 1.92, -22.0),  // 0.435 Plate 06
    new THREE.Vector3(0.0, 1.90, -32.0),   // 0.465 Straight through Portal #1
    new THREE.Vector3(1.85, 1.10, -31.0),  // 0.515 Archive desk + 4 rolls + Portal #2 glimpse
    new THREE.Vector3(0.0, 1.85, -45.0),   // 0.565 Straight through Portal #2 into 6 doors
    new THREE.Vector3(0.0, 1.42, -47.0),   // 0.675 Symmetrical 6-door perspective
    new THREE.Vector3(0.0, 1.85, -58.5),   // 0.76  Straight through Portal #3
    new THREE.Vector3(1.55, 1.38, -59.0),  // 0.825 Master desk & twin orange lamps
    new THREE.Vector3(-0.35, 1.55, -71.5), // 0.89  Through Dark Portal #4
    new THREE.Vector3(-0.15, 1.20, -72.0)  // 0.97  Blank Canvas + Painter left of card
  ];

  /* Matching corridor rail for the 3D painter so he NEVER walks through walls, desks, or portals */
  const painterPoints = [
    new THREE.Vector3(-1.35, 0, 4.75),  // 0.00  Courtyard left of gate
    new THREE.Vector3(-0.45, 0, 2.8),   // 0.085 Stepping toward open gate
    new THREE.Vector3(0.0, 0, -1.6),    // 0.16  Cleanly through gate into hall
    new THREE.Vector3(0.55, 0, -4.15),  // 0.21  Beside Plate 01
    new THREE.Vector3(-0.55, 0, -7.75), // 0.255 Beside Plate 02
    new THREE.Vector3(0.55, 0, -11.35), // 0.30  Beside Plate 03
    new THREE.Vector3(-0.55, 0, -14.95),// 0.345 Beside Plate 04
    new THREE.Vector3(0.55, 0, -18.55), // 0.39  Beside Plate 05
    new THREE.Vector3(-0.55, 0, -22.15),// 0.435 Beside Plate 06
    new THREE.Vector3(0.0, 0, -24.8),   // 0.465 Center of Portal #1
    new THREE.Vector3(0.42, 0, -30.5),  // 0.515 Beside Archive Desk
    new THREE.Vector3(0.0, 0, -36.5),   // 0.565 Center of Portal #2
    new THREE.Vector3(0.0, 0, -44.2),   // 0.675 Center of 6-door corridor
    new THREE.Vector3(0.0, 0, -53.8),   // 0.76  Center of Portal #3
    new THREE.Vector3(0.42, 0, -58.5),  // 0.825 Beside Master Desk
    new THREE.Vector3(0.0, 0, -64.5),   // 0.89  Center of Dark Portal #4
    new THREE.Vector3(-1.95, 0, -72.0)  // 0.97  Blank Canvas spotlight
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
    const localT = (u - camU[seg]) / Math.max(0.0001, camU[seg + 1] - camU[seg]);
    const p0 = points[Math.max(0, seg - 1)];
    const p1 = points[seg];
    const p2 = points[seg + 1];
    const p3 = points[Math.min(points.length - 1, seg + 2)];
    const t2 = localT * localT;
    const t3 = t2 * localT;
    out.set(
      0.5 * ((2 * p1.x) + (-p0.x + p2.x) * localT + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
      0.5 * ((2 * p1.y) + (-p0.y + p2.y) * localT + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      0.5 * ((2 * p1.z) + (-p0.z + p2.z) * localT + (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 + (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3)
    );
    return out;
  };

  /* Responsive mobile resize handler */
  let isPortrait = window.innerWidth < 760 || window.innerHeight > window.innerWidth * 1.1;
  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    isPortrait = w / h < 0.88;
    camera.aspect = w / h;
    camera.fov = isPortrait ? 52 : 40;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  /* Interaction & state tracking */
  const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(99, 99);
  const pointerState = { x: 0, y: 0 };

  let targetU = 0;
  let currentU = 0;
  let activeActId = 'gate';
  let activePlateIdx = 0;
  let activeDoorIdx = 0;
  let hoveredObj = null;
  let darkFactor = 0;
  let userSpin = 0;
  let draggingPainter = false;
  let dragStartX = 0;
  let spinStart = 0;
  let lastTime = performance.now();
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

  const pickables = [...gallery.interactive, painterHit];

  window.addEventListener('pointermove', (e) => {
    pointerState.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerState.y = (e.clientY / window.innerHeight) * 2 - 1;
    pointerNdc.set(pointerState.x, -pointerState.y);
    if (draggingPainter) {
      userSpin = spinStart + (e.clientX - dragStartX) * 0.014;
    }
  }, { passive: true });

  window.addEventListener('pointerup', () => {
    draggingPainter = false;
  }, { passive: true });

  /* Clicking directly on 3D frames, archive scrolls, hinged doors, or the painter */
  canvas.addEventListener('pointerdown', (e) => {
    if (document.querySelector('dialog[open]')) return;
    pointerNdc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(pickables, false);
    if (!hits.length) return;
    const hit = hits[0].object;
    const d = hit.userData;
    if (d.kind === 'painter') {
      rig.triggerWave();
      if (activeActId === 'doors') {
        draggingPainter = true;
        dragStartX = e.clientX;
        spinStart = userSpin;
      }
      return;
    }
    if (d.kind === 'project' || d.kind === 'archive') {
      callbacks.onOpenProject?.(d.id);
    } else if (d.kind === 'door') {
      openDoor(d.index);
    }
  });

  const openDoor = (index) => {
    const safeIdx = clamp(index, 0, LINEAGE_DOORS.length - 1);
    activeDoorIdx = safeIdx;
    userSpin = 0;
    const door = LINEAGE_DOORS[safeIdx];
    rig.setPersona(door.persona, true);
    rig.triggerWave();
    callbacks.onDoorChange?.(safeIdx);
  };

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
    const plateU = [0.21, 0.255, 0.30, 0.345, 0.39, 0.435][safe];
    scrollToU(plateU);
    callbacks.onPlateChange?.(safe);
  };

  document.addEventListener('visibilitychange', () => {
    paused = document.hidden;
    if (!paused) lastTime = performance.now();
  });

  /* Helper vectors to keep per-frame allocations near zero */
  const painterDesiredPos = new THREE.Vector3(-1.35, 0, 4.75);
  const prevPainterPos = new THREE.Vector3(-1.35, 0, 4.75);
  let lastPainterYaw = 0.34;
  let painterScaleCur = 1;
  let doorLookOffsetX = 0;
  let doorCamZOffset = 0;

  const tick = (now) => {
    rafId = window.requestAnimationFrame(tick);
    if (paused) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
    lastTime = now;

    const reduced = reducedMotionMq.matches;
    const lerpRate = reduced ? 1 : Math.min(1, dt * 6.5);
    currentU += (targetU - currentU) * lerpRate;

    /* Determine active act from current scroll position */
    const activeAct = GALLERY_ACTS.find((a) => currentU >= a.start && currentU <= a.end) || GALLERY_ACTS[GALLERY_ACTS.length - 1];
    if (activeAct.id !== activeActId) {
      activeActId = activeAct.id;
      callbacks.onActChange?.(activeAct.id, activeAct);
      if (activeActId === 'gate') {
        rig.setPersona('painter', false);
        rig.triggerWave();
      } else if (activeActId === 'archive') {
        rig.setPersona('pressman', true);
      } else if (activeActId === 'doors') {
        rig.setPersona(LINEAGE_DOORS[activeDoorIdx].persona, false);
      } else if (activeActId === 'master') {
        rig.setPersona('draftsman', false);
      }
    }

    /* Update active plate index during Act 1 gallery dolly */
    if (activeActId === 'gallery') {
      const norm = clamp((currentU - 0.175) / (0.44 - 0.175), 0, 0.999);
      const nextPlate = Math.floor(norm * 6);
      if (nextPlate !== activePlateIdx) {
        activePlateIdx = nextPlate;
        callbacks.onPlateChange?.(activePlateIdx);
      }
    }

    /* Swing wrought-iron gate wide open BEFORE painter or camera passes z = +2.0 */
    const gateOpen = smoothstep(0.025, 0.125, currentU);
    gallery.gates.left.rotation.y = gateOpen * 1.92;
    gallery.gates.right.rotation.y = -gateOpen * 1.92;

    /* Raycast hover states for canvases, rolls, doors */
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(pickables, false);
    hoveredObj = hits.length ? hits[0].object : null;
    canvas.style.cursor = hoveredObj ? 'pointer' : 'default';

    /* Subtle hover lifts on 6 physical color canvases */
    gallery.canvases.forEach((c) => {
      const isHovered = hoveredObj?.userData?.kind === 'project' && hoveredObj.userData.index === c.index;
      const isActive = activeActId === 'gallery' && activePlateIdx === c.index;
      const targetHover = isHovered ? 1 : isActive ? 0.35 : 0;
      c.hoverAmt += (targetHover - c.hoverAmt) * Math.min(1, dt * 8);
      c.group.position.y = c.baseY + c.hoverAmt * 0.08;
      c.group.position.x = c.baseX + (c.baseX < 0 ? 1 : -1) * c.hoverAmt * 0.14;
      c.group.scale.setScalar(1 + c.hoverAmt * 0.035);
    });

    /* Subtle lift + gentle spin on 4 rolled archive canvases */
    gallery.rolls.forEach((r) => {
      const isHovered = hoveredObj?.userData?.kind === 'archive' && hoveredObj.userData.index === r.index;
      r.hoverAmt += ((isHovered ? 1 : 0) - r.hoverAmt) * Math.min(1, dt * 9);
      r.pivot.position.y = r.baseY + r.hoverAmt * 0.14;
      if (!reduced) {
        r.mesh.rotation.z = r.hoverAmt * 0.45;
      }
    });

    /* Smooth hinged door swings in Act 3 */
    gallery.doors.forEach((d) => {
      const wanted = d.index === activeDoorIdx ? 1 : 0;
      d.openAmt += (wanted - d.openAmt) * (reduced ? 1 : Math.min(1, dt * 6.5));
      d.hingePivot.rotation.y = -d.openAmt * 1.32;
    });

    /* Light-to-dark Blank Canvas transition across Dark Portal #4 */
    const targetDark = smoothstep(0.87, 0.935, currentU);
    darkFactor += (targetDark - darkFactor) * (reduced ? 1 : Math.min(1, dt * 6));
    scene.background.copy(bgLight).lerp(bgDark, darkFactor);
    scene.fog.color.copy(scene.background);
    scene.fog.near = 18 - darkFactor * 5;
    scene.fog.far = 46 - darkFactor * 16;
    gallery.setDarkFactor(darkFactor);

    hemi.intensity = 1.05 - darkFactor * 0.62;
    keyLight.intensity = 1.32 - darkFactor * 0.68;
    fillLight.intensity = 0.45 - darkFactor * 0.28;
    rimLight.intensity = 0.55 + darkFactor * 1.15;
    rimLight.color.setHex(0xFFE7DA).lerp(new THREE.Color(0xFF9C66), darkFactor * 0.5);
    contactSpot.intensity = darkFactor * 5.2;

    /* Guide the 3D painter strictly along the continuous open corridor spline */
    painterDesiredPos.copy(sampleCurve(painterPoints, currentU));

    let showEasel = false;
    let scenePose = 'hero';
    let targetScale = 0.90;
    let desiredDoorLookX = 0;
    let desiredDoorCamZ = 0;

    if (activeActId === 'gate') {
      lastPainterYaw = isPortrait ? 0.10 : 0.34;
      scenePose = 'hero';
      targetScale = isPortrait ? 0.90 : 1.02;
    } else if (activeActId === 'gallery') {
      const plate = gallery.getCanvas(activePlateIdx);
      const oppSide = plate.baseX < 0 ? 1 : -1;
      lastPainterYaw = oppSide > 0 ? -0.45 : 0.45;
      scenePose = 'gallery';
      targetScale = isPortrait ? 0.72 : 0.84;
    } else if (activeActId === 'archive') {
      if (isPortrait) {
        painterDesiredPos.set(0.15, 0, -30.5);
      }
      lastPainterYaw = isPortrait ? -0.18 : 0.28;
      scenePose = 'studio';
      targetScale = isPortrait ? 0.74 : 0.88;
    } else if (activeActId === 'doors') {
      const door = gallery.getDoor(activeDoorIdx);
      /* Blend smoothly from center corridor toward active door threshold only inside Act 3 */
      const doorBlend = smoothstep(0.59, 0.635, currentU) * (1 - smoothstep(0.715, 0.755, currentU));
      painterDesiredPos.lerp(door.thresholdWorld, doorBlend);
      lastPainterYaw = door.yawToCamera;
      scenePose = 'services';
      targetScale = isPortrait ? 0.80 : 0.90;
      desiredDoorLookX = door.thresholdWorld.x * (isPortrait ? 0.85 : 0.42) * doorBlend;
      desiredDoorCamZ = (door.doorZ - -41.0) * 0.62 * doorBlend;
    } else if (activeActId === 'master') {
      if (isPortrait) {
        painterDesiredPos.set(-0.25, 0, -58.2);
      }
      lastPainterYaw = isPortrait ? 0.14 : 0.26;
      scenePose = 'studio';
      targetScale = isPortrait ? 0.78 : 0.90;
    } else {
      if (isPortrait) {
        painterDesiredPos.set(0.05, 0, -72.0);
      }
      lastPainterYaw = isPortrait ? 0.10 : 0.30;
      showEasel = true;
      scenePose = 'contact';
      targetScale = isPortrait ? 0.76 : 0.94;
    }

    prevPainterPos.copy(rig.root.position);
    const posLerp = reduced ? 1 : Math.min(1, dt * 8.5);
    rig.root.position.lerp(painterDesiredPos, posLerp);
    painterScaleCur += (targetScale - painterScaleCur) * posLerp;
    rig.root.scale.setScalar(painterScaleCur);
    doorLookOffsetX += (desiredDoorLookX - doorLookOffsetX) * Math.min(1, dt * 5.0);
    doorCamZOffset += (desiredDoorCamZ - doorCamZOffset) * Math.min(1, dt * 5.0);

    const frameDist = rig.root.position.distanceTo(prevPainterPos);
    const moveSpeed = frameDist / Math.max(0.008, dt);
    const walkSpeed = clamp(moveSpeed * 0.28, 0, 1.15);

    /* Gently turn toward travel direction when walking swiftly down the corridor */
    let activeYaw = lastPainterYaw;
    if (walkSpeed > 0.35 && frameDist > 0.01 && !reduced) {
      const dx = rig.root.position.x - prevPainterPos.x;
      const dz = rig.root.position.z - prevPainterPos.z;
      const travelYaw = Math.atan2(dx, dz);
      activeYaw = lastPainterYaw + (travelYaw - lastPainterYaw) * clamp((walkSpeed - 0.35) * 0.65, 0, 0.45);
    }

    rig.update(dt, {
      scene: scenePose,
      walkSpeed,
      pointerX: pointerState.x,
      pointerY: pointerState.y,
      userSpin: activeActId === 'doors' ? userSpin : 0,
      reducedMotion: reduced,
      darkFactor,
      showEasel,
      targetYaw: activeYaw
    });

    /* Compute camera spline + subtle mouse parallax + portrait mobile pull-back */
    const cPos = sampleCurve(camPoints, currentU);
    const cLook = sampleCurve(lookPoints, currentU);
    cLook.x += doorLookOffsetX;
    cPos.z += doorCamZOffset;

    if (isPortrait) {
      cPos.z += 2.2;
      cPos.y += 0.38;
      cLook.y -= 0.95;
      if (activeActId === 'gate') {
        cPos.x = 0;
        cLook.x = 0;
        cLook.y = 0.85;
      } else if (activeActId === 'gallery') {
        const plate = gallery.getCanvas(activePlateIdx);
        cPos.x = 0;
        cPos.z = plate.baseZ + 5.8;
        cLook.x = plate.baseX * 0.65;
        cLook.y = 0.95;
      } else if (activeActId === 'archive') {
        cPos.x = -0.35;
        cPos.z = -25.6;
        cLook.x = 1.95;
        cLook.y = 0.60;
      } else if (activeActId === 'doors') {
        cPos.x = 0;
        cPos.z = -36.8 + doorCamZOffset;
        cLook.y = 0.65;
      } else if (activeActId === 'master') {
        cPos.x = -0.35;
        cPos.z = -53.8;
        cLook.x = 1.75;
        cLook.y = 0.60;
      } else if (activeActId === 'contact') {
        cPos.x = 0;
        cPos.z = -64.8;
        cLook.x = 0;
        cLook.y = -0.30;
      }
    }

    const parallaxAmp = reduced ? 0 : 0.24;
    camera.position.set(
      cPos.x + pointerState.x * parallaxAmp,
      cPos.y - pointerState.y * parallaxAmp * 0.42,
      cPos.z
    );
    camera.lookAt(cLook);

    renderer.render(scene, camera);
  };

  rafId = window.requestAnimationFrame(tick);

  return {
    scrollToAct,
    focusPlate,
    openDoor,
    setPersona(id, withBounce = true) {
      rig.setPersona(id, withBounce);
    },
    triggerWave() {
      rig.triggerWave();
    },
    destroy() {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      renderer.dispose();
    }
  };
}
