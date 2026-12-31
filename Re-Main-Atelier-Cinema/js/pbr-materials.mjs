import * as THREE from '../vendor/three.module.min.js';

/**
 * Deterministic seeded PRNG so procedural architectural textures remain
 * crisp, organic, and consistent across reloads with zero external downloads.
 */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function finalizeTexture(canvas, { colorSpace = THREE.NoColorSpace, repeatX = 1, repeatY = 1, maxAniso = 4 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = colorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, maxAniso));
  tex.needsUpdate = true;
  return tex;
}

/**
 * Bakes a sunlit European art gallery PMREM environment once offscreen so
 * PBR glass, satin walnut, brushed brass, matte porcelain, and honed stone
 * reflect realistic warm skylight panels and soft ivory walls.
 */
export function createGalleryEnvironment(renderer) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xE8E2D8);

  const skyGeo = new THREE.PlaneGeometry(18, 18);
  const skyPanel = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ color: 0xFFFFFF }));
  skyPanel.position.set(0, 7.5, 0);
  skyPanel.rotation.x = Math.PI / 2;
  envScene.add(skyPanel);

  const stripGeo = new THREE.PlaneGeometry(2.8, 16);
  const stripMat = new THREE.MeshBasicMaterial({ color: 0xFFFBF2 });
  [-4.5, 4.5].forEach((sx) => {
    const s = new THREE.Mesh(stripGeo, stripMat);
    s.position.set(sx, 7.2, 0);
    s.rotation.x = Math.PI / 2;
    envScene.add(s);
  });

  const warmWallMat = new THREE.MeshBasicMaterial({ color: 0xDDD6C8 });
  const sideGeo = new THREE.PlaneGeometry(18, 12);
  [-8.5, 8.5].forEach((wx) => {
    const w = new THREE.Mesh(sideGeo, warmWallMat);
    w.position.set(wx, 2, 0);
    w.rotation.y = wx < 0 ? Math.PI / 2 : -Math.PI / 2;
    envScene.add(w);
  });

  const frontWall = new THREE.Mesh(sideGeo, new THREE.MeshBasicMaterial({ color: 0xF1ECE2 }));
  frontWall.position.set(0, 2, -8.5);
  envScene.add(frontWall);

  const backWall = new THREE.Mesh(sideGeo, new THREE.MeshBasicMaterial({ color: 0xD7CFC0 }));
  backWall.position.set(0, 2, 8.5);
  backWall.rotation.y = Math.PI;
  envScene.add(backWall);

  const floorBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshBasicMaterial({ color: 0xC4B69F })
  );
  floorBounce.position.set(0, -3.5, 0);
  floorBounce.rotation.x = -Math.PI / 2;
  envScene.add(floorBounce);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromScene(envScene, 0.045);

  skyGeo.dispose();
  stripGeo.dispose();
  sideGeo.dispose();
  pmrem.dispose();

  return envRT.texture;
}

/**
 * 1024x1024 honed European travertine ashlar stone tile maps (color, roughness, bump).
 */
