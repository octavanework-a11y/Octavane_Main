import * as THREE from '../vendor/three.module.min.js';
import { loadScultaGLB } from './glb-loader.mjs';
import { LINEAGE_DOORS, PLATE_NOTES, ARCHIVE_NOTES } from '../data/gallery-chapters.mjs';

function createToonGradientMap() {
  const colors = new Uint8Array([
    118, 118, 118, 255,
    190, 190, 190, 255,
    255, 255, 255, 255
  ]);
  const tex = new THREE.DataTexture(colors, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates crisp editorial sign / placard CanvasTextures (no external fonts needed).
 */
function makePlaqueTexture(lines, { width = 512, height = 160, bg = '#141413', fg = '#F7F6F2', accent = '#FF6B2B', align = 'center' } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = fg;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, width - 16, height - 16);
  ctx.globalAlpha = 1;

  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  const x = align === 'center' ? width / 2 : 34;

  lines.forEach((item) => {
    ctx.fillStyle = item.accent ? accent : fg;
    ctx.font = item.font || '600 32px Manrope, system-ui, sans-serif';
    ctx.fillText(item.text, x, item.y);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeFloorGridTexture(dark = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = dark ? '#131312' : '#F4F2EC';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = dark ? 'rgba(247,246,242,0.08)' : 'rgba(17,17,16,0.085)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 256, 256);
  ctx.beginPath();
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 256);
  ctx.moveTo(0, 128);
  ctx.lineTo(256, 128);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the unified, physically continuous 3D Octavane Cinematic Art Gallery
 * along -Z. The central corridor (x in [-2.0, +2.0]) stays 100% open from the
 * exterior gate (z=+2.0) straight through four architectural portals into the
 * nocturnal Blank Canvas chamber (z=-72.0).
 */
export async function buildGalleryWorld(renderer, projects) {
  const gradientMap = createToonGradientMap();
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 1);

  const palette = {
    paper: new THREE.MeshToonMaterial({ color: 0xF5F3EE, gradientMap }),
    stone: new THREE.MeshToonMaterial({ color: 0xDFDCD3, gradientMap }),
    graphite: new THREE.MeshToonMaterial({ color: 0x5E5B55, gradientMap }),
    wood: new THREE.MeshToonMaterial({ color: 0x4E4A44, gradientMap }),
    charcoal: new THREE.MeshToonMaterial({ color: 0x262624, gradientMap }),
    ink: new THREE.MeshToonMaterial({ color: 0x161615, gradientMap }),
    accent: new THREE.MeshToonMaterial({ color: 0xE25213, gradientMap, emissive: 0x4A1400, emissiveIntensity: 0.25 }),
    canvas: new THREE.MeshToonMaterial({ color: 0xFFFFFF, gradientMap }),
    edge: new THREE.LineBasicMaterial({ color: 0x141413, transparent: true, opacity: 0.72 })
  };

  const world = new THREE.Group();
  const interactive = [];

  /* Load all 8 Sculta models concurrently */
  const [
    archProto,
    gateLeafProto,
    frameProto,
    archiveDeskProto,
    canvasRollProto,
    doorFrameProto,
    doorLeafProto,
    directorsDeskProto
  ] = await Promise.all([
    loadScultaGLB('assets/models/gallery-arch.glb', palette),
    loadScultaGLB('assets/models/gate-leaf.glb', palette, { preservePivot: true }),
    loadScultaGLB('assets/models/gallery-frame.glb', palette, { preservePivot: true }),
    loadScultaGLB('assets/models/archive-desk.glb', palette),
    loadScultaGLB('assets/models/canvas-roll.glb', palette, { preservePivot: true }),
    loadScultaGLB('assets/models/door-frame.glb', palette),
    loadScultaGLB('assets/models/door-leaf.glb', palette, { preservePivot: true }),
    loadScultaGLB('assets/models/directors-desk.glb', palette)
  ]);

  /* -----------------------------------------------------------
   *  CONTINUOUS ARCHITECTURAL FLOOR, WALLS & PORTALS
   * ----------------------------------------------------------- */
  const wallMat = new THREE.MeshToonMaterial({ color: 0xF3F1EB, gradientMap });
  const wallDarkMat = new THREE.MeshToonMaterial({ color: 0x131312, gradientMap });
  const ceilingBeamMat = new THREE.MeshBasicMaterial({ color: 0xDFDCD3 });
  const railMat = new THREE.MeshBasicMaterial({ color: 0x161615 });

  /* Light gallery floor from z=+16 straight through Portal #4 at z=-64.5 */
  const floorTexLight = makeFloorGridTexture(false);
  floorTexLight.repeat.set(16, 40);
  const floorLight = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 80.5),
    new THREE.MeshBasicMaterial({ map: floorTexLight })
  );
  floorLight.rotation.x = -Math.PI / 2;
  floorLight.position.set(0, 0, -24.25);
  world.add(floorLight);

  /* Nocturnal floor inside Act 5 chamber (z=-64.5 to -78.5) */
  const floorTexDark = makeFloorGridTexture(true);
  floorTexDark.repeat.set(10, 8);
  const floorDark = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 14),
    new THREE.MeshBasicMaterial({ map: floorTexDark })
  );
  floorDark.rotation.x = -Math.PI / 2;
  floorDark.position.set(0, 0.005, -71.5);
  world.add(floorDark);

  /* Continuous central walkway runner (x in [-1.2, +1.2]) from z=+12 to z=-64.5 */
  const runner = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 76.5),
    new THREE.MeshBasicMaterial({ color: 0xE6E2D8 })
  );
  runner.rotation.x = -Math.PI / 2;
  runner.position.set(0, 0.008, -26.25);
  world.add(runner);
  const runnerLineMat = new THREE.MeshBasicMaterial({ color: 0x161615, transparent: true, opacity: 0.25 });
  [-1.22, 1.22].forEach((rx) => {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 76.5), runnerLineMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(rx, 0.01, -26.25);
    world.add(stripe);
  });

  /* Subtle dark runner continuing past Dark Portal #4 into Act 5 */
  const runnerDark = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 9.0),
    new THREE.MeshBasicMaterial({ color: 0x1C1C1A })
  );
  runnerDark.rotation.x = -Math.PI / 2;
  runnerDark.position.set(0, 0.01, -69.0);
  world.add(runnerDark);

  /* Subtle burnt-orange welcome line right at the gate threshold */
  const thresholdLine = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 0.06),
    new THREE.MeshBasicMaterial({ color: 0xE25213 })
  );
  thresholdLine.rotation.x = -Math.PI / 2;
  thresholdLine.position.set(0, 0.012, 2.0);
  world.add(thresholdLine);

  /* Exterior courtyard flank walls connecting seamlessly to the Sculta archway */
  [-7.2, 7.2].forEach((wx) => {
    const flank = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.65, 0.56), wallMat);
    flank.position.set(wx, 2.325, 2.0);
    flank.add(new THREE.LineSegments(new THREE.EdgesGeometry(flank.geometry, 30), palette.edge));
    world.add(flank);
  });

  /* Continuous light gallery side walls from z=+2.0 to z=-64.5 (length 66.5m) */
  [-5.4, 5.4].forEach((wx) => {
    const hallWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.2, 66.5), wallMat);
    hallWall.position.set(wx, 2.6, -31.25);
    hallWall.add(new THREE.LineSegments(new THREE.EdgesGeometry(hallWall.geometry, 35), palette.edge));
    world.add(hallWall);

    const baseboard = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 66.5), palette.ink);
    baseboard.position.set(wx, 0.11, -31.25);
    world.add(baseboard);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 24), railMat);
    rail.position.set(wx > 0 ? wx - 0.19 : wx + 0.19, 3.65, -13.0);
    world.add(rail);
  });

  /* Continuous skylight ceiling beams framing perspective along the whole light corridor */
  for (let bz = -1.5; bz >= -62.5; bz -= 4.5) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.16, 0.26), ceilingBeamMat);
    beam.position.set(0, 4.95, bz);
    beam.add(new THREE.LineSegments(new THREE.EdgesGeometry(beam.geometry, 30), palette.edge));
    world.add(beam);
  }

  /* Helper: architectural portal dividing acts while keeping x in [-2.0, +2.0] 100% open */
  function addCorridorPortal(z, titleText, isDark = false) {
    const portal = new THREE.Group();
    portal.position.set(0, 0, z);
    const bodyMat = isDark ? wallDarkMat : wallMat;
    const trimMat = isDark ? palette.charcoal : palette.stone;

    /* Left & right wing walls leaving clear central doorway width = 4.0m (x in [-2.0, +2.0]) */
    [-3.7, 3.7].forEach((px) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(3.4, 5.2, 0.36), bodyMat);
      wing.position.set(px, 2.6, 0);
      wing.add(new THREE.LineSegments(new THREE.EdgesGeometry(wing.geometry, 30), palette.edge));
      portal.add(wing);

      const base = new THREE.Mesh(new THREE.BoxGeometry(3.44, 0.22, 0.42), palette.ink);
      base.position.set(px, 0.11, 0);
      portal.add(base);
    });

    /* Header lintel sitting above clear height y = 4.15m */
    const header = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.05, 0.36), bodyMat);
    header.position.set(0, 4.675, 0);
    header.add(new THREE.LineSegments(new THREE.EdgesGeometry(header.geometry, 30), palette.edge));
    portal.add(header);

    /* Molded jamb pilasters framing the open doorway */
    [-2.08, 2.08].forEach((jx) => {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.25, 0.48), trimMat);
      jamb.position.set(jx, 2.125, 0);
      jamb.add(new THREE.LineSegments(new THREE.EdgesGeometry(jamb.geometry, 30), palette.edge));
      portal.add(jamb);
    });

    const beamCap = new THREE.Mesh(new THREE.BoxGeometry(4.64, 0.22, 0.52), palette.ink);
    beamCap.position.set(0, 4.22, 0);
    beamCap.add(new THREE.LineSegments(new THREE.EdgesGeometry(beamCap.geometry, 30), palette.edge));
    portal.add(beamCap);

    /* Overhead threshold strip on floor */
    const floorStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(4.0, 0.06),
      new THREE.MeshBasicMaterial({ color: isDark ? 0xFF6B2B : 0xC84308 })
    );
    floorStrip.rotation.x = -Math.PI / 2;
    floorStrip.position.set(0, 0.013, 0);
    portal.add(floorStrip);

    /* Crisp overhead room plaque facing +Z toward approaching visitor */
    const signTex = makePlaqueTexture(
      [{ text: titleText, y: 64, font: '700 28px Manrope, system-ui, sans-serif', accent: isDark }],
      { width: 820, height: 128, bg: isDark ? '#1B1B19' : '#141413', fg: '#F7F6F2', accent: '#FF6B2B' }
    );
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.1, 0.42),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    sign.position.set(0, 4.66, 0.21);
    portal.add(sign);

    world.add(portal);
  }

  addCorridorPortal(-24.8, '02  ·  THE ARCHIVE WING', false);
  addCorridorPortal(-36.5, '03  ·  THE ATELIER CORRIDOR', false);
  addCorridorPortal(-53.8, '04  ·  THE MASTER ROOM', false);
  addCorridorPortal(-64.5, '05  ·  THE BLANK CANVAS', true);

  /* -----------------------------------------------------------
   *  ACT 0: EXTERIOR GALLERY ARCHWAY & TWIN HINGED GATE
   * ----------------------------------------------------------- */
  const archGroup = archProto.clone();
  archGroup.position.set(0, 0, 2.0);
  world.add(archGroup);

  /* Crisp exterior gallery plaque mounted on the upper black cornice fascia (clear of keystone) */
  const archSignTex = makePlaqueTexture(
    [
      { text: 'OCTAVANE GALLERY  ·  NAMAN JAIN & SOHAM PANDIT', y: 64, font: '700 28px Manrope, system-ui, sans-serif' }
    ],
    { width: 960, height: 128, bg: '#141413', fg: '#F7F6F2', accent: '#FF6B2B' }
  );
  const archSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.45, 0.24),
    new THREE.MeshBasicMaterial({ map: archSignTex })
  );
  archSign.position.set(0, 4.93, 2.57);
  world.add(archSign);

  /* Twin hinged wrought-iron gate leaves anchored at inner jamb x=±1.70 */
  const leftGatePivot = new THREE.Group();
  leftGatePivot.position.set(-1.70, 0, 2.06);
  const leftGateMesh = gateLeafProto.clone();
  leftGatePivot.add(leftGateMesh);
  world.add(leftGatePivot);

  const rightGatePivot = new THREE.Group();
  rightGatePivot.position.set(1.70, 0, 2.06);
  const rightGateMesh = gateLeafProto.clone();
  rightGateMesh.scale.x = -1;
  rightGatePivot.add(rightGateMesh);
  world.add(rightGatePivot);

  /* Small decorative monochrome courtyard bollards flanking the entrance */
  [-3.25, 3.25].forEach((bx) => {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.92, 16), palette.charcoal);
    bollard.position.set(bx, 0.46, 3.65);
    bollard.add(new THREE.LineSegments(new THREE.EdgesGeometry(bollard.geometry, 30), palette.edge));
    world.add(bollard);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.06, 16), palette.accent);
    cap.position.set(bx, 0.95, 3.65);
    world.add(cap);
  });

  /* -----------------------------------------------------------
   *  ACT 1: MAIN EXHIBITION HALL (6 FULL-COLOR FRAMED CANVASES)
   * ----------------------------------------------------------- */
  const featured = projects.filter((p) => p.group === 'featured');
  const texLoader = new THREE.TextureLoader();
  const canvasEntries = [];

  featured.forEach((proj, idx) => {
    const isLeft = idx % 2 === 0;
    const x = isLeft ? -3.55 : 3.55;
    const y = 2.02;
    const z = -4.0 - idx * 3.6;
    const baseRotY = isLeft ? 0.44 : -0.44;

    const frameGroup = new THREE.Group();
    frameGroup.position.set(x, y, z);
    frameGroup.rotation.y = baseRotY;

    /* Sculta frame backing_plate is at +Z, so rotate PI to face +Z toward visitor */
    const frameMesh = frameProto.clone();
    frameMesh.rotation.y = Math.PI;
    frameGroup.add(frameMesh);

    /* Full-color website canvas texture with right-edge scrollbar crop (repeat.x = 0.988) */
    const tex = texLoader.load(proj.image);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    tex.repeat.set(0.988, 1);
    tex.offset.set(0, 0);

    const artMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.16, 1.215),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    artMesh.position.set(0, 0, 0.025);
    frameGroup.add(artMesh);

    /* Crisp museum suspension wire reaching up toward ceiling rail */
    [-0.78, 0.78].forEach((wx) => {
      const wire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.006, 0.006, 2.95, 6),
        palette.ink
      );
      wire.position.set(wx, 2.26, 0);
      frameGroup.add(wire);
    });

    /* Subtle museum wall placard below each frame */
    const placTex = makePlaqueTexture(
      [
        { text: `${proj.index}  ·  ${proj.status.toUpperCase()}`, y: 40, font: '600 18px Manrope, system-ui, sans-serif', accent: true },
        { text: proj.name, y: 84, font: '700 32px Manrope, system-ui, sans-serif', fg: '#161615' }
      ],
      { width: 512, height: 120, bg: '#F7F6F2', fg: '#161615', accent: '#C84308', align: 'center' }
    );
    const placard = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 0.28),
      new THREE.MeshBasicMaterial({ map: placTex })
    );
    placard.position.set(0, -1.04, 0.04);
    frameGroup.add(placard);

    /* Attach picking target metadata */
    const hitPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.58, 1.68),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitPlane.position.set(0, 0, 0.08);
    hitPlane.userData = {
      kind: 'project',
      index: idx,
      id: proj.id,
      name: proj.name,
      note: PLATE_NOTES[proj.id] || proj.summary
    };
    frameGroup.add(hitPlane);
    interactive.push(hitPlane);

    /* Soft museum spotlight halo on floor beneath canvas */
    const halo = new THREE.Mesh(
      new THREE.CircleGeometry(1.25, 24),
      new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.34, depthWrite: false })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.set(x * 0.85, 0.015, z + 0.35);
    world.add(halo);

    world.add(frameGroup);
    canvasEntries.push({
      proj,
      index: idx,
      group: frameGroup,
      baseX: x,
      baseY: y,
      baseZ: z,
      baseRotY,
      hoverAmt: 0
    });
  });

  /* -----------------------------------------------------------
   *  ACT 2: RIGHT-SIDE ARCHIVE ALCOVE (CORRIDOR STAYS 100% OPEN)
   * ----------------------------------------------------------- */
  const archiveGroup = new THREE.Group();
  archiveGroup.position.set(2.45, 0, -31.0);
  archiveGroup.rotation.y = -0.52;
  world.add(archiveGroup);

  const archiveDesk = archiveDeskProto.clone();
  archiveDesk.rotation.y = Math.PI;
  archiveGroup.add(archiveDesk);

  /* Crisp sign mounted cleanly on the RIGHT corridor wall above the archive desk */
  const archWallSignTex = makePlaqueTexture(
    [
      { text: '02  /  THE ARCHIVE DESK', y: 46, font: '600 22px Manrope, system-ui, sans-serif', accent: true },
      { text: 'Four Shipped Client Builds', y: 102, font: '700 38px Manrope, system-ui, sans-serif', fg: '#F7F6F2' }
    ],
    { width: 680, height: 148, bg: '#161615', fg: '#F7F6F2', accent: '#FF6B2B' }
  );
  const archWallSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.65, 0.58),
    new THREE.MeshBasicMaterial({ map: archWallSignTex })
  );
  archWallSign.position.set(5.18, 2.45, -31.0);
  archWallSign.rotation.y = -Math.PI / 2;
  world.add(archWallSign);

  const archiveProjects = projects.filter((p) => p.group === 'additional');
  const rollEntries = [];

  archiveProjects.forEach((proj, idx) => {
    const rx = -0.84 + idx * 0.56;
    const rollPivot = new THREE.Group();
    rollPivot.position.set(rx, 0.99, 0.0);

    const rollMesh = canvasRollProto.clone();
    rollMesh.rotation.y = Math.PI;
    rollPivot.add(rollMesh);

    /* Crisp numbered label hovering cleanly on front of cradle */
    const tagTex = makePlaqueTexture(
      [
        { text: proj.index, y: 36, font: '700 28px Manrope, system-ui, sans-serif', accent: true },
        { text: proj.name.replace(' Broadband', '').replace(' Clinic', ''), y: 78, font: '600 20px Manrope, system-ui, sans-serif', fg: '#161615' }
      ],
      { width: 220, height: 108, bg: '#F7F6F2', fg: '#161615', accent: '#C84308' }
    );
    const tagCard = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.22),
      new THREE.MeshBasicMaterial({ map: tagTex })
    );
    tagCard.position.set(0, -0.14, 0.585);
    tagCard.rotation.x = -0.22;
    rollPivot.add(tagCard);

    /* Generous raycast hitbox for effortless clicking */
    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.36, 0.95),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.set(0, 0.04, 0.05);
    hitBox.userData = {
      kind: 'archive',
      index: idx,
      id: proj.id,
      name: proj.name,
      note: ARCHIVE_NOTES[proj.id] || proj.summary
    };
    rollPivot.add(hitBox);
    interactive.push(hitBox);

    archiveGroup.add(rollPivot);
    rollEntries.push({
      proj,
      index: idx,
      pivot: rollPivot,
      mesh: rollMesh,
      baseY: 0.99,
      hoverAmt: 0
    });
  });

  /* -----------------------------------------------------------
   *  ACT 3: SYMMETRICAL 6-DOOR ATELIER CORRIDOR (OPEN THROUGHWAY)
   * ----------------------------------------------------------- */
  const doorEntries = [];
  const zSlots = [-41.0, -45.2, -49.4];

  LINEAGE_DOORS.forEach((door, idx) => {
    const isLeft = idx < 3;
    const slot = idx % 3;
    const dx = isLeft ? -4.05 : 4.05;
    const dz = zSlots[slot];
    const rotY = isLeft ? 1.14 : -1.14;

    const unit = new THREE.Group();
    unit.position.set(dx, 0, dz);
    unit.rotation.y = rotY;

    const frame = doorFrameProto.clone();
    frame.rotation.y = Math.PI;
    unit.add(frame);

    /* Warm subtle backlit interior alcove behind each doorway */
    const innerRoom = new THREE.Mesh(
      new THREE.PlaneGeometry(1.22, 2.34),
      new THREE.MeshBasicMaterial({ color: 0xFFE9DB })
    );
    innerRoom.position.set(0, 1.17, -0.14);
    unit.add(innerRoom);

    /* Shallow backing box behind the door alcove so no wall gap shows when door opens */
    const backing = new THREE.Mesh(new THREE.BoxGeometry(1.66, 2.95, 0.22), wallMat);
    backing.position.set(0, 1.475, -0.28);
    unit.add(backing);

    /* Door leaf hinged cleanly at right jamb (x = +0.60) so knob faces corridor (+Z local) */
    const hingePivot = new THREE.Group();
    hingePivot.position.set(0.60, 0, 0.02);
    const leaf = doorLeafProto.clone();
    leaf.rotation.y = Math.PI;
    hingePivot.add(leaf);
    unit.add(hingePivot);

    /* Crisp plaque crowning the doorway */
    const doorTex = makePlaqueTexture(
      [
        { text: `${door.num}  ·  ${door.shortLabel.toUpperCase()}`, y: 42, font: '700 28px Manrope, system-ui, sans-serif', accent: true },
        { text: door.hat, y: 86, font: '500 20px Manrope, system-ui, sans-serif', fg: '#F7F6F2' }
      ],
      { width: 380, height: 120, bg: '#161615', fg: '#F7F6F2', accent: '#FF6B2B' }
    );
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(1.14, 0.25),
      new THREE.MeshBasicMaterial({ map: doorTex })
    );
    plaque.position.set(0, 2.98, 0.14);
    unit.add(plaque);

    /* Floor threshold mat in front of each door */
    const mat = new THREE.Mesh(
      new THREE.PlaneGeometry(1.24, 0.56),
      new THREE.MeshBasicMaterial({ color: 0xDFDCD3 })
    );
    mat.rotation.x = -Math.PI / 2;
    mat.position.set(0, 0.014, 0.42);
    unit.add(mat);

    /* Raycast hitbox */
    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 2.95, 0.35),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.set(0, 1.5, 0.12);
    hitBox.userData = {
      kind: 'door',
      index: idx,
      persona: door.persona,
      character: door.character
    };
    unit.add(hitBox);
    interactive.push(hitBox);

    /* Threshold world position inside the open corridor facing the camera */
    const thresholdWorld = new THREE.Vector3(0, 0, 1.55);
    thresholdWorld.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    thresholdWorld.add(new THREE.Vector3(dx, 0, dz));

    world.add(unit);
    doorEntries.push({
      door,
      index: idx,
      isLeft,
      doorZ: dz,
      hingePivot,
      innerRoom,
      mat,
      thresholdWorld,
      yawToCamera: isLeft ? 0.52 : -0.52,
      openAmt: idx === 0 ? 1 : 0
    });
  });

  /* -----------------------------------------------------------
   *  ACT 4: RIGHT-SIDE MASTER ROOM ALCOVE (OPEN TO DARK PORTAL)
   * ----------------------------------------------------------- */
  const masterGroup = new THREE.Group();
  masterGroup.position.set(2.35, 0, -59.0);
  masterGroup.rotation.y = -0.38;
  world.add(masterGroup);

  const directorsDesk = directorsDeskProto.clone();
  directorsDesk.rotation.y = Math.PI;
  masterGroup.add(directorsDesk);

  /* Twin subtle glowing lamp pools under the burnt-orange architect shades */
  [-0.88, 0.88].forEach((lx) => {
    const glow = new THREE.Mesh(
      new THREE.CircleGeometry(0.45, 20),
      new THREE.MeshBasicMaterial({ color: 0xFFE8D8, transparent: true, opacity: 0.42, depthWrite: false })
    );
    glow.rotation.x = -Math.PI / 2;
    glow.position.set(lx, 0.84, 0.06);
    masterGroup.add(glow);
  });

  /* Founder plaque & architectural drafting rule lines mounted on RIGHT corridor wall */
  const masterSignTex = makePlaqueTexture(
    [
      { text: '04  /  THE MASTER ROOM', y: 46, font: '600 22px Manrope, system-ui, sans-serif', accent: true },
      { text: 'Naman Jain  &  Soham Pandit', y: 102, font: '700 36px Manrope, system-ui, sans-serif', fg: '#161615' }
    ],
    { width: 680, height: 148, bg: '#F7F6F2', fg: '#161615', accent: '#C84308' }
  );
  const masterSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 0.60),
    new THREE.MeshBasicMaterial({ map: masterSignTex })
  );
  masterSign.position.set(5.18, 2.55, -59.0);
  masterSign.rotation.y = -Math.PI / 2;
  world.add(masterSign);

  [-1.2, 0, 1.2].forEach((lz) => {
    const vLine = new THREE.Mesh(
      new THREE.PlaneGeometry(0.015, 3.6),
      new THREE.MeshBasicMaterial({ color: 0x161615, transparent: true, opacity: 0.14 })
    );
    vLine.position.set(5.21, 2.1, -59.0 + lz);
    vLine.rotation.y = -Math.PI / 2;
    world.add(vLine);
  });

  /* -----------------------------------------------------------
   *  ACT 5: NOCTURNAL BLANK CANVAS CHAMBER (z = -64.5 to -76.5)
   * ----------------------------------------------------------- */
  [-6.8, 6.8].forEach((wx) => {
    const darkSideWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 6.5, 12.2), wallDarkMat);
    darkSideWall.position.set(wx, 3.25, -70.6);
    world.add(darkSideWall);
  });

  /* Short shoulder walls sealing x in [5.4, 6.8] at the transition portal z = -64.5 */
  [-6.1, 6.1].forEach((sx) => {
    const shoulder = new THREE.Mesh(new THREE.BoxGeometry(1.5, 6.5, 0.36), wallDarkMat);
    shoulder.position.set(sx, 3.25, -64.5);
    world.add(shoulder);
  });

  const darkBackWall = new THREE.Mesh(new THREE.BoxGeometry(14.0, 6.5, 0.32), wallDarkMat);
  darkBackWall.position.set(0, 3.25, -76.5);
  world.add(darkBackWall);

  /* Dramatic overhead gallery spotlight halo around the painter & blank easel */
  const spotHalo = new THREE.Mesh(
    new THREE.CircleGeometry(2.65, 36),
    new THREE.MeshBasicMaterial({ color: 0xF7F6F2, transparent: true, opacity: 0.08, depthWrite: false })
  );
  spotHalo.rotation.x = -Math.PI / 2;
  spotHalo.position.set(-1.95, 0.018, -72.0);
  world.add(spotHalo);

  return {
    world,
    palette,
    interactive,
    gates: { left: leftGatePivot, right: rightGatePivot },
    canvases: canvasEntries,
    rolls: rollEntries,
    doors: doorEntries,
    spotHalo,
    setDarkFactor(d) {
      const clamped = Math.max(0, Math.min(1, d));
      palette.edge.color.setHex(0x141413).lerp(new THREE.Color(0x8E8B82), clamped * 0.65);
      palette.edge.opacity = 0.72 - clamped * 0.25;
      spotHalo.material.opacity = 0.05 + clamped * 0.10;
    },
    getCanvas(index) {
      return canvasEntries[Math.max(0, Math.min(canvasEntries.length - 1, index))];
    },
    getDoor(index) {
      return doorEntries[Math.max(0, Math.min(doorEntries.length - 1, index))];
    }
  };
}
