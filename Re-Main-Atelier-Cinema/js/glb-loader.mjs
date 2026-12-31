import * as THREE from '../vendor/three.module.min.js';

const COMPONENT_TYPES = {
  5120: Int8Array,
  5121: Uint8Array,
  5122: Int16Array,
  5123: Uint16Array,
  5125: Uint32Array,
  5126: Float32Array
};

const TYPE_COUNTS = {
  SCALAR: 1,
  VEC2: 2,
  VEC3: 3,
  VEC4: 4,
  MAT4: 16
};

function readAccessor(gltf, binBuffer, binByteOffset, accessorIndex) {
  const acc = gltf.accessors[accessorIndex];
  if (!acc) return null;
  const bv = gltf.bufferViews[acc.bufferView];
  if (!bv) return null;

  const Typed = COMPONENT_TYPES[acc.componentType];
  const itemSize = TYPE_COUNTS[acc.type];
  const byteOffset = binByteOffset + (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const stride = bv.byteStride || 0;
  const elemBytes = Typed.BYTES_PER_ELEMENT;
  const expectedStride = itemSize * elemBytes;

  if (!stride || stride === expectedStride) {
    const view = new Typed(binBuffer, byteOffset, acc.count * itemSize);
    return { array: view.slice(), itemSize, normalized: !!acc.normalized };
  }

  /* De-interleave strided bufferView safely */
  const out = new Typed(acc.count * itemSize);
  const dataView = new DataView(binBuffer, byteOffset, acc.count * stride);
  for (let i = 0; i < acc.count; i += 1) {
    const base = i * stride;
    for (let c = 0; c < itemSize; c += 1) {
      const off = base + c * elemBytes;
      if (acc.componentType === 5126) out[i * itemSize + c] = dataView.getFloat32(off, true);
      else if (acc.componentType === 5125) out[i * itemSize + c] = dataView.getUint32(off, true);
      else if (acc.componentType === 5123) out[i * itemSize + c] = dataView.getUint16(off, true);
      else if (acc.componentType === 5122) out[i * itemSize + c] = dataView.getInt16(off, true);
      else if (acc.componentType === 5121) out[i * itemSize + c] = dataView.getUint8(off);
      else out[i * itemSize + c] = dataView.getInt8(off);
    }
  }
  return { array: out, itemSize, normalized: !!acc.normalized };
}

/**
 * Resolves a glTF material name (authored in Sculta-Pipe) or baseColorFactor
 * luminance to our shared cel-shaded monochrome + burnt-orange palette.
 */
function resolvePaletteMaterial(gltfMat, palette) {
  if (!gltfMat) return palette.stone;
  const name = (gltfMat.name || '').toLowerCase();
  if (name.includes('accent')) return palette.accent;
  if (name.includes('paper')) return palette.paper;
  if (name.includes('canvas')) return palette.canvas;
  if (name.includes('stone')) return palette.stone;
  if (name.includes('graphite')) return palette.graphite;
  if (name.includes('wood')) return palette.wood;
  if (name.includes('charcoal')) return palette.charcoal;
  if (name.includes('ink')) return palette.ink;

  const pbr = gltfMat.pbrMetallicRoughness;
  if (pbr && Array.isArray(pbr.baseColorFactor)) {
    const [r, g, b] = pbr.baseColorFactor;
    if (r > 0.65 && g < 0.45 && b < 0.25) return palette.accent;
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (lum > 0.90) return palette.paper;
    if (lum > 0.72) return palette.stone;
    if (lum > 0.30) return palette.wood;
    if (lum > 0.14) return palette.charcoal;
    return palette.ink;
  }
  return palette.stone;
}

/**
 * Lightweight zero-dependency offline glTF 2.0 binary (.glb) loader.
 * Maps Sculta-exported watertight solids directly into Three.js studio PBR
 * materials with clean smooth edges by default (no wireframe line segments).
 */
export async function loadScultaGLB(url, palette, options = {}) {
  const { edgeThreshold = 26, showEdges = false, preservePivot = false, castShadow = true, receiveShadow = true } = options;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch GLB ${url}: ${res.status}`);
  const buffer = await res.arrayBuffer();

  const header = new DataView(buffer, 0, 12);
  const magic = header.getUint32(0, true);
  if (magic !== 0x46546C67) {
    throw new Error(`Invalid glTF binary magic in ${url}`);
  }

  const totalLen = header.getUint32(8, true);
  let offset = 12;
  let gltf = null;
  let binOffset = 0;

  const decoder = new TextDecoder('utf-8');
  while (offset + 8 <= totalLen) {
    const chunkLen = new DataView(buffer, offset, 4).getUint32(0, true);
    const chunkType = new DataView(buffer, offset + 4, 4).getUint32(0, true);
    const dataStart = offset + 8;
    if (chunkType === 0x4E4F534A) {
      gltf = JSON.parse(decoder.decode(new Uint8Array(buffer, dataStart, chunkLen)));
    } else if (chunkType === 0x004E4942) {
      binOffset = dataStart;
    }
    offset = dataStart + chunkLen;
  }

  if (!gltf) throw new Error(`Missing JSON chunk in ${url}`);

  const buildMeshGroup = (meshDef) => {
    const meshGroup = new THREE.Group();
    meshGroup.name = meshDef.name || '';
    for (const prim of meshDef.primitives || []) {
      const posData = prim.attributes?.POSITION !== undefined
        ? readAccessor(gltf, buffer, binOffset, prim.attributes.POSITION)
        : null;
      if (!posData) continue;

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(posData.array, posData.itemSize));

      if (prim.attributes.NORMAL !== undefined) {
        const normData = readAccessor(gltf, buffer, binOffset, prim.attributes.NORMAL);
        if (normData) {
          geo.setAttribute('normal', new THREE.BufferAttribute(normData.array, normData.itemSize));
        }
      }
      if (prim.attributes.TEXCOORD_0 !== undefined) {
        const uvData = readAccessor(gltf, buffer, binOffset, prim.attributes.TEXCOORD_0);
        if (uvData) {
          geo.setAttribute('uv', new THREE.BufferAttribute(uvData.array, uvData.itemSize));
        }
      }
      if (prim.indices !== undefined) {
        const idxData = readAccessor(gltf, buffer, binOffset, prim.indices);
        if (idxData) {
          geo.setIndex(new THREE.BufferAttribute(idxData.array, 1));
        }
      }
      if (!geo.attributes.normal) {
        geo.computeVertexNormals();
      }

      const gltfMat = prim.material !== undefined ? gltf.materials?.[prim.material] : null;
      const mat = resolvePaletteMaterial(gltfMat, palette);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;

      if (showEdges && palette.edge) {
        const edgesGeo = new THREE.EdgesGeometry(geo, edgeThreshold);
        const lines = new THREE.LineSegments(edgesGeo, palette.edge);
        lines.userData.isEdgeOutline = true;
        mesh.add(lines);
      }

      meshGroup.add(mesh);
    }
    return meshGroup;
  };

  const buildNode = (nodeIndex) => {
    const nodeDef = gltf.nodes[nodeIndex];
    const obj = new THREE.Group();
    obj.name = nodeDef.name || `node_${nodeIndex}`;

    if (Array.isArray(nodeDef.matrix) && nodeDef.matrix.length === 16) {
      const m = new THREE.Matrix4().fromArray(nodeDef.matrix);
      m.decompose(obj.position, obj.quaternion, obj.scale);
    } else {
      if (nodeDef.translation) obj.position.fromArray(nodeDef.translation);
      if (nodeDef.rotation) obj.quaternion.fromArray(nodeDef.rotation);
      if (nodeDef.scale) obj.scale.fromArray(nodeDef.scale);
    }

    if (nodeDef.mesh !== undefined && gltf.meshes?.[nodeDef.mesh]) {
      obj.add(buildMeshGroup(gltf.meshes[nodeDef.mesh]));
    }
    if (Array.isArray(nodeDef.children)) {
      for (const childIdx of nodeDef.children) {
        obj.add(buildNode(childIdx));
      }
    }
    return obj;
  };

  const root = new THREE.Group();
  const sceneIdx = gltf.scene ?? 0;
  const sceneDef = gltf.scenes?.[sceneIdx];
  if (sceneDef && Array.isArray(sceneDef.nodes)) {
    for (const nIdx of sceneDef.nodes) {
      root.add(buildNode(nIdx));
    }
  } else if (Array.isArray(gltf.nodes)) {
    root.add(buildNode(0));
  }

  /* Ensure floor grounding at y=0 unless caller manages custom pivot/centering */
  if (!preservePivot) {
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    if (Number.isFinite(box.min.y) && Math.abs(box.min.y) > 0.001) {
      root.position.y -= box.min.y;
    }
  }

  return root;
}