export function createTravertineTextures(maxAniso = 4) {
  const size = 1024;
  const col = document.createElement('canvas');
  const rgh = document.createElement('canvas');
  const bmp = document.createElement('canvas');
  col.width = rgh.width = bmp.width = size;
  col.height = rgh.height = bmp.height = size;

  const c = col.getContext('2d');
  const r = rgh.getContext('2d');
  const b = bmp.getContext('2d');
  const rand = mulberry32(4201);

  /* Grout base */
  c.fillStyle = '#C7BFB1';
  c.fillRect(0, 0, size, size);
  r.fillStyle = '#E6E6E6';
  r.fillRect(0, 0, size, size);
  b.fillStyle = '#555555';
  b.fillRect(0, 0, size, size);

  const rows = 4;
  const cols = 4;
  const th = size / rows;
  const tw = size / cols;
  const grout = 4;

  for (let row = 0; row < rows; row += 1) {
    const offset = row % 2 === 1 ? tw * 0.5 : 0;
    for (let colIdx = -1; colIdx <= cols; colIdx += 1) {
      const tx = colIdx * tw + offset;
      const ty = row * th;
      const tone = 224 + Math.floor((rand() - 0.5) * 16);
      const rTone = tone + 5;
      const gTone = tone;
      const bTone = tone - 9;

      c.fillStyle = `rgb(${rTone},${gTone},${bTone})`;
      c.fillRect(tx + grout / 2, ty + grout / 2, tw - grout, th - grout);

      const roughBase = 116 + Math.floor((rand() - 0.5) * 32);
      r.fillStyle = `rgb(${roughBase},${roughBase},${roughBase})`;
      r.fillRect(tx + grout / 2, ty + grout / 2, tw - grout, th - grout);

      b.fillStyle = '#D8D8D8';
      b.fillRect(tx + grout / 2, ty + grout / 2, tw - grout, th - grout);

      /* Delicate horizontal mineral veins per stone block */
      for (let v = 0; v < 22; v += 1) {
        const vy = ty + grout + rand() * (th - grout * 2);
        const alpha = 0.04 + rand() * 0.09;
        const dark = rand() > 0.35;
        c.fillStyle = dark ? `rgba(148,136,118,${alpha})` : `rgba(248,244,236,${alpha * 0.85})`;
        c.fillRect(tx + grout / 2, vy, tw - grout, 1 + rand() * 5);

        r.fillStyle = `rgba(${dark ? 156 : 108},${dark ? 156 : 108},${dark ? 156 : 108},${alpha * 1.4})`;
        r.fillRect(tx + grout / 2, vy, tw - grout, 1 + rand() * 4);
      }

      /* Subtle fine stone pitting speckling */
      for (let s = 0; s < 36; s += 1) {
        const sx = tx + grout + rand() * (tw - grout * 2);
        const sy = ty + grout + rand() * (th - grout * 2);
        const sw = 1 + rand() * 4;
        c.fillStyle = `rgba(130,118,100,${0.06 + rand() * 0.08})`;
        c.fillRect(sx, sy, sw, 1.4);
        b.fillStyle = 'rgba(120,120,120,0.45)';
        b.fillRect(sx, sy, sw, 1.4);
      }
    }
  }

  return {
    map: finalizeTexture(col, { colorSpace: THREE.SRGBColorSpace, maxAniso }),
    roughnessMap: finalizeTexture(rgh, { maxAniso }),
    bumpMap: finalizeTexture(bmp, { maxAniso })
  };
}

/**
 * 1024x1024 pale architectural European oak plank floor maps (color, roughness, bump).
 */
export function createOakFloorTextures(maxAniso = 4) {
  const size = 1024;
  const col = document.createElement('canvas');
  const rgh = document.createElement('canvas');
  const bmp = document.createElement('canvas');
  col.width = rgh.width = bmp.width = size;
  col.height = rgh.height = bmp.height = size;

  const c = col.getContext('2d');
  const r = rgh.getContext('2d');
  const b = bmp.getContext('2d');
  const rand = mulberry32(9907);

  c.fillStyle = '#B8A082';
  c.fillRect(0, 0, size, size);
  r.fillStyle = '#C8C8C8';
  r.fillRect(0, 0, size, size);
  b.fillStyle = '#707070';
  b.fillRect(0, 0, size, size);

  const planks = 8;
  const pw = size / planks;

  for (let i = 0; i < planks; i += 1) {
    const px = i * pw;
    const baseR = 198 + Math.floor((rand() - 0.5) * 20);
    const baseG = 178 + Math.floor((rand() - 0.5) * 18);
    const baseB = 150 + Math.floor((rand() - 0.5) * 16);

    c.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
    c.fillRect(px + 2, 0, pw - 4, size);

    const rb = 148 + Math.floor((rand() - 0.5) * 24);
    r.fillStyle = `rgb(${rb},${rb},${rb})`;
    r.fillRect(px + 2, 0, pw - 4, size);

    b.fillStyle = '#D4D4D4';
    b.fillRect(px + 2, 0, pw - 4, size);

    /* Fine vertical wood grain fibers */
    for (let g = 0; g < 64; g += 1) {
      const gx = px + 3 + rand() * (pw - 6);
      const gw = 1 + rand() * 3.5;
      const dark = rand() > 0.3;
      const alpha = 0.04 + rand() * 0.11;
      c.fillStyle = dark ? `rgba(116,92,66,${alpha})` : `rgba(226,210,186,${alpha * 0.9})`;
      c.fillRect(gx, 0, gw, size);
      b.fillStyle = dark ? 'rgba(150,150,150,0.35)' : 'rgba(235,235,235,0.25)';
      b.fillRect(gx, 0, gw, size);
    }

    /* Subtle plank end butt joint */
    const jointY = Math.floor((0.18 + rand() * 0.64) * size);
    c.fillStyle = 'rgba(92,74,56,0.42)';
    c.fillRect(px + 2, jointY, pw - 4, 2.5);
    b.fillStyle = '#606060';
    b.fillRect(px + 2, jointY, pw - 4, 2.5);
  }

  return {
    map: finalizeTexture(col, { colorSpace: THREE.SRGBColorSpace, maxAniso }),
    roughnessMap: finalizeTexture(rgh, { maxAniso }),
    bumpMap: finalizeTexture(bmp, { maxAniso })
  };
}

