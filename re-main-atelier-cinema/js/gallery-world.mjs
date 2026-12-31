import * as THREE from '../vendor/three.module.min.js';
import { loadScultaGLB } from './glb-loader.mjs';
import { createArchitecturalPalette } from './pbr-materials.mjs';
import { LINEAGE_DOORS, PLATE_NOTES, ARCHIVE_NOTES } from '../data/gallery-chapters.mjs';

/**
 * Generates crisp editorial signage / placard CanvasTextures (zero external fonts).
 */
function makePlaqueTexture(lines, { width = 512, height = 160, bg = '#151514', fg = '#F7F4EE', accent = '#D85218', align = 'center', border = true } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  if (border) {
    ctx.strokeStyle = fg;
    ctx.globalAlpha = 0.18;
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, width - 16, height - 16);
    ctx.globalAlpha = 1;
  }

  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  const x = align === 'center' ? width / 2 : 34;

  lines.forEach((item) => {
    ctx.fillStyle = item.accent ? accent : (item.color || fg);
    ctx.font = item.font || '600 32px Manrope, system-ui, sans-serif';
    ctx.fillText(item.text, x, item.y);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Builds a single hinged satin-bronze & architectural-glass arched gallery door leaf
 * (replaces the old wrought-iron jail-bar gate with a contemporary European museum entrance).
 */
function buildGlassDoorLeaf(side, palette) {
  /* Hinge sits at x=0 locally; leaf extends inward toward -side * width */
  const leafW = 1.76;
  const leafH = 3.85;
  const depth = 0.085;
  const stileW = 0.12;
  const pivot = new THREE.Group();
  const dir = side === 'left' ? 1 : -1;

  const addBar = (w, h, d, cx, cy, cz, mat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(cx, cy, cz);
    m.castShadow = true;
    m.receiveShadow = true;
    pivot.add(m);
    return m;
  };

  /* Outer bronze stiles (slimmer inner meeting stile so double doors feel architectural & light) */
  addBar(stileW, leafH, depth, dir * (stileW / 2), leafH / 2, 0, palette.bronze);
  addBar(0.055, leafH, depth, dir * (leafW - 0.0275), leafH / 2, 0, palette.bronze);

  /* Top rail, solid architectural kickplate, and refined horizontal muntins */
  addBar(leafW, 0.14, depth, dir * (leafW / 2), leafH - 0.07, 0, palette.bronze);
  addBar(leafW, 0.42, depth, dir * (leafW / 2), 0.21, 0, palette.bronze);
  addBar(leafW - stileW * 1.4, 0.045, depth * 0.72, dir * (leafW / 2), 1.45, 0, palette.bronze);
  addBar(leafW - stileW * 1.4, 0.045, depth * 0.72, dir * (leafW / 2), 2.68, 0, palette.bronze);

  /* Translucent glass pane letting sunlit gallery skylight glow warmly through */
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(leafW - stileW * 2, leafH - 0.56),
    palette.glassDoor
  );
  glass.position.set(dir * (leafW / 2), 0.42 + (leafH - 0.56) / 2, 0);
  glass.castShadow = false;
  glass.receiveShadow = false;
  pivot.add(glass);

  /* Minimal brushed-brass museum pull bar on both faces */
  const pullX = dir * (leafW - 0.22);
  [-0.085, 0.085].forEach((pz) => {
    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.017, 0.017, 0.88, 12),
      palette.brass
    );
    bar.position.set(pullX, 1.32, pz);
    bar.castShadow = true;
    pivot.add(bar);

    [0.98, 1.66].forEach((sy) => {
      const standOff = new THREE.Mesh(
        new THREE.CylinderGeometry(0.013, 0.013, 0.07, 10),
        palette.brass
      );
      standOff.rotation.x = Math.PI / 2;
      standOff.position.set(pullX, sy, pz * 0.55);
      pivot.add(standOff);
    });
  });

  return pivot;
}

/**
 * Builds the cohesive, real-shadow, PMREM-lit PBR 3D Octavane Art Gallery (Acts 0–3).
 * Acts 4 (Master Room) and 5 (Blank Canvas) transition seamlessly into the approved
 * photographic spreads via #photo-finale behind #cinema-canvas.
 */
