import * as THREE from '../vendor/three.module.min.js';

/**
 * Creates a soft radial-gradient floor contact shadow CanvasTexture
 * so the porcelain figurine and wooden easel sit physically on the
 * photographed limestone floor with natural gallery ambient occlusion.
 */
function createContactShadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.04, size / 2, size / 2, size * 0.48);
    grad.addColorStop(0.0, 'rgba(17, 16, 14, 0.56)');
    grad.addColorStop(0.32, 'rgba(17, 16, 14, 0.30)');
    grad.addColorStop(0.68, 'rgba(17, 16, 14, 0.08)');
    grad.addColorStop(1.0, 'rgba(17, 16, 14, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * No-op retained so existing structural calls stay minimal while removing
 * harsh inverted-hull cartoon black outlines for a sculpted museum-porcelain look.
 */
function makeOutlineAdder() {
  return function addOutline() {
    return null;
  };
}

/**
 * Helper to create a clean gear extrusion for The Cousin Tinkerer.
 */
function buildGearGeometry(teeth = 8, innerR = 0.045, outerR = 0.11, toothR = 0.14, depth = 0.036) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i += 1) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.30;
    const a3 = a0 + step * 0.62;
    const a4 = a0 + step * 0.70;
    if (i === 0) shape.moveTo(Math.cos(a0) * outerR, Math.sin(a0) * outerR);
    else shape.lineTo(Math.cos(a0) * outerR, Math.sin(a0) * outerR);
    shape.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    shape.lineTo(Math.cos(a2) * toothR, Math.sin(a2) * toothR);
    shape.lineTo(Math.cos(a3) * toothR, Math.sin(a3) * toothR);
    shape.lineTo(Math.cos(a4) * outerR, Math.sin(a4) * outerR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 16
  });
  geo.center();
  return geo;
}

/**
 * Builds the articulated matte-porcelain painter figurine and satin-walnut 3D easel.
 * Units are roughly meters (character stands ~2.1 units tall from y=0 to top of head).
 */