/**
 * 512x512 hand-troweled museum limewash plaster maps.
 */
export function createLimewashTextures(maxAniso = 4) {
  const size = 512;
  const col = document.createElement('canvas');
  const bmp = document.createElement('canvas');
  col.width = bmp.width = size;
  col.height = bmp.height = size;

  const c = col.getContext('2d');
  const b = bmp.getContext('2d');
  const rand = mulberry32(1703);

  c.fillStyle = '#EFECE5';
  c.fillRect(0, 0, size, size);
  b.fillStyle = '#C8C8C8';
  b.fillRect(0, 0, size, size);

  /* Broad soft limewash cloud blooms */
  for (let i = 0; i < 90; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 36 + rand() * 110;
    const grad = c.createRadialGradient(x, y, rad * 0.1, x, y, rad);
    const warm = rand() > 0.5;
    grad.addColorStop(0, warm ? 'rgba(222,216,204,0.16)' : 'rgba(250,248,244,0.18)');
    grad.addColorStop(1, 'rgba(239,236,229,0)');
    c.fillStyle = grad;
    c.fillRect(x - rad, y - rad, rad * 2, rad * 2);

    const bGrad = b.createRadialGradient(x, y, rad * 0.1, x, y, rad);
    bGrad.addColorStop(0, warm ? 'rgba(170,170,170,0.2)' : 'rgba(225,225,225,0.2)');
    bGrad.addColorStop(1, 'rgba(200,200,200,0)');
    b.fillStyle = bGrad;
    b.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  return {
    map: finalizeTexture(col, { colorSpace: THREE.SRGBColorSpace, maxAniso }),
    bumpMap: finalizeTexture(bmp, { maxAniso })
  };
}

/**
 * 512x512 rich dark smoked-walnut woodgrain for easel stands and archive desk.
 */
export function createWalnutTextures(maxAniso = 4) {
  const size = 512;
  const col = document.createElement('canvas');
  const rgh = document.createElement('canvas');
  col.width = rgh.width = size;
  col.height = rgh.height = size;

  const c = col.getContext('2d');
  const r = rgh.getContext('2d');
  const rand = mulberry32(7331);

  c.fillStyle = '#4B3424';
  c.fillRect(0, 0, size, size);
  r.fillStyle = '#7E7E7E';
  r.fillRect(0, 0, size, size);

  for (let i = 0; i < 120; i += 1) {
    const y = rand() * size;
    const h = 1 + rand() * 5.5;
    const dark = rand() > 0.28;
    const alpha = 0.08 + rand() * 0.22;
    c.fillStyle = dark ? `rgba(38,24,14,${alpha})` : `rgba(104,76,52,${alpha * 0.8})`;
    c.fillRect(0, y, size, h);
    r.fillStyle = dark ? 'rgba(108,108,108,0.28)' : 'rgba(148,148,148,0.22)';
    r.fillRect(0, y, size, h);
  }

  return {
    map: finalizeTexture(col, { colorSpace: THREE.SRGBColorSpace, maxAniso }),
    roughnessMap: finalizeTexture(rgh, { maxAniso })
  };
}

/**
 * Soft radial contact AO disc texture grounding furniture legs and figurine feet.
 */
export function createSoftContactShadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.05, size / 2, size / 2, size * 0.48);
    g.addColorStop(0.0, 'rgba(20, 18, 15, 0.46)');
    g.addColorStop(0.38, 'rgba(20, 18, 15, 0.22)');
    g.addColorStop(0.75, 'rgba(20, 18, 15, 0.06)');
    g.addColorStop(1.0, 'rgba(20, 18, 15, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates the full cohesive architectural PBR material palette shared across
 * Sculta .glb props, walls, floors, doors, and glass portico entrance.
 */
export function createArchitecturalPalette(renderer) {
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 4);
  const trav = createTravertineTextures(maxAniso);
  const oak = createOakFloorTextures(maxAniso);
  const lime = createLimewashTextures(maxAniso);
  const walnut = createWalnutTextures(maxAniso);

  const cloneTrav = (rx, ry) => {
    const m = trav.map.clone(); m.repeat.set(rx, ry); m.needsUpdate = true;
    const rg = trav.roughnessMap.clone(); rg.repeat.set(rx, ry); rg.needsUpdate = true;
    const bm = trav.bumpMap.clone(); bm.repeat.set(rx, ry); bm.needsUpdate = true;
    return { map: m, roughnessMap: rg, bumpMap: bm };
  };

  const cloneOak = (rx, ry) => {
    const m = oak.map.clone(); m.repeat.set(rx, ry); m.needsUpdate = true;
    const rg = oak.roughnessMap.clone(); rg.repeat.set(rx, ry); rg.needsUpdate = true;
    const bm = oak.bumpMap.clone(); bm.repeat.set(rx, ry); bm.needsUpdate = true;
    return { map: m, roughnessMap: rg, bumpMap: bm };
  };

  const cloneLime = (rx, ry) => {
    const m = lime.map.clone(); m.repeat.set(rx, ry); m.needsUpdate = true;
    const bm = lime.bumpMap.clone(); bm.repeat.set(rx, ry); bm.needsUpdate = true;
    return { map: m, bumpMap: bm };
  };

  return {
    travertineMaps: trav,
    oakMaps: oak,
    limeMaps: lime,
    cloneTrav,
    cloneOak,
    cloneLime,
    shadowTex: createSoftContactShadowTexture(),

    /* Sculta prop palette keys */
    paper: new THREE.MeshStandardMaterial({ color: 0xF5F1E8, roughness: 0.86, metalness: 0.0 }),
    canvas: new THREE.MeshStandardMaterial({ color: 0xFAF8F3, roughness: 0.90, metalness: 0.0 }),
    stone: new THREE.MeshStandardMaterial({ color: 0xDCD5C9, roughness: 0.72, metalness: 0.04 }),
    graphite: new THREE.MeshStandardMaterial({ color: 0x4E4B45, roughness: 0.48, metalness: 0.24 }),
    wood: new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      map: walnut.map,
      roughnessMap: walnut.roughnessMap,
      roughness: 0.62,
      metalness: 0.04
    }),
    charcoal: new THREE.MeshStandardMaterial({ color: 0x262523, roughness: 0.56, metalness: 0.14 }),
    ink: new THREE.MeshStandardMaterial({ color: 0x171716, roughness: 0.38, metalness: 0.22 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x2E2924, roughness: 0.34, metalness: 0.62 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xB89764, roughness: 0.28, metalness: 0.78 }),
    accent: new THREE.MeshStandardMaterial({
      color: 0xD85218,
      roughness: 0.36,
      metalness: 0.08,
      emissive: 0x3D1200,
      emissiveIntensity: 0.14
    }),
    doorIvory: new THREE.MeshStandardMaterial({
      color: 0xEAE4D9,
      roughness: 0.52,
      metalness: 0.02
    }),
    doorTrim: new THREE.MeshStandardMaterial({
      color: 0xF4F0E8,
      roughness: 0.58,
      metalness: 0.02
    }),
    glassDoor: new THREE.MeshPhysicalMaterial({
      color: 0xF6F8F9,
      roughness: 0.08,
      metalness: 0.05,
      transmission: 0.62,
      transparent: true,
      opacity: 0.42,
      ior: 1.5,
      depthWrite: false
    })
  };
}