export async function buildGalleryWorld(renderer, projects) {
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 4);
  const palette = createArchitecturalPalette(renderer);

  const world = new THREE.Group();
  const interactive = [];

  const makeShadowDisc = (w, d, opacity = 0.44) => {
    const geo = new THREE.PlaneGeometry(w, d);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      map: palette.shadowTex,
      transparent: true,
      opacity,
      depthWrite: false
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.y = 0.008;
    return m;
  };

  /* Load bespoke watertight Sculta 0.6.0 solids in parallel (smooth PBR, ZERO wireframes) */
  const [
    archProto,
    easelProto,
    frameProto,
    archiveDeskProto,
    canvasRollProto,
    doorFrameProto,
    doorLeafProto
  ] = await Promise.all([
    loadScultaGLB('assets/models/gallery-arch.glb', palette, { showEdges: false }),
    loadScultaGLB('assets/models/easel-stand.glb', palette, { showEdges: false }),
    loadScultaGLB('assets/models/gallery-frame.glb', palette, { showEdges: false, preservePivot: true }),
    loadScultaGLB('assets/models/archive-desk.glb', palette, { showEdges: false }),
    loadScultaGLB('assets/models/canvas-roll.glb', palette, { showEdges: false, preservePivot: true }),
    loadScultaGLB('assets/models/door-frame.glb', palette, { showEdges: false }),
    loadScultaGLB('assets/models/door-leaf.glb', palette, { showEdges: false, preservePivot: true })
  ]);

  /* Architectural shared PBR materials */
  const wallLime = palette.cloneLime(3, 1.4);
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xFFFFFF,
    map: wallLime.map,
    bumpMap: wallLime.bumpMap,
    bumpScale: 0.015,
    roughness: 0.90,
    metalness: 0.0
  });

  const wallLongLime = palette.cloneLime(6, 1.4);
  const wallLongMat = new THREE.MeshStandardMaterial({
    color: 0xFFFFFF,
    map: wallLongLime.map,
    bumpMap: wallLongLime.bumpMap,
    bumpScale: 0.015,
    roughness: 0.90,
    metalness: 0.0
  });

  const skylightGlowMat = new THREE.MeshStandardMaterial({
    color: 0xFFFFFF,
    emissive: 0xFFFBF2,
    emissiveIntensity: 0.78,
    roughness: 0.25,
    metalness: 0.0
  });

  const warmCoveMat = new THREE.MeshStandardMaterial({
    color: 0xFFF8EC,
    emissive: 0xFFE9C9,
    emissiveIntensity: 0.85,
    roughness: 0.35,
    metalness: 0.0
  });

  const plinthTrimMat = new THREE.MeshStandardMaterial({
    color: 0x22211F,
    roughness: 0.56,
    metalness: 0.12
  });

  const rafterMat = new THREE.MeshStandardMaterial({
    color: 0xECE8E0,
    roughness: 0.78,
    metalness: 0.0
  });

  /* -----------------------------------------------------------
   *  CONTINUOUS GROUNDED ARCHITECTURAL FLOORS (y = 0)
   * ----------------------------------------------------------- */
  /* Courtyard honed travertine plaza (z = +2.0 to +18.0) */
  const plazaMaps = palette.cloneTrav(7, 5);
  const plazaFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 16),
    new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      map: plazaMaps.map,
      roughnessMap: plazaMaps.roughnessMap,
      bumpMap: plazaMaps.bumpMap,
      bumpScale: 0.012,
      roughness: 0.74,
      metalness: 0.02
    })
  );
  plazaFloor.rotation.x = -Math.PI / 2;
  plazaFloor.position.set(0, 0, 10.0);
  plazaFloor.receiveShadow = true;
  world.add(plazaFloor);

  /* Act 1 Exhibition Hall warm European oak floor (z = +2.0 to -24.8) */
  const oakMaps = palette.cloneOak(4.5, 6);
  const hallFloorOak = new THREE.Mesh(
    new THREE.PlaneGeometry(11.6, 26.8),
    new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      map: oakMaps.map,
      roughnessMap: oakMaps.roughnessMap,
      bumpMap: oakMaps.bumpMap,
      bumpScale: 0.012,
      roughness: 0.62,
      metalness: 0.02
    })
  );
  hallFloorOak.rotation.x = -Math.PI / 2;
  hallFloorOak.position.set(0, 0, -11.4);
  hallFloorOak.receiveShadow = true;
  world.add(hallFloorOak);

  /* Act 2 Archive + Act 3 Corridor full honed travertine floor (z = -24.8 to -55.0) */
  const innerStoneMaps = palette.cloneTrav(3.5, 9);
  const innerStoneFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(11.6, 30.2),
    new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      map: innerStoneMaps.map,
      roughnessMap: innerStoneMaps.roughnessMap,
      bumpMap: innerStoneMaps.bumpMap,
      bumpScale: 0.012,
      roughness: 0.56,
      metalness: 0.03
    })
  );
  innerStoneFloor.rotation.x = -Math.PI / 2;
  innerStoneFloor.position.set(0, 0, -39.9);
  innerStoneFloor.receiveShadow = true;
  world.add(innerStoneFloor);

  /* Continuous central travertine walkway runner through Act 1 (aligns with scene-hall.jpg!) */
  const runnerMaps = palette.cloneTrav(1.15, 7);
  const runner = new THREE.Mesh(
    new THREE.PlaneGeometry(2.9, 26.8),
    new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      map: runnerMaps.map,
      roughnessMap: runnerMaps.roughnessMap,
      bumpMap: runnerMaps.bumpMap,
      bumpScale: 0.01,
      roughness: 0.52,
      metalness: 0.03
    })
  );
  runner.rotation.x = -Math.PI / 2;
  runner.position.set(0, 0.004, -11.4);
  runner.receiveShadow = true;
  world.add(runner);

  /* Subtle recessed brass threshold strip at glass entrance (z = +2.0) */
  const threshold = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.018, 0.16), palette.brass);
  threshold.position.set(0, 0.006, 2.0);
  threshold.receiveShadow = true;
  world.add(threshold);

  /* Helper: architectural wall partition with centered portal opening */
  const addPortalWall = (z, openW, openH, totalW = 11.4, totalH = 5.4, labelLines = null) => {
    const g = new THREE.Group();
    g.position.set(0, 0, z);
    const wingW = (totalW - openW) / 2;
    const thick = 0.56;

    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(wingW, totalH, thick), wallMat);
      wing.position.set(side * (openW / 2 + wingW / 2), totalH / 2, 0);
      wing.castShadow = true;
      wing.receiveShadow = true;
      g.add(wing);

      const base = new THREE.Mesh(new THREE.BoxGeometry(wingW, 0.09, thick + 0.04), plinthTrimMat);
      base.position.set(side * (openW / 2 + wingW / 2), 0.045, 0);
      g.add(base);
    });

    const headerH = totalH - openH;
    const header = new THREE.Mesh(new THREE.BoxGeometry(openW + 0.04, headerH, thick), wallMat);
    header.position.set(0, openH + headerH / 2, 0);
    header.castShadow = true;
    header.receiveShadow = true;
    g.add(header);

    /* Subtle dark recessed architrave portal casing */
    const jambGeo = new THREE.BoxGeometry(0.11, openH, thick + 0.06);
    [-1, 1].forEach((side) => {
      const jamb = new THREE.Mesh(jambGeo, palette.doorTrim);
      jamb.position.set(side * (openW / 2 + 0.04), openH / 2, 0);
      jamb.castShadow = true;
      jamb.receiveShadow = true;
      g.add(jamb);
    });
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(openW + 0.24, 0.14, thick + 0.08), palette.doorTrim);
    lintel.position.set(0, openH + 0.06, 0);
    lintel.castShadow = true;
    g.add(lintel);

    /* Warm subtle backlit transom strip inside the portal header */
    const cove = new THREE.Mesh(new THREE.PlaneGeometry(openW - 0.16, 0.24), warmCoveMat);
    cove.position.set(0, openH - 0.02, thick / 2 + 0.01);
    g.add(cove);

    if (labelLines) {
      const plaqueTex = makePlaqueTexture(labelLines, { width: 512, height: 96, bg: '#181817', fg: '#F7F4EE', accent: '#D85218' });
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(2.55, 0.42, 0.06),
        new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.48, metalness: 0.08 })
      );
      sign.position.set(0, openH + 0.46, thick / 2 + 0.04);
      sign.castShadow = true;
      g.add(sign);
    }

    world.add(g);
    return g;
  };

  /* -----------------------------------------------------------
   *  ACT 0 (z = +2.0): MONUMENTAL EUROPEAN GALLERY ENTRANCE
   *  Arched travertine portico + hinged bronze & glass double doors
   * ----------------------------------------------------------- */
  const facadeGroup = new THREE.Group();
  facadeGroup.position.set(0, 0, 2.0);
  world.add(facadeGroup);

  const facadeWallMat = new THREE.MeshStandardMaterial({
    color: 0xECE7DD,
    map: wallLongLime.map,
    bumpMap: wallLongLime.bumpMap,
    bumpScale: 0.02,
    roughness: 0.86,
    metalness: 0.0
  });

  const openW = 3.56;
  const openH = 3.88;
  const facH = 7.4;
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(11.5, facH, 0.72), facadeWallMat);
    wing.position.set(side * (openW / 2 + 5.75), facH / 2, 0);
    wing.castShadow = true;
    wing.receiveShadow = true;
    facadeGroup.add(wing);

    /* Grounded limestone plinth base along facade */
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.46, 0.84), palette.stone);
    plinth.position.set(side * (openW / 2 + 5.75), 0.23, 0.04);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    facadeGroup.add(plinth);
  });

  const facHeader = new THREE.Mesh(new THREE.BoxGeometry(openW + 0.04, facH - openH, 0.72), facadeWallMat);
  facHeader.position.set(0, openH + (facH - openH) / 2, 0);
  facHeader.castShadow = true;
  facHeader.receiveShadow = true;
  facadeGroup.add(facHeader);

  /* Sculta monumental arched surround (smooth limestone PBR, zero wireframe) */
  const entranceArch = archProto.clone(true);
  entranceArch.position.set(0, 0, 0.16);
  entranceArch.scale.set(0.96, 0.88, 1.0);
  facadeGroup.add(entranceArch);

  /* Refined travertine museum entablature frieze plaque */
  const entabTex = makePlaqueTexture(
    [
      { text: 'OCTAVANE  ·  ART GALLERY', y: 52, font: '700 28px Manrope, system-ui, sans-serif', color: '#181817' },
      { text: 'WEB ENGINEERING ATELIER  ·  EST. 2024', y: 92, font: '600 14px Manrope, system-ui, sans-serif', accent: true }
    ],
    { width: 640, height: 132, bg: '#F4F0E7', fg: '#181817', accent: '#C84308', border: true }
  );
  const entablature = new THREE.Mesh(
    new THREE.BoxGeometry(4.0, 0.66, 0.14),
    new THREE.MeshStandardMaterial({ map: entabTex, roughness: 0.65, metalness: 0.02 })
  );
  entablature.position.set(0, 4.92, 0.44);
  entablature.castShadow = true;
  facadeGroup.add(entablature);

  /* Warm translucent arched fanlight transom glowing above the double glass doors */
  const fanlight = new THREE.Mesh(new THREE.PlaneGeometry(3.46, 0.56), skylightGlowMat);
  fanlight.position.set(0, 4.18, 0.04);
  facadeGroup.add(fanlight);

  /* Hinged bronze-and-glass gallery double doors (NO jail bars!) */
  const leftGatePivot = buildGlassDoorLeaf('left', palette);
  leftGatePivot.position.set(-1.76, 0, 0.08);
  facadeGroup.add(leftGatePivot);

  const rightGatePivot = buildGlassDoorLeaf('right', palette);
  rightGatePivot.position.set(1.76, 0, 0.08);
  facadeGroup.add(rightGatePivot);

  /* Grounded architectural limestone courtyard planters flanking the entrance */
  [-3.85, 3.85].forEach((bx) => {
    const sh = makeShadowDisc(1.1, 1.1, 0.36);
    sh.position.set(bx, 0.008, 3.6);
    world.add(sh);

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 0.68), palette.stone);
    plinth.position.set(bx, 0.36, 3.6);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    world.add(plinth);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.76), palette.paper);
    cap.position.set(bx, 0.76, 3.6);
    cap.castShadow = true;
    world.add(cap);

    const accentPin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 16), palette.brass);
    accentPin.position.set(bx, 0.82, 3.6);
    world.add(accentPin);
  });

  /* Subtle warm architectural sconce glow on flanking portico piers */
  [-2.58, 2.58].forEach((sx) => {
    const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.08), palette.bronze);
    sconce.position.set(sx, 2.45, 0.44);
    facadeGroup.add(sconce);
    const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.10, 0.32), warmCoveMat);
    lens.position.set(sx, 2.45, 0.485);
    facadeGroup.add(lens);
  });

  /* -----------------------------------------------------------
   *  ACT 1 (z = +2.0 to -24.8): SUNLIT SKYLIGHT EXHIBITION HALL
   *  6 physical Sculta dark-walnut wooden easel stands grounded on y=0
   * ----------------------------------------------------------- */
  [-5.45, 5.45].forEach((wx) => {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.4, 26.8), wallLongMat);
    w.position.set(wx, 2.7, -11.4);
    w.receiveShadow = true;
    world.add(w);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.09, 26.8), plinthTrimMat);
    base.position.set(wx, 0.045, -11.4);
    world.add(base);

    const coveSlot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 26.8), warmCoveMat);
    coveSlot.position.set(wx + (wx < 0 ? 0.22 : -0.22), 5.05, -11.4);
    world.add(coveSlot);
  });

  /* Coffered overhead skylight ceiling glowing across the Exhibition Hall */
  const skylightGlass = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 26.6), skylightGlowMat);
  skylightGlass.rotation.x = Math.PI / 2;
  skylightGlass.position.set(0, 5.38, -11.4);
  world.add(skylightGlass);

  [-4.4, 4.4].forEach((cx) => {
    const soffit = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.28, 26.8), rafterMat);
    soffit.position.set(cx, 5.26, -11.4);
    world.add(soffit);
  });

  for (let z = 0.0; z >= -24.0; z -= 2.4) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.24, 0.16), rafterMat);
    beam.position.set(0, 5.22, z);
    beam.castShadow = true;
    world.add(beam);
  }

  /* 6 Physical Sculta Dark-Walnut Gallery Easel Stands holding full-color websites */
  const featured = projects.filter((p) => p.group === 'featured');
  const texLoader = new THREE.TextureLoader();

  featured.forEach((proj, idx) => {
    const isLeft = idx % 2 === 0;
    const zPos = -4.2 - idx * 3.55;
    const xPos = isLeft ? -2.55 : 2.55;
    const rotY = isLeft ? 0.44 : -0.44;

    const standGroup = new THREE.Group();
    standGroup.position.set(xPos, 0, zPos);
    standGroup.rotation.y = rotY;
    world.add(standGroup);

    /* Soft contact AO shadow right beneath easel legs (zero floating!) */
    const sh = makeShadowDisc(2.1, 1.8, 0.48);
    sh.position.set(0, 0.006, -0.35);
    standGroup.add(sh);

    /* Sculta watertight dark-walnut A-frame easel grounded flush at y = 0 */
    const easel = easelProto.clone(true);
    easel.scale.setScalar(0.96);
    standGroup.add(easel);

    /* Chamfered museum frame leaning -7 deg cleanly against the wooden easel */
    const framePivot = new THREE.Group();
    framePivot.position.set(0, 1.46, 0.0);
    framePivot.rotation.x = -0.12;
    standGroup.add(framePivot);

    const frame = frameProto.clone(true);
    frame.scale.setScalar(0.84);
    frame.rotation.y = Math.PI;
    framePivot.add(frame);

    /* Full-color real website screenshot with right-edge Windows scrollbar cropped */
    const tex = texLoader.load(proj.image);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    tex.repeat.set(0.988, 1);

    const artMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.16 * 0.84, 1.215 * 0.84),
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.42,
        metalness: 0.02
      })
    );
    artMesh.position.set(0, 0, 0.026);
    artMesh.userData = { kind: 'plate', projectId: proj.id, plateIndex: idx };
    framePivot.add(artMesh);
    interactive.push(artMesh);

    /* Refined small gallery label placard mounted right beside each easel leg */
    const labelTex = makePlaqueTexture(
      [
        { text: `PLATE ${proj.index}  ·  ${proj.status.toUpperCase()}`, y: 34, font: '700 14px Manrope, system-ui, sans-serif', accent: true },
        { text: proj.name, y: 74, font: '700 26px Manrope, system-ui, sans-serif', color: '#161615' },
        { text: (PLATE_NOTES[proj.id] || '').slice(0, 44), y: 112, font: '500 14px Manrope, system-ui, sans-serif', color: '#58544C' }
      ],
      { width: 420, height: 140, bg: '#FAF8F3', fg: '#161615', accent: '#C84308', align: 'left' }
    );
    const placard = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.30, 0.03),
      new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.72, metalness: 0.0 })
    );
    placard.position.set(isLeft ? 0.62 : -0.62, 0.56, 0.14);
    placard.rotation.x = -0.22;
    placard.castShadow = true;
    standGroup.add(placard);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.54, 10), palette.charcoal);
    pole.position.set(isLeft ? 0.62 : -0.62, 0.27, 0.12);
    pole.castShadow = true;
    standGroup.add(pole);
  });

  /* Portal #1: Exhibition Hall -> Archive Room (z = -24.8) */
  addPortalWall(-24.8, 3.6, 3.85, 11.4, 5.4, [
    { text: '02  ·  THE ARCHIVE DESK', y: 48, font: '700 24px Manrope, system-ui, sans-serif', color: '#F7F4EE' }
  ]);

  /* -----------------------------------------------------------
   *  ACT 2 (z = -24.8 to -36.5): THE ARCHIVE ROOM
   *  Grounded 3D smoked-walnut table + 4 clickable rolled linen scrolls
   * ----------------------------------------------------------- */
  [-5.25, 5.25].forEach((wx) => {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.4, 11.7), wallMat);
    w.position.set(wx, 2.7, -30.65);
    w.receiveShadow = true;
    world.add(w);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.09, 11.7), plinthTrimMat);
    base.position.set(wx, 0.045, -30.65);
    world.add(base);
  });

  const archiveCeil = new THREE.Mesh(new THREE.PlaneGeometry(10.8, 11.7), rafterMat);
  archiveCeil.rotation.x = Math.PI / 2;
  archiveCeil.position.set(0, 5.32, -30.65);
  world.add(archiveCeil);

  /* Soft overhead light trough directly over the Archive Desk */
  const archiveStrip = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 1.3), warmCoveMat);
  archiveStrip.rotation.x = Math.PI / 2;
  archiveStrip.position.set(1.5, 5.28, -30.8);
  world.add(archiveStrip);

  /* Grounded smoked-walnut Sculta archive desk (y = 0, real shadows under all 4 legs!) */
  const archiveDeskGroup = new THREE.Group();
  archiveDeskGroup.position.set(1.62, 0, -30.8);
  archiveDeskGroup.rotation.y = Math.PI - 0.16;
  world.add(archiveDeskGroup);

  const deskShadow = makeShadowDisc(3.8, 2.1, 0.56);
  deskShadow.position.set(0, 0.006, 0);
  archiveDeskGroup.add(deskShadow);

  const archiveDesk = archiveDeskProto.clone(true);
  archiveDeskGroup.add(archiveDesk);

  archiveDesk.updateMatrixWorld(true);
  const deskBox = new THREE.Box3().setFromObject(archiveDesk);
  const blotterY = Number.isFinite(deskBox.max.y) ? Math.min(deskBox.max.y - 0.105, 0.872) : 0.872;

  /* 4 clickable rolled linen canvas scrolls seated cleanly inside the notched desk cradle */
  const archiveProjects = projects.filter((p) => p.group === 'additional').slice(0, 4);
  const slotX = [-0.84, -0.28, 0.28, 0.84];
  const rollObjects = [];

  archiveProjects.forEach((proj, idx) => {
    const rollPivot = new THREE.Group();
    rollPivot.position.set(slotX[idx], blotterY + 0.082, 0.0);
    archiveDeskGroup.add(rollPivot);

    const rollMesh = canvasRollProto.clone(true);
    rollPivot.add(rollMesh);

    const hit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.90, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.rotation.x = Math.PI / 2;
    hit.userData = { kind: 'archive', projectId: proj.id, archiveIndex: idx };
    rollPivot.add(hit);
    interactive.push(hit);

    rollObjects.push({
      proj,
      idx,
      pivot: rollPivot,
      baseY: blotterY + 0.082,
      lift: 0,
      tilt: 0
    });
  });

  /* Subtle framed museum archive caption mounted on right limewash wall behind desk */
  const archNoteTex = makePlaqueTexture(
    [
      { text: 'ARCHIVE INDEX  ·  PRODUCTION CLIENT BUILDS', y: 40, font: '700 15px Manrope, system-ui, sans-serif', accent: true },
      { text: 'Four rolled sites ready to inspect', y: 86, font: '600 28px Manrope, system-ui, sans-serif', color: '#161615' },
      { text: ARCHIVE_NOTES.linkway ? 'Linkway · Prathamesh · WeConnect · Faiz Dental' : '', y: 126, font: '500 15px Manrope, system-ui, sans-serif', color: '#58544C' }
    ],
    { width: 640, height: 164, bg: '#F7F4ED', fg: '#161615', accent: '#C84308', align: 'center', border: true }
  );
  const archWallSign = new THREE.Mesh(
    new THREE.BoxGeometry(2.25, 0.56, 0.05),
    new THREE.MeshStandardMaterial({ map: archNoteTex, roughness: 0.72, metalness: 0.0 })
  );
  archWallSign.position.set(5.04, 1.98, -32.2);
  archWallSign.rotation.y = -Math.PI / 2;
  world.add(archWallSign);

  /* Portal #2: Archive Room -> 6-Door Atelier Corridor (z = -36.5) */
  addPortalWall(-36.5, 3.6, 3.85, 11.4, 5.4, [
    { text: '03  ·  THE ATELIER CORRIDOR', y: 48, font: '700 24px Manrope, system-ui, sans-serif', color: '#F7F4EE' }
  ]);

  /* -----------------------------------------------------------
   *  ACT 3 (z = -36.5 to -53.8): SYMMETRICAL 3-LEFT + 3-RIGHT
   *  TALL EUROPEAN PANELED DOORS CORRIDOR
   * ----------------------------------------------------------- */
  const corridorHalfW = 3.45;
  [-corridorHalfW, corridorHalfW].forEach((wx) => {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.9, 17.3), wallLongMat);
    w.position.set(wx, 2.45, -45.15);
    w.receiveShadow = true;
    world.add(w);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 17.3), palette.doorTrim);
    base.position.set(wx, 0.055, -45.15);
    world.add(base);
  });

  const corrCeil = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 17.3), rafterMat);
  corrCeil.rotation.x = Math.PI / 2;
  corrCeil.position.set(0, 4.78, -45.15);
  world.add(corrCeil);

  /* Warm linear ceiling light wash matching scene-doors.jpg */
  for (let lz = -39.5; lz >= -51.5; lz -= 4.0) {
    const wash = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.9), warmCoveMat);
    wash.rotation.x = Math.PI / 2;
    wash.position.set(0, 4.75, lz);
    world.add(wash);
  }

  /* 6 tall ivory-painted Sculta paneled doors: 3 on LEFT wall, 3 opposite on RIGHT wall */
  const doorObjects = [];
  const doorZPositions = [-42.2, -46.0, -49.8];

  LINEAGE_DOORS.forEach((door, idx) => {
    const isLeft = idx < 3;
    const zPos = doorZPositions[idx % 3];
    const wallX = isLeft ? -(corridorHalfW - 0.20) : (corridorHalfW - 0.20);

    const bay = new THREE.Group();
    bay.position.set(wallX, 0, zPos);
    bay.rotation.y = isLeft ? Math.PI / 2 : -Math.PI / 2;
    world.add(bay);

    /* Warm backlit interior alcove behind each doorway */
    const alcove = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 2.55),
      new THREE.MeshStandardMaterial({
        color: 0xFFF3E2,
        emissive: 0xFFE2BE,
        emissiveIntensity: 0.45,
        roughness: 0.85
      })
    );
    alcove.position.set(0, 1.28, -0.14);
    bay.add(alcove);

    /* Refined ivory painted Sculta door casing frame */
    const dFrame = doorFrameProto.clone(true);
    dFrame.traverse((c) => {
      if (c.isMesh) {
        c.material = palette.doorTrim;
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    dFrame.scale.set(1.06, 1.18, 1.0);
    bay.add(dFrame);

    /* Warm glowing architectural transom light box above each door */
    const transomMat = new THREE.MeshStandardMaterial({
      color: 0xFFF4E4,
      emissive: 0xFFE4C0,
      emissiveIntensity: 0.42,
      roughness: 0.4
    });
    const transomBox = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.42, 0.08), transomMat);
    transomBox.position.set(0, 3.24, 0.08);
    bay.add(transomBox);

    /* Hinged Sculta paneled ivory door leaf */
    const hingePivot = new THREE.Group();
    hingePivot.position.set(-0.56, 0, 0.02);
    bay.add(hingePivot);

    const dLeaf = doorLeafProto.clone(true);
    dLeaf.position.set(0.56, 0, 0);
    dLeaf.scale.set(1.06, 1.18, 1.0);
    dLeaf.traverse((c) => {
      if (c.isMesh && c.material !== palette.ink && c.material !== palette.accent) {
        c.material = palette.doorIvory;
      }
    });
    hingePivot.add(dLeaf);

    /* Subtle museum brass/ink doorway number plaque */
    const pTex = makePlaqueTexture(
      [
        { text: `${door.num}  ·  ${door.shortLabel.toUpperCase()}`, y: 40, font: '700 22px Manrope, system-ui, sans-serif', color: '#F7F4EE' },
        { text: door.hat, y: 76, font: '500 15px Manrope, system-ui, sans-serif', accent: true }
      ],
      { width: 320, height: 108, bg: '#181817', fg: '#F7F4EE', accent: '#E85B1E', border: false }
    );
    const doorSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.28, 0.03),
      new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.45, metalness: 0.1 })
    );
    doorSign.position.set(0, 3.74, 0.10);
    bay.add(doorSign);

    /* Raycast hitbox covering door leaf & transom */
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 3.4, 0.35),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.set(0, 1.7, 0.08);
    hit.userData = { kind: 'door', doorIndex: idx };
    bay.add(hit);
    interactive.push(hit);

    doorObjects.push({
      door,
      idx,
      pivot: hingePivot,
      transomMat,
      curAngle: 0,
      targetAngle: 0
    });
  });

  /* Far sunlit portal at z = -53.8 (dissolves cleanly into approved Act 4 Master Room photo!) */
  addPortalWall(-53.8, 3.0, 3.45, 7.6, 4.9, null);
  const brightExit = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), skylightGlowMat);
  brightExit.position.set(0, 2.1, -55.4);
  world.add(brightExit);

  /* Animation updater called every frame by camera-director.mjs */
  let hoveredArchiveIdx = -1;
  let activeDoorIdx = 0;

  const setHoveredArchive = (idx) => {
    hoveredArchiveIdx = idx;
  };

  const setActiveDoor = (idx) => {
    activeDoorIdx = idx;
    doorObjects.forEach((d, i) => {
      d.targetAngle = i === idx ? 1.12 : 0;
    });
  };

  setActiveDoor(0);

  const updateWorld = (dt, u, reducedMotion = false) => {
    const safeDt = Math.min(0.05, Math.max(0.001, dt));
    const lerp = reducedMotion ? 1 : Math.min(1, safeDt * 6.0);

    /* Act 0 glass gallery double doors swing wide open early so painter never clips head or easel */
    const openT = Math.max(0, Math.min(1, (u - 0.004) / 0.062));
    const smoothOpen = openT * openT * (3 - 2 * openT);
    const doorAng = smoothOpen * 1.48;
    leftGatePivot.rotation.y = -doorAng;
    rightGatePivot.rotation.y = doorAng;

    /* Act 2 rolled linen scrolls lift gently on hover */
    rollObjects.forEach((r) => {
      const liftT = r.idx === hoveredArchiveIdx ? 0.11 : 0;
      const tiltT = r.idx === hoveredArchiveIdx ? 0.14 : 0;
      r.lift += (liftT - r.lift) * lerp;
      r.tilt += (tiltT - r.tilt) * lerp;
      r.pivot.position.y = r.baseY + r.lift;
      r.pivot.rotation.z = r.tilt;
    });

    /* Act 3 3-left + 3-right paneled doors swing smoothly & transoms glow warm */
    doorObjects.forEach((d, i) => {
      d.curAngle += (d.targetAngle - d.curAngle) * lerp;
      d.pivot.rotation.y = -d.curAngle;
      const targetGlow = i === activeDoorIdx ? 1.15 : 0.36;
      d.transomMat.emissiveIntensity += (targetGlow - d.transomMat.emissiveIntensity) * lerp;
    });
  };

  return {
    world,
    interactive,
    rollObjects,
    doorObjects,
    setHoveredArchive,
    setActiveDoor,
    updateWorld
  };
}