export function createPainterRig() {
  const shadowTex = createContactShadowTexture();

  const mats = {
    clayLight: new THREE.MeshStandardMaterial({ color: 0xF7F4EE, roughness: 0.72, metalness: 0.02 }),
    skin: new THREE.MeshStandardMaterial({ color: 0xF2E9DE, roughness: 0.70, metalness: 0.02 }),
    stone: new THREE.MeshStandardMaterial({ color: 0xD7D2C7, roughness: 0.68, metalness: 0.08 }),
    graphite: new THREE.MeshStandardMaterial({ color: 0x52504A, roughness: 0.48, metalness: 0.18 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x4E3727, roughness: 0.50, metalness: 0.05 }),
    charcoal: new THREE.MeshStandardMaterial({ color: 0x282725, roughness: 0.55, metalness: 0.06 }),
    ink: new THREE.MeshStandardMaterial({ color: 0x171716, roughness: 0.42, metalness: 0.12 }),
    eyeGloss: new THREE.MeshStandardMaterial({ color: 0x10100F, roughness: 0.12, metalness: 0.12 }),
    catchlight: new THREE.MeshBasicMaterial({ color: 0xFFFFFF }),
    accent: new THREE.MeshStandardMaterial({ color: 0xD85218, roughness: 0.34, metalness: 0.08, emissive: 0x3D1200, emissiveIntensity: 0.18 }),
    canvasFace: new THREE.MeshStandardMaterial({ color: 0xFAF8F3, roughness: 0.88, metalness: 0.0, emissive: 0xFFFDF8, emissiveIntensity: 0.03 }),
    shadow: new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.62,
      depthWrite: false
    })
  };

  const addOutline = makeOutlineAdder();
  const addEaselOutline = makeOutlineAdder();

  /* Root assembly holds character + optional studio easel */
  const root = new THREE.Group();
  const stageGroup = new THREE.Group();
  root.add(stageGroup);

  /* Soft radial contact shadow beneath painter */
  const shadowGeo = new THREE.PlaneGeometry(1.48, 1.18);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowDisc = new THREE.Mesh(shadowGeo, mats.shadow);
  shadowDisc.position.set(0, 0.008, 0.02);
  stageGroup.add(shadowDisc);

  /* Character body root (for hopping, spinning, and walking bob) */
  const charRoot = new THREE.Group();
  stageGroup.add(charRoot);

  const pelvis = new THREE.Group();
  pelvis.position.y = 0.62;
  charRoot.add(pelvis);

  /* Articulated Legs + Chunky Cartoon Loafers */
  const buildLeg = (side) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.18, 0.0, 0);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.34, 8, 16), mats.charcoal);
    thigh.position.y = -0.24;
    addOutline(thigh, 1.07);
    legPivot.add(thigh);

    const shoe = new THREE.Group();
    shoe.position.set(0, -0.51, 0.08);
    const shoeBody = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 12), mats.ink);
    shoeBody.scale.set(0.95, 0.68, 1.48);
    addOutline(shoeBody, 1.07);
    shoe.add(shoeBody);

    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.125, 0.035, 16), mats.stone);
    sole.scale.set(1.0, 1.0, 1.48);
    sole.position.set(0, -0.075, 0.0);
    shoe.add(sole);

    legPivot.add(shoe);
    return legPivot;
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);
  pelvis.add(leftLeg, rightLeg);

  /* Flared Artist Studio Smock (LatheGeometry silhouette) */
  const torso = new THREE.Group();
  torso.position.y = 0.04;
  pelvis.add(torso);

  const smockPoints = [
    new THREE.Vector2(0.01, -0.08),
    new THREE.Vector2(0.42, -0.08),
    new THREE.Vector2(0.40, 0.06),
    new THREE.Vector2(0.35, 0.32),
    new THREE.Vector2(0.31, 0.56),
    new THREE.Vector2(0.24, 0.72),
    new THREE.Vector2(0.14, 0.76),
    new THREE.Vector2(0.01, 0.76)
  ];
  const smockMesh = new THREE.Mesh(new THREE.LatheGeometry(smockPoints, 28), mats.clayLight);
  smockMesh.scale.set(1.04, 1.0, 0.88);
  addOutline(smockMesh, 1.042);
  torso.add(smockMesh);

  /* Neat inner shirt placket + ink collar + smock buttons + pocket */
  const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.032, 10, 24), mats.ink);
  collarRing.rotation.x = Math.PI / 2;
  collarRing.position.set(0, 0.735, 0.02);
  torso.add(collarRing);

  const lapelGeo = new THREE.BoxGeometry(0.085, 0.24, 0.026);
  [-1, 1].forEach((side) => {
    const lapel = new THREE.Mesh(lapelGeo, mats.stone);
    lapel.position.set(side * 0.11, 0.62, 0.235);
    lapel.rotation.z = side * -0.42;
    lapel.rotation.x = -0.25;
    addOutline(lapel, 1.12);
    torso.add(lapel);
  });

  /* Subtle dark smock buttons */
  [0.44, 0.28, 0.12].forEach((by, i) => {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.02, 12), mats.ink);
    btn.rotation.x = Math.PI / 2;
    btn.position.set(0, by, 0.29 + i * 0.028);
    torso.add(btn);
  });

  /* Cute front smock pocket + tiny ink pen nib tucked in */
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.14, 0.035), mats.stone);
  pocket.position.set(-0.18, 0.16, 0.305);
  pocket.rotation.y = -0.28;
  addOutline(pocket, 1.09);
  torso.add(pocket);

  const tie = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), mats.ink);
  tie.scale.set(1.1, 0.75, 0.6);
  tie.position.set(0, 0.65, 0.22);
  torso.add(tie);

  /* Head Group (big expressive 3.3-head cartoon charm) */
  const head = new THREE.Group();
  head.position.set(0, 0.80, 0.02);
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.12, 0.15, 16), mats.skin);
  neck.position.y = 0.01;
  head.add(neck);

  const headCenter = new THREE.Group();
  headCenter.position.y = 0.43;
  head.add(headCenter);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.41, 32, 24), mats.skin);
  cranium.scale.set(1.0, 1.04, 0.96);
  addOutline(cranium, 1.04);
  headCenter.add(cranium);

  /* Cute ears */
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 12), mats.skin);
    ear.scale.set(0.62, 1.0, 0.78);
    ear.position.set(side * 0.40, -0.02, -0.01);
    addOutline(ear, 1.09);
    headCenter.add(ear);
  });

  /* Subtle neat sculpted hair tufts under hats */
  const hairBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.415, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56),
    mats.charcoal
  );
  hairBack.position.set(0, 0.06, -0.04);
  hairBack.rotation.x = -0.35;
  addOutline(hairBack, 1.028);
  headCenter.add(hairBack);

  /* Button cartoon nose */
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.078, 16, 14), mats.skin);
  nose.scale.set(0.95, 0.85, 1.15);
  nose.position.set(0, -0.02, 0.405);
  addOutline(nose, 1.08);
  headCenter.add(nose);

  /* Eyes + White Specular Catchlights + Animated Blink Eyelids */
  const eyePupils = [];
  const eyelids = [];
  [-1, 1].forEach((side) => {
    const eyeSocket = new THREE.Group();
    eyeSocket.position.set(side * 0.145, 0.07, 0.355);
    headCenter.add(eyeSocket);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), mats.eyeGloss);
    pupil.scale.set(0.85, 1.15, 0.65);
    eyeSocket.add(pupil);
    eyePupils.push(pupil);

    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), mats.catchlight);
    shine.position.set(0.016, 0.02, 0.028);
    pupil.add(shine);

    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.095, 0.05), mats.skin);
    lid.position.set(0, 0.05, 0.015);
    lid.scale.y = 0.001;
    eyeSocket.add(lid);
    eyelids.push(lid);

    /* Expressive eyebrow */
    const brow = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.014, 8, 16, Math.PI * 0.8), mats.ink);
    brow.position.set(side * 0.148, 0.185, 0.345);
    brow.rotation.z = side === -1 ? 0.35 : 0.25;
    brow.rotation.x = 0.22;
    headCenter.add(brow);

    /* Round thin-rimmed atelier spectacles */
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.014, 10, 28), mats.ink);
    rim.position.set(side * 0.145, 0.068, 0.388);
    headCenter.add(rim);
  });

  /* Spectacle bridge */
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.018, 0.018), mats.ink);
  bridge.position.set(0, 0.075, 0.398);
  headCenter.add(bridge);

  /* Friendly curved cartoon smile */
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.014, 8, 22, Math.PI * 0.72), mats.ink);
  smile.position.set(0, -0.105, 0.365);
  smile.rotation.z = Math.PI + Math.PI * 0.14;
  smile.rotation.x = 0.2;
  headCenter.add(smile);

  /* Subtle neat artist mustache curls */
  [-1, 1].forEach((side) => {
    const stache = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.065, 6, 10), mats.charcoal);
    stache.position.set(side * 0.055, -0.105, 0.392);
    stache.rotation.z = side * -1.22;
    stache.rotation.x = 0.15;
    headCenter.add(stache);
  });

  /* Hat Socket on top of head */
  const hatSocket = new THREE.Group();
  hatSocket.position.set(0, 0.34, 0.0);
  headCenter.add(hatSocket);

  /* Articulated Arms + Hands + Prop Sockets */
  const buildArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.34, 0.56, 0.0);
    torso.add(shoulder);

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.092, 0.24, 8, 14), mats.clayLight);
    upper.position.y = -0.14;
    addOutline(upper, 1.08);
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.28, 0);
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.084, 0.22, 8, 14), mats.clayLight);
    forearm.position.y = -0.13;
    addOutline(forearm, 1.085);
    elbow.add(forearm);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.086, 0.04, 14), mats.stone);
    cuff.position.y = -0.24;
    elbow.add(cuff);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.092, 16, 14), mats.skin);
    hand.position.y = -0.31;
    hand.scale.set(0.95, 1.05, 0.92);
    addOutline(hand, 1.09);
    elbow.add(hand);

    const propSocket = new THREE.Group();
    propSocket.position.set(0, -0.32, 0.06);
    elbow.add(propSocket);

    return { shoulder, elbow, hand, propSocket };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  /* -----------------------------------------------------------
   *  SIX LINEAGE PERSONAS (Hats + Left/Right Props)
   *  Inspired by Merwan Bakery's lineage mural stories
   * ----------------------------------------------------------- */
  const animatedProps = {
    gears: [],
    orbitNodes: null,
    sparkOrb: null
  };

  function clearGroup(g) {
    while (g.children.length) g.remove(g.children[0]);
  }

  function buildHatAndProps(personaId) {
    clearGroup(hatSocket);
    clearGroup(leftArm.propSocket);
    clearGroup(rightArm.propSocket);
    animatedProps.gears = [];
    animatedProps.orbitNodes = null;
    animatedProps.sparkOrb = null;

    if (personaId === 'painter') {
      /* Classic French Beret + Stem */
      const beret = new THREE.Group();
      beret.position.set(-0.04, 0.04, -0.02);
      beret.rotation.z = 0.22;
      beret.rotation.x = -0.14;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 18), mats.ink);
      cap.scale.set(1.12, 0.34, 1.08);
      addOutline(cap, 1.045);
      beret.add(cap);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.37, 0.08, 24), mats.charcoal);
      band.position.y = -0.07;
      beret.add(band);
      const stem = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.09, 6, 8), mats.ink);
      stem.position.set(0.01, 0.16, 0);
      stem.rotation.z = -0.25;
      beret.add(stem);
      hatSocket.add(beret);

      /* Right hand: Paintbrush with iconic burnt-orange tip */
      const brush = new THREE.Group();
      brush.position.set(0, 0.02, 0.06);
      brush.rotation.x = 0.9;
      brush.rotation.z = -0.25;
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, 0.56, 12), mats.wood);
      handle.position.y = 0.16;
      addOutline(handle, 1.18);
      brush.add(handle);
      const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.08, 12), mats.stone);
      ferrule.position.y = 0.45;
      brush.add(ferrule);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.14, 12), mats.accent);
      tip.position.y = 0.55;
      brush.add(tip);
      rightArm.propSocket.add(brush);

      /* Left hand: Artist kidney palette with orange dollop (counter-tilted to show dabs cleanly) */
      const palette = new THREE.Group();
      palette.position.set(-0.08, -0.02, 0.14);
      palette.rotation.set(0.55, 0.25, 0.18);
      const board = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.026, 24), mats.clayLight);
      board.scale.set(1.18, 1, 0.86);
      addOutline(board, 1.07);
      palette.add(board);
      const dabs = [
        [0.14, 0.018, -0.05, mats.accent],
        [0.08, 0.018, 0.09, mats.ink],
        [-0.04, 0.018, 0.11, mats.graphite],
        [-0.14, 0.018, 0.03, mats.stone]
      ];
      dabs.forEach(([dx, dy, dz, m]) => {
        const dab = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), m);
        dab.scale.set(1, 0.55, 1);
        dab.position.set(dx, dy, dz);
        palette.add(dab);
      });
      leftArm.propSocket.add(palette);
    } else if (personaId === 'draftsman') {
      /* Curved Architectural Draftsman Visor Cap */
      const visorGroup = new THREE.Group();
      visorGroup.position.set(0, -0.04, 0.02);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.032, 10, 28), mats.ink);
      band.rotation.x = Math.PI / 2 - 0.12;
      visorGroup.add(band);
      const billGeo = new THREE.CylinderGeometry(0.45, 0.49, 0.026, 24, 1, false, -Math.PI * 0.42, Math.PI * 0.84);
      const bill = new THREE.Mesh(billGeo, mats.graphite);
      bill.rotation.x = 0.24;
      bill.position.set(0, -0.03, 0.12);
      addOutline(bill, 1.07);
      visorGroup.add(bill);
      const crest = new THREE.Mesh(new THREE.SphereGeometry(0.38, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.45), mats.clayLight);
      crest.position.set(0, 0.01, -0.02);
      crest.scale.set(1.0, 0.56, 0.98);
      addOutline(crest, 1.045);
      visorGroup.add(crest);
      hatSocket.add(visorGroup);

      /* Right hand: Hinged 3D Drafting Compass */
      const compass = new THREE.Group();
      compass.position.set(0.02, 0.14, 0.06);
      compass.rotation.z = -0.15;
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.09, 12), mats.ink);
      knob.position.y = 0.24;
      compass.add(knob);
      [-1, 1].forEach((s) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.024, 0.42, 10), mats.stone);
        leg.position.set(s * 0.08, 0.04, 0);
        leg.rotation.z = s * 0.28;
        addOutline(leg, 1.22);
        compass.add(leg);
      });
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 18, Math.PI), mats.accent);
      arc.position.y = 0.06;
      arc.rotation.z = Math.PI;
      compass.add(arc);
      rightArm.propSocket.add(compass);

      /* Left hand: Precision T-Square Ruler */
      const tSquare = new THREE.Group();
      tSquare.position.set(-0.08, 0.14, 0.08);
      tSquare.rotation.z = 0.48;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.72, 0.024), mats.clayLight);
      addOutline(blade, 1.08);
      tSquare.add(blade);
      const cross = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.09, 0.036), mats.ink);
      cross.position.y = 0.34;
      addOutline(cross, 1.08);
      tSquare.add(cross);
      leftArm.propSocket.add(tSquare);
    } else if (personaId === 'tinkerer') {
      /* Watchmaker Headband + Flip-Down Loupe over Right Spectacle */
      const loupeGroup = new THREE.Group();
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.415, 0.024, 10, 28), mats.ink);
      strap.rotation.x = Math.PI / 2 - 0.1;
      strap.position.set(0, -0.06, 0.01);
      loupeGroup.add(strap);

      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.22, 0.04), mats.stone);
      bracket.position.set(0.145, -0.14, 0.41);
      loupeGroup.add(bracket);

      const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.11, 0.16, 20), mats.ink);
      cone.rotation.x = Math.PI / 2;
      cone.position.set(0.145, -0.27, 0.45);
      addOutline(cone, 1.08);
      loupeGroup.add(cone);

      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 18), mats.accent);
      glass.rotation.x = Math.PI / 2;
      glass.position.set(0.145, -0.27, 0.525);
      loupeGroup.add(glass);
      hatSocket.add(loupeGroup);

      /* Right hand: Precision Tweezers / Tool */
      const tool = new THREE.Group();
      tool.position.set(0, 0.08, 0.08);
      tool.rotation.x = 0.7;
      tool.rotation.z = -0.35;
      [-1, 1].forEach((s) => {
        const prong = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.38, 0.018), mats.stone);
        prong.position.set(s * 0.022, 0.14, 0);
        prong.rotation.z = s * -0.09;
        addOutline(prong, 1.25);
        tool.add(prong);
      });
      rightArm.propSocket.add(tool);

      /* Left hand: 3 Interlocking Continuously Spinning 3D Gears (facing camera cleanly) */
      const gearCluster = new THREE.Group();
      gearCluster.position.set(-0.08, -0.02, 0.20);
      gearCluster.rotation.set(1.38, 0.08, 0.12);
      const g1 = new THREE.Mesh(buildGearGeometry(9, 0.04, 0.115, 0.148, 0.038), mats.ink);
      const g2 = new THREE.Mesh(buildGearGeometry(7, 0.03, 0.082, 0.11, 0.034), mats.stone);
      g2.position.set(0.165, 0.125, 0.018);
      const g3 = new THREE.Mesh(buildGearGeometry(6, 0.025, 0.068, 0.092, 0.034), mats.accent);
      g3.position.set(-0.13, 0.145, 0.022);
      addOutline(g1, 1.07);
      addOutline(g2, 1.08);
      addOutline(g3, 1.09);
      gearCluster.add(g1, g2, g3);
      leftArm.propSocket.add(gearCluster);
      animatedProps.gears = [
        { mesh: g1, speed: 0.9 },
        { mesh: g2, speed: -1.16 },
        { mesh: g3, speed: -1.35 }
      ];
    } else if (personaId === 'alchemist') {
      /* Playful Inventor's Cap with Coiled Antenna & Glowing Orange Spark Orb */
      const capGroup = new THREE.Group();
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.405, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56), mats.charcoal);
      dome.position.y = -0.02;
      addOutline(dome, 1.045);
      capGroup.add(dome);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.405, 0.038, 10, 26), mats.ink);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = -0.04;
      capGroup.add(rim);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, 0.34, 10), mats.stone);
      stem.position.set(0.06, 0.48, 0);
      stem.rotation.z = -0.18;
      capGroup.add(stem);
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 18), mats.ink);
      coil.rotation.x = Math.PI / 2;
      coil.position.set(0.05, 0.43, 0);
      capGroup.add(coil);
      const sparkOrb = new THREE.Mesh(new THREE.SphereGeometry(0.078, 18, 14), mats.accent);
      sparkOrb.position.set(0.095, 0.67, 0);
      addOutline(sparkOrb, 1.12);
      capGroup.add(sparkOrb);
      animatedProps.sparkOrb = sparkOrb;
      hatSocket.add(capGroup);

      /* Right hand: Conductor Baton */
      const baton = new THREE.Group();
      baton.position.set(0, 0.04, 0.08);
      baton.rotation.x = 0.85;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.48, 10), mats.clayLight);
      rod.position.y = 0.16;
      addOutline(rod, 1.25);
      baton.add(rod);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), mats.accent);
      tip.position.y = 0.41;
      baton.add(tip);
      rightArm.propSocket.add(baton);

      /* Left hand: Orbiting 3D Node-Graph Cluster */
      const cluster = new THREE.Group();
      cluster.position.set(-0.04, 0.28, 0.12);
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), mats.ink);
      addOutline(core, 1.09);
      cluster.add(core);
      for (let i = 0; i < 3; i += 1) {
        const ang = (i * Math.PI * 2) / 3;
        const sat = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), i === 0 ? mats.accent : mats.stone);
        sat.position.set(Math.cos(ang) * 0.20, Math.sin(ang * 2) * 0.06, Math.sin(ang) * 0.20);
        addOutline(sat, 1.1);
        cluster.add(sat);
        const link = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.20, 6), mats.ink);
        link.position.copy(sat.position).multiplyScalar(0.5);
        link.lookAt(sat.position);
        link.rotateX(Math.PI / 2);
        cluster.add(link);
      }
      leftArm.propSocket.add(cluster);
      animatedProps.orbitNodes = cluster;
    } else if (personaId === 'maitre') {
      /* Classic Merwan Bakery Puffed Chef's Toque */
      const toque = new THREE.Group();
      toque.position.set(0, -0.01, -0.01);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.385, 0.24, 28), mats.clayLight);
      band.position.y = 0.06;
      addOutline(band, 1.045);
      toque.add(band);
      const rimLine = new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.018, 8, 28), mats.ink);
      rimLine.rotation.x = Math.PI / 2;
      rimLine.position.y = -0.05;
      toque.add(rimLine);
      /* Fluted puffy cloud crown */
      const puffs = [
        [0, 0.34, 0, 0.28],
        [0.20, 0.27, 0.06, 0.20],
        [-0.20, 0.27, 0.06, 0.20],
        [0.14, 0.26, -0.16, 0.19],
        [-0.14, 0.26, -0.16, 0.19],
        [0, 0.28, 0.18, 0.19]
      ];
      puffs.forEach(([px, py, pz, pr]) => {
        const p = new THREE.Mesh(new THREE.SphereGeometry(pr, 18, 14), mats.clayLight);
        p.position.set(px, py, pz);
        addOutline(p, 1.055);
        toque.add(p);
      });
      hatSocket.add(toque);

      /* Left hand: Classic Domed Service Cloche Tray (counter-tilted level horizontally!) */
      const trayGroup = new THREE.Group();
      trayGroup.position.set(-0.06, -0.02, 0.22);
      trayGroup.rotation.set(1.42, 0.0, 0.16);
      const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.036, 28), mats.stone);
      addOutline(tray, 1.06);
      trayGroup.add(tray);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
        mats.clayLight
      );
      dome.position.y = 0.014;
      addOutline(dome, 1.06);
      trayGroup.add(dome);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), mats.accent);
      finial.position.y = 0.27;
      addOutline(finial, 1.1);
      trayGroup.add(finial);
      leftArm.propSocket.add(trayGroup);

      /* Right hand: Crisp Minimal Menu Card */
      const menuCard = new THREE.Group();
      menuCard.position.set(0.02, 0.10, 0.09);
      menuCard.rotation.x = -0.3;
      menuCard.rotation.y = -0.25;
      const card = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.30, 0.024), mats.clayLight);
      addOutline(card, 1.07);
      menuCard.add(card);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.028), mats.ink);
      stripe.position.set(0, 0.07, 0);
      menuCard.add(stripe);
      const stripe2 = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.016, 0.028), mats.accent);
      stripe2.position.set(-0.02, 0.02, 0);
      menuCard.add(stripe2);
      rightArm.propSocket.add(menuCard);
    } else if (personaId === 'pressman') {
      /* Classic Printmaker's Flat Press Cap */
      const flatCap = new THREE.Group();
      flatCap.position.set(0, 0.01, 0.02);
      flatCap.rotation.x = 0.06;
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.41, 28, 16), mats.charcoal);
      crown.scale.set(1.06, 0.36, 1.15);
      addOutline(crown, 1.045);
      flatCap.add(crown);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.036, 24), mats.ink);
      brim.scale.set(1.0, 1.0, 0.72);
      brim.position.set(0, -0.055, 0.24);
      brim.rotation.x = 0.18;
      addOutline(brim, 1.06);
      flatCap.add(brim);
      const button = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), mats.ink);
      button.position.set(0, 0.15, 0);
      flatCap.add(button);
      hatSocket.add(flatCap);

      /* Right hand: Magnifying Glass */
      const mag = new THREE.Group();
      mag.position.set(0.02, 0.14, 0.10);
      mag.rotation.z = -0.3;
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.24, 12), mats.wood);
      handle.position.y = -0.08;
      addOutline(handle, 1.15);
      mag.add(handle);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.02, 10, 24), mats.ink);
      rim.position.y = 0.12;
      mag.add(rim);
      const lens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.105, 0.105, 0.016, 20),
        new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.42 })
      );
      lens.rotation.x = Math.PI / 2;
      lens.position.y = 0.12;
      mag.add(lens);
      rightArm.propSocket.add(mag);

      /* Left hand: Rolled Proof Sheet */
      const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.44, 18), mats.clayLight);
      scroll.rotation.z = Math.PI * 0.38;
      scroll.rotation.y = 0.25;
      scroll.position.set(-0.04, 0.10, 0.10);
      addOutline(scroll, 1.08);
      const tieBand = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.012, 8, 18), mats.accent);
      tieBand.rotation.x = Math.PI / 2;
      scroll.add(tieBand);
      leftArm.propSocket.add(scroll);
    }
  }

  const applyShadows = (obj) => {
    obj.traverse((child) => {
      if (child.isMesh && child !== shadowDisc && child !== easelShadow) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  };

  buildHatAndProps('painter');

  /* -----------------------------------------------------------
   *  3D STUDIO EASEL & BLANK CANVAS (Hero + Contact scenes)
   * ----------------------------------------------------------- */
  const easelGroup = new THREE.Group();
  easelGroup.position.set(1.22, 0, -0.08);
  easelGroup.rotation.y = -0.34;
  stageGroup.add(easelGroup);

  const easelShadow = new THREE.Mesh(shadowGeo, mats.shadow);
  easelShadow.position.set(0, 0.008, -0.06);
  easelShadow.scale.set(1.18, 1, 0.92);
  easelGroup.add(easelShadow);

  /* Two angled front legs + rear support leg */
  [-1, 1].forEach((s) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.075, 2.28, 0.065), mats.wood);
    leg.position.set(s * 0.42, 1.08, 0.08);
    leg.rotation.z = s * 0.13;
    leg.rotation.x = -0.08;
    addEaselOutline(leg, 1.06);
    easelGroup.add(leg);
  });

  const rearLeg = new THREE.Mesh(new THREE.BoxGeometry(0.075, 2.08, 0.065), mats.wood);
  rearLeg.position.set(0, 0.96, -0.46);
  rearLeg.rotation.x = 0.36;
  addEaselOutline(rearLeg, 1.06);
  easelGroup.add(rearLeg);

  /* Crossbar + tray shelf */
  const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.075, 0.065), mats.wood);
  crossBar.position.set(0, 0.56, 0.11);
  addEaselOutline(crossBar, 1.05);
  easelGroup.add(crossBar);

  const trayShelf = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.065, 0.22), mats.wood);
  trayShelf.position.set(0, 0.92, 0.19);
  addEaselOutline(trayShelf, 1.05);
  easelGroup.add(trayShelf);

  /* Tiny orange paint pot sitting on easel shelf */
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.055, 0.11, 14), mats.stone);
  pot.position.set(0.36, 1.0, 0.21);
  addEaselOutline(pot, 1.08);
  easelGroup.add(pot);
  const paintTop = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 12), mats.accent);
  paintTop.position.set(0.36, 1.055, 0.21);
  easelGroup.add(paintTop);

  /* Crisp Blank Framed Canvas resting on tray */
  const canvasFrameGroup = new THREE.Group();
  canvasFrameGroup.position.set(0, 1.56, 0.13);
  canvasFrameGroup.rotation.x = -0.08;
  easelGroup.add(canvasFrameGroup);

  const frameBox = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.24, 0.085), mats.ink);
  addEaselOutline(frameBox, 1.028);
  canvasFrameGroup.add(frameBox);

  const canvasSurface = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.08, 0.092), mats.canvasFace);
  canvasFrameGroup.add(canvasSurface);

  /* Top wooden mast clamp */
  const topClamp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.12), mats.wood);
  topClamp.position.set(0, 2.22, 0.06);
  addEaselOutline(topClamp, 1.07);
  easelGroup.add(topClamp);

  /* Enable real shadow casting/receiving on all solid character & easel meshes */
  applyShadows(root);

  /* -----------------------------------------------------------
   *  ANIMATION STATE & PUBLIC API
   * ----------------------------------------------------------- */
  let currentPersona = 'painter';
  let elapsed = 0;
  let blinkTimer = 2.6;
  let blinkProgress = 0;
  let hopTimer = 0;
  let spinOffset = 0;
  let waveTimer = 0;
  let easelMix = 1;
  let easelTarget = 1;
  let darkMix = 0;
  let dragSpin = 0;

  const setDarkMode = (amount) => {
    darkMix = Math.max(0, Math.min(1, amount));
    mats.shadow.opacity = 0.62 * (1 - darkMix * 0.72);
    mats.canvasFace.emissiveIntensity = 0.03 + darkMix * 0.18;
  };

  const setPersona = (id, withBounce = true) => {
    if (!id || id === currentPersona) return;
    currentPersona = id;
    buildHatAndProps(id);
    applyShadows(root);
    if (withBounce) {
      hopTimer = 0.52;
    }
  };

  const triggerWave = () => {
    waveTimer = 0.95;
    hopTimer = Math.max(hopTimer, 0.34);
  };

  const update = (dt, state) => {
    const safeDt = Math.min(0.05, Math.max(0.001, dt));
    elapsed += safeDt;

    const {
      scene = 'hero',
      walkSpeed = 0,
      pointerX = 0,
      pointerY = 0,
      userSpin = 0,
      reducedMotion = false,
      darkFactor = 0,
      galleryDir = 1,
      showEasel = null,
      targetYaw = null
    } = state;

    setDarkMode(darkFactor);

    /* Explicit showEasel override for unified 3D gallery, else Hero & Contact scenes */
    easelTarget = showEasel !== null ? (showEasel ? 1 : 0) : (scene === 'hero' || scene === 'contact' ? 1 : 0);
    easelMix += (easelTarget - easelMix) * (reducedMotion ? 1 : Math.min(1, safeDt * 7));
    easelGroup.visible = easelMix > 0.02;
    easelGroup.scale.setScalar(Math.max(0.001, easelMix));

    /* Shift painter slightly left when standing next to easel so the pair centers cleanly */
    const pairShift = -0.48 * easelMix;
    charRoot.position.x += (pairShift - charRoot.position.x) * (reducedMotion ? 1 : Math.min(1, safeDt * 8));
    shadowDisc.position.x = charRoot.position.x;

    /* Hop / spin-swap squash & stretch spring */
    let hopY = 0;
    let squashX = 1;
    let squashY = 1;
    if (hopTimer > 0 && !reducedMotion) {
      hopTimer = Math.max(0, hopTimer - safeDt);
      const t = 1 - hopTimer / 0.52;
      hopY = Math.sin(Math.min(1, t) * Math.PI) * 0.28;
      spinOffset = Math.sin(Math.min(1, t) * Math.PI * 0.5) * Math.PI * 2;
      const stretch = Math.sin(Math.min(1, t) * Math.PI * 2) * 0.08;
      squashY = 1 + stretch;
      squashX = 1 - stretch * 0.5;
    } else {
      spinOffset *= Math.pow(0.05, safeDt);
    }

    if (waveTimer > 0) waveTimer = Math.max(0, waveTimer - safeDt);

    /* Smooth idle breathing & walk cycle */
    const breath = reducedMotion ? 0 : Math.sin(elapsed * 2.1) * 0.022;
    const walkAmt = reducedMotion ? 0 : Math.min(1, walkSpeed * 1.4);
    const walkCycle = elapsed * 10.5;

    pelvis.position.y = 0.62 + breath + hopY + Math.abs(Math.sin(walkCycle)) * 0.05 * walkAmt;
    charRoot.scale.set(squashX, squashY, squashX);

    /* Legs */
    leftLeg.rotation.x = Math.sin(walkCycle) * 0.55 * walkAmt;
    rightLeg.rotation.x = -Math.sin(walkCycle) * 0.55 * walkAmt;

    /* Base character facing per scene or explicit targetYaw */
    dragSpin += (userSpin - dragSpin) * Math.min(1, safeDt * 10);
    let baseYaw = 0.22;
    if (targetYaw !== null) baseYaw = targetYaw + dragSpin;
    else if (scene === 'hero') baseYaw = 0.26;
    else if (scene === 'gallery') baseYaw = 0.42 * galleryDir;
    else if (scene === 'services') baseYaw = dragSpin;
    else if (scene === 'studio') baseYaw = -0.14;
    else if (scene === 'contact') baseYaw = 0.34;

    charRoot.rotation.y = baseYaw + (reducedMotion ? 0 : spinOffset);

    /* Scene-specific arm poses */
    const idleSway = reducedMotion ? 0 : Math.sin(elapsed * 1.6) * 0.05;
    let lShoulderX = 0.1 + idleSway;
    let lShoulderZ = -0.22;
    let lElbowX = -0.55;
    let rShoulderX = -0.25;
    let rShoulderZ = 0.24;
    let rElbowX = -0.65;

    if (scene === 'hero') {
      rShoulderX = -0.78 + idleSway * 1.6;
      rShoulderZ = 0.36;
      rElbowX = -0.65;
      lShoulderX = -0.35;
      lElbowX = -0.82;
    } else if (scene === 'gallery') {
      rShoulderX = -1.18 + Math.sin(elapsed * 3.0) * 0.09;
      rShoulderZ = 0.52;
      rElbowX = -0.42;
      lShoulderX = -0.25;
      lElbowX = -0.72;
    } else if (scene === 'services') {
      lShoulderX = -0.58 + idleSway;
      lShoulderZ = -0.28;
      lElbowX = -0.88;
      rShoulderX = -0.62 - idleSway;
      rShoulderZ = 0.28;
      rElbowX = -0.82;
    } else if (scene === 'studio') {
      rShoulderX = -0.22;
      rElbowX = -0.55;
      lShoulderX = -0.22;
      lElbowX = -0.55;
    } else if (scene === 'contact') {
      rShoulderX = -0.82;
      rShoulderZ = 0.42;
      rElbowX = -0.46;
      lShoulderX = -0.25;
      lElbowX = -0.78;
    }

    if (waveTimer > 0 && !reducedMotion) {
      rShoulderX = -2.25;
      rShoulderZ = 0.45 + Math.sin(elapsed * 18) * 0.34;
      rElbowX = -0.45;
    }

    const armLerp = reducedMotion ? 1 : Math.min(1, safeDt * 7.5);
    leftArm.shoulder.rotation.x += (lShoulderX - Math.sin(walkCycle) * 0.32 * walkAmt - leftArm.shoulder.rotation.x) * armLerp;
    leftArm.shoulder.rotation.z += (lShoulderZ - leftArm.shoulder.rotation.z) * armLerp;
    leftArm.elbow.rotation.x += (lElbowX - leftArm.elbow.rotation.x) * armLerp;

    rightArm.shoulder.rotation.x += (rShoulderX + Math.sin(walkCycle) * 0.32 * walkAmt - rightArm.shoulder.rotation.x) * armLerp;
    rightArm.shoulder.rotation.z += (rShoulderZ - rightArm.shoulder.rotation.z) * armLerp;
    rightArm.elbow.rotation.x += (rElbowX - rightArm.elbow.rotation.x) * armLerp;

    /* Subtle head cursor tracking */
    const targetHeadY = Math.max(-0.34, Math.min(0.34, pointerX * 0.26));
    const targetHeadX = Math.max(-0.18, Math.min(0.18, pointerY * 0.16));
    head.rotation.y += (targetHeadY - head.rotation.y) * Math.min(1, safeDt * 5);
    head.rotation.x += (targetHeadX - head.rotation.x) * Math.min(1, safeDt * 5);

    /* Subtle eye tracking inside sockets */
    eyePupils.forEach((p) => {
      p.position.x = pointerX * 0.014;
      p.position.y = -pointerY * 0.012;
    });

    /* Natural periodic blinking */
    blinkTimer -= safeDt;
    if (blinkTimer <= 0) {
      blinkProgress += safeDt * 9.5;
      const lidScale = blinkProgress < 1 ? blinkProgress : Math.max(0.001, 2 - blinkProgress);
      eyelids.forEach((l) => {
        l.scale.y = Math.max(0.001, Math.min(1, lidScale));
      });
      if (blinkProgress >= 2) {
        blinkProgress = 0;
        blinkTimer = 2.8 + Math.random() * 2.8;
      }
    }

    /* Animated persona props (gears, orbiting nodes, spark orb) */
    if (!reducedMotion) {
      animatedProps.gears.forEach((g) => {
        g.mesh.rotation.z += safeDt * g.speed;
      });
      if (animatedProps.orbitNodes) {
        animatedProps.orbitNodes.rotation.y += safeDt * 1.15;
        animatedProps.orbitNodes.position.y = 0.28 + Math.sin(elapsed * 2.8) * 0.025;
      }
      if (animatedProps.sparkOrb) {
        const pulse = 1 + Math.sin(elapsed * 4.5) * 0.12;
        animatedProps.sparkOrb.scale.setScalar(pulse);
      }
    }
  };

  return {
    root,
    setPersona,
    triggerWave,
    update,
    getPersona: () => currentPersona
  };
}
