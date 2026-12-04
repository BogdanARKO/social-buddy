import fs from 'node:fs';
import path from 'node:path';

/**
 * Deterministic high-detail glTF 2.0 (.glb) generator for Social Buddy:
 *  - Node 0 ("OrbOuterShell"): smooth geodesic optical glass sphere (subdivisions=4 -> 2,562 verts)
 *  - Node 1 ("OrbInnerCore"): high-detail sculpted techno-glyph core (2,562 verts, finite-diff normals, relief + glyph mask UVs)
 *  - Node 2 ("OrbInnerRing"): segmented bevelled mechanical chrono-ring with 12 armor plates, 36 Vernier teeth & 4 cardinal pins
 *  - Node 3 ("OrbOuterGimbal"): orthogonal counter-rotating machined gimbal collar with 8 lugs
 */

function createBaseIcosphere(subdivisions) {
  const t = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ];

  const vertices = rawVerts.map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return [x / len, y / len, z / len];
  });

  let faces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];

  const midpointCache = new Map();
  const getMidpoint = (i1, i2) => {
    const key = i1 < i2 ? `${i1}_${i2}` : `${i2}_${i1}`;
    if (midpointCache.has(key)) return midpointCache.get(key);
    const v1 = vertices[i1];
    const v2 = vertices[i2];
    const mx = (v1[0] + v2[0]) * 0.5;
    const my = (v1[1] + v2[1]) * 0.5;
    const mz = (v1[2] + v2[2]) * 0.5;
    const len = Math.hypot(mx, my, mz);
    const idx = vertices.length;
    vertices.push([mx / len, my / len, mz / len]);
    midpointCache.set(key, idx);
    return idx;
  };

  for (let s = 0; s < subdivisions; s++) {
    const nextFaces = [];
    for (const [a, b, c] of faces) {
      const ab = getMidpoint(a, b);
      const bc = getMidpoint(b, c);
      const ca = getMidpoint(c, a);
      nextFaces.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
    }
    faces = nextFaces;
  }

  return { vertices, faces };
}

function finalizeIndexedGeometry(positions, normals, uvs, indices) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    const px = positions[i];
    const py = positions[i + 1];
    const pz = positions[i + 2];
    if (px < minX) minX = px;
    if (py < minY) minY = py;
    if (pz < minZ) minZ = pz;
    if (px > maxX) maxX = px;
    if (py > maxY) maxY = py;
    if (pz > maxZ) maxZ = pz;
  }
  return {
    positions,
    normals,
    uvs,
    indices,
    min: [minX, minY, minZ],
    max: [maxX, maxY, maxZ],
  };
}

function computeVertexNormals(positions, indices) {
  const normals = new Float32Array(positions.length);
  for (let i = 0; i < indices.length; i += 3) {
    const ia = indices[i] * 3;
    const ib = indices[i + 1] * 3;
    const ic = indices[i + 2] * 3;

    const ax = positions[ia], ay = positions[ia + 1], az = positions[ia + 2];
    const bx = positions[ib], by = positions[ib + 1], bz = positions[ib + 2];
    const cx = positions[ic], cy = positions[ic + 1], cz = positions[ic + 2];

    const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
    const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;

    const nx = e1y * e2z - e1z * e2y;
    const ny = e1z * e2x - e1x * e2z;
    const nz = e1x * e2y - e1y * e2x;

    normals[ia] += nx; normals[ia + 1] += ny; normals[ia + 2] += nz;
    normals[ib] += nx; normals[ib + 1] += ny; normals[ib + 2] += nz;
    normals[ic] += nx; normals[ic + 1] += ny; normals[ic + 2] += nz;
  }

  for (let i = 0; i < normals.length; i += 3) {
    const len = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
    normals[i] /= len;
    normals[i + 1] /= len;
    normals[i + 2] /= len;
  }
  return normals;
}

function createSmoothShell(radius, subdivisions) {
  const { vertices, faces } = createBaseIcosphere(subdivisions);
  const positions = new Float32Array(vertices.length * 3);
  const normals = new Float32Array(vertices.length * 3);
  const uvs = new Float32Array(vertices.length * 2);

  for (let i = 0; i < vertices.length; i++) {
    const [nx, ny, nz] = vertices[i];
    positions[i * 3] = nx * radius;
    positions[i * 3 + 1] = ny * radius;
    positions[i * 3 + 2] = nz * radius;
    normals[i * 3] = nx;
    normals[i * 3 + 1] = ny;
    normals[i * 3 + 2] = nz;
    uvs[i * 2] = 0.5 + Math.atan2(nz, nx) / (2 * Math.PI);
    uvs[i * 2 + 1] = 0.5 - Math.asin(Math.max(-1, Math.min(1, ny))) / Math.PI;
  }

  const indices = new Uint16Array(faces.length * 3);
  for (let i = 0; i < faces.length; i++) {
    indices[i * 3] = faces[i][0];
    indices[i * 3 + 1] = faces[i][1];
    indices[i * 3 + 2] = faces[i][2];
  }

  return finalizeIndexedGeometry(positions, normals, uvs, indices);
}

// Smoothstep helper for crisp plateau plates & recessed glyph channels
function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function evaluateCoreRelief(nx, ny, nz) {
  const theta = Math.atan2(nz, nx);
  const phi = Math.asin(Math.max(-1, Math.min(1, ny)));
  const absLat = Math.abs(phi);
  const cosLat = Math.cos(phi);

  // 1. Deep precision equatorial & dual-tropic astrolabe channels
  const eqChannel = -0.072 * Math.exp(-Math.pow(absLat / 0.072, 2));
  const tropicChannel = -0.048 * Math.exp(-Math.pow((absLat - 0.54) / 0.055, 2));
  const arcticCollar = 0.046 * Math.exp(-Math.pow((absLat - 1.06) / 0.082, 2));
  const polarMedallion = 0.038 * smoothstep(1.22, 1.36, absLat) - 0.045 * smoothstep(1.40, 1.49, absLat);

  // 2. 6 primary meridian conduits + 12 secondary glyph ribs
  const m6 = Math.abs(Math.cos(theta * 3));
  const meridianGroove = -0.052 * smoothstep(0.91, 0.99, m6) * Math.pow(cosLat, 1.5);

  // 3. Raised sculpted armor plates & recessed geometric rune cells
  const cellWave = Math.cos(theta * 8 + Math.sin(phi * 5) * 0.55) * Math.cos(phi * 7);
  const subGlyph = Math.sin(theta * 16 - phi * 9) * Math.cos(theta * 6 + phi * 11);
  const plateRaise = 0.038 * smoothstep(0.12, 0.42, cellWave);
  const runeRecess = -0.044 * smoothstep(0.38, 0.68, -cellWave) - 0.022 * smoothstep(0.45, 0.78, subGlyph) * cosLat;

  const disp = eqChannel + tropicChannel + arcticCollar + polarMedallion + meridianGroove + plateRaise + runeRecess;

  // Glyph energy mask (0 = raised cobalt-turquoise armor, 1 = recessed golden-amber/cyan luminous conduits)
  const grooveIntensity =
    smoothstep(-0.01, -0.055, eqChannel + tropicChannel + meridianGroove) * 0.85 +
    smoothstep(0.35, 0.72, -cellWave) * 0.65 +
    smoothstep(0.48, 0.82, subGlyph) * 0.45 * cosLat;

  return {
    disp,
    glyphMask: Math.max(0, Math.min(1, grooveIntensity)),
  };
}

function createSculptedCore(baseRadius, subdivisions) {
  const { vertices, faces } = createBaseIcosphere(subdivisions);
  const positions = new Float32Array(vertices.length * 3);
  const uvs = new Float32Array(vertices.length * 2);

  for (let i = 0; i < vertices.length; i++) {
    const [nx, ny, nz] = vertices[i];
    const { disp, glyphMask } = evaluateCoreRelief(nx, ny, nz);
    const r = baseRadius * (1 + disp);
    positions[i * 3] = nx * r;
    positions[i * 3 + 1] = ny * r;
    positions[i * 3 + 2] = nz * r;
    // Pack relief height & glyph conduit mask into TEXCOORD_0 for the shader
    uvs[i * 2] = Math.max(0, Math.min(1, 0.5 + disp * 4.2));
    uvs[i * 2 + 1] = glyphMask;
  }

  const indices = new Uint16Array(faces.length * 3);
  for (let i = 0; i < faces.length; i++) {
    indices[i * 3] = faces[i][0];
    indices[i * 3 + 1] = faces[i][1];
    indices[i * 3 + 2] = faces[i][2];
  }

  const normals = computeVertexNormals(positions, indices);
  return finalizeIndexedGeometry(positions, normals, uvs, indices);
}

function createSegmentedMechanicalRing({
  majorR,
  width,
  thickness,
  steps = 160,
  segments = 12,
  teeth = 36,
  lugs = 4,
}) {
  // 8-point bevelled mechanical collar cross-section
  const profile = [
    [-width * 0.50, -thickness * 0.34],
    [-width * 0.35, -thickness * 0.50],
    [ width * 0.35, -thickness * 0.50],
    [ width * 0.50, -thickness * 0.34],
    [ width * 0.50,  thickness * 0.34],
    [ width * 0.35,  thickness * 0.50],
    [-width * 0.35,  thickness * 0.50],
    [-width * 0.50,  thickness * 0.34],
  ];
  const pLen = profile.length;

  // Duplicate vertices per quad face corner for crisp machined bevel normals
  const posList = [];
  const uvList = [];
  const idxList = [];

  const ringPoint = (stepIdx, profIdx) => {
    const ang = (stepIdx / steps) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);

    const segWave = Math.cos(ang * segments);
    const isPlate = segWave > -0.42;
    const toothWave = Math.cos(ang * teeth);
    const lugWave = Math.cos(ang * lugs);

    const [radOff, zOff] = profile[profIdx];
    const isOuter = radOff > 0;
    const isInner = radOff < 0;

    const plateExtrude = isOuter ? (isPlate ? width * 0.22 : -width * 0.08) : 0;
    const toothExtrude = isOuter && isPlate && toothWave > 0.52 ? width * 0.14 : 0;
    const innerLug = isInner && lugWave > 0.86 ? -width * 0.28 : 0;

    const r = majorR + radOff + plateExtrude + toothExtrude + innerLug;
    const zScale = isPlate ? 1.16 : 0.72;
    const lugZ = lugWave > 0.86 ? 1.35 : 1.0;
    const z = zOff * zScale * lugZ;

    // Accent mask: 1 on Vernier teeth, recessed gaps & cardinal lugs, 0 on main plates
    const accentMask = !isPlate ? 0.92 : toothExtrude > 0 ? 0.85 : lugWave > 0.86 ? 1.0 : 0.15;
    return {
      x: r * ca,
      y: r * sa,
      z,
      u: stepIdx / steps,
      v: accentMask,
    };
  };

  let vCounter = 0;
  for (let i = 0; i < steps; i++) {
    const iNext = (i + 1) % steps;
    for (let j = 0; j < pLen; j++) {
      const jNext = (j + 1) % pLen;
      const p0 = ringPoint(i, j);
      const p1 = ringPoint(iNext, j);
      const p2 = ringPoint(iNext, jNext);
      const p3 = ringPoint(i, jNext);

      for (const p of [p0, p1, p2, p3]) {
        posList.push(p.x, p.y, p.z);
        uvList.push(p.u, p.v);
      }
      idxList.push(
        vCounter, vCounter + 1, vCounter + 2,
        vCounter, vCounter + 2, vCounter + 3,
      );
      vCounter += 4;
    }
  }

  const positions = new Float32Array(posList);
  const uvs = new Float32Array(uvList);
  const indices = vCounter > 65535 ? new Uint32Array(idxList) : new Uint16Array(idxList);
  const normals = computeVertexNormals(positions, indices);
  return finalizeIndexedGeometry(positions, normals, uvs, indices);
}

function pad4(buf) {
  const rem = buf.length % 4;
  if (rem === 0) return buf;
  return Buffer.concat([buf, Buffer.alloc(4 - rem, 0)]);
}

function buildGlb() {
  const shell = createSmoothShell(1.0, 4); // 2,562 verts
  const core = createSculptedCore(0.38, 4); // 2,562 verts sculpted relief sphere
  const innerRing = createSegmentedMechanicalRing({
    majorR: 0.515,
    width: 0.048,
    thickness: 0.032,
    steps: 144,
    segments: 12,
    teeth: 36,
    lugs: 4,
  });
  const outerGimbal = createSegmentedMechanicalRing({
    majorR: 0.452,
    width: 0.030,
    thickness: 0.022,
    steps: 112,
    segments: 8,
    teeth: 24,
    lugs: 4,
  });

  const chunks = [];
  const bufferViews = [];
  const accessors = [];
  let byteOffset = 0;

  const pushBuffer = (typedArr, target) => {
    const raw = Buffer.from(typedArr.buffer, typedArr.byteOffset, typedArr.byteLength);
    const padded = pad4(raw);
    const viewIndex = bufferViews.length;
    bufferViews.push({
      buffer: 0,
      byteOffset,
      byteLength: raw.length,
      ...(target ? { target } : {}),
    });
    chunks.push(padded);
    byteOffset += padded.length;
    return viewIndex;
  };

  const addMeshData = (geo) => {
    const posView = pushBuffer(geo.positions, 34962);
    const normView = pushBuffer(geo.normals, 34962);
    const uvView = pushBuffer(geo.uvs, 34962);
    const idxView = pushBuffer(geo.indices, 34963);
    const idxComponentType = geo.indices instanceof Uint32Array ? 5125 : 5123;

    const posAcc = accessors.length;
    accessors.push({
      bufferView: posView,
      componentType: 5126,
      count: geo.positions.length / 3,
      type: 'VEC3',
      min: geo.min,
      max: geo.max,
    });

    const normAcc = accessors.length;
    accessors.push({
      bufferView: normView,
      componentType: 5126,
      count: geo.normals.length / 3,
      type: 'VEC3',
    });

    const uvAcc = accessors.length;
    accessors.push({
      bufferView: uvView,
      componentType: 5126,
      count: geo.uvs.length / 2,
      type: 'VEC2',
    });

    const idxAcc = accessors.length;
    accessors.push({
      bufferView: idxView,
      componentType: idxComponentType,
      count: geo.indices.length,
      type: 'SCALAR',
    });

    return { posAcc, normAcc, uvAcc, idxAcc };
  };

  const shellAcc = addMeshData(shell);
  const coreAcc = addMeshData(core);
  const ringAcc = addMeshData(innerRing);
  const gimbalAcc = addMeshData(outerGimbal);

  const gltf = {
    asset: {
      version: '2.0',
      generator: 'Social Buddy High-Detail Chrono-Orb Generator (glTF 2.0)',
    },
    extensionsUsed: ['KHR_materials_transmission', 'KHR_materials_ior'],
    scene: 0,
    scenes: [{ name: 'OrbScene', nodes: [0, 1, 2, 3] }],
    nodes: [
      { name: 'OrbOuterShell', mesh: 0 },
      { name: 'OrbInnerCore', mesh: 1 },
      { name: 'OrbInnerRing', mesh: 2 },
      { name: 'OrbOuterGimbal', mesh: 3 },
    ],
    materials: [
      {
        name: 'OpticalBorosilicateGlass',
        pbrMetallicRoughness: {
          baseColorFactor: [0.92, 0.98, 1.0, 1.0],
          metallicFactor: 0.0,
          roughnessFactor: 0.02,
        },
        extensions: {
          KHR_materials_transmission: { transmissionFactor: 0.96 },
          KHR_materials_ior: { ior: 1.52 },
        },
      },
      {
        name: 'EngravedChronoCore',
        pbrMetallicRoughness: {
          baseColorFactor: [0.08, 0.36, 0.78, 1.0],
          metallicFactor: 0.78,
          roughnessFactor: 0.2,
        },
        emissiveFactor: [0.12, 0.52, 0.68],
      },
    ],
    meshes: [
      {
        name: 'OrbOuterShellMesh',
        primitives: [{
          attributes: { POSITION: shellAcc.posAcc, NORMAL: shellAcc.normAcc, TEXCOORD_0: shellAcc.uvAcc },
          indices: shellAcc.idxAcc,
          material: 0,
        }],
      },
      {
        name: 'OrbInnerCoreMesh',
        primitives: [{
          attributes: { POSITION: coreAcc.posAcc, NORMAL: coreAcc.normAcc, TEXCOORD_0: coreAcc.uvAcc },
          indices: coreAcc.idxAcc,
          material: 1,
        }],
      },
      {
        name: 'OrbInnerRingMesh',
        primitives: [{
          attributes: { POSITION: ringAcc.posAcc, NORMAL: ringAcc.normAcc, TEXCOORD_0: ringAcc.uvAcc },
          indices: ringAcc.idxAcc,
          material: 1,
        }],
      },
      {
        name: 'OrbOuterGimbalMesh',
        primitives: [{
          attributes: { POSITION: gimbalAcc.posAcc, NORMAL: gimbalAcc.normAcc, TEXCOORD_0: gimbalAcc.uvAcc },
          indices: gimbalAcc.idxAcc,
          material: 1,
        }],
      },
    ],
    buffers: [{ byteLength: byteOffset }],
    bufferViews,
    accessors,
  };

  const jsonStr = JSON.stringify(gltf);
  let jsonBuf = Buffer.from(jsonStr, 'utf-8');
  const jsonRem = jsonBuf.length % 4;
  if (jsonRem !== 0) {
    jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(4 - jsonRem, 0x20)]);
  }
  const binBuf = Buffer.concat(chunks);

  const totalLength = 12 + 8 + jsonBuf.length + 8 + binBuf.length;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalLength, 8);

  const jsonHeader = Buffer.alloc(8);
  jsonHeader.writeUInt32LE(jsonBuf.length, 0);
  jsonHeader.writeUInt32LE(0x4e4f534a, 4);

  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(binBuf.length, 0);
  binHeader.writeUInt32LE(0x004e4942, 4);

  const outPath = path.join(process.cwd(), 'src', 'assets', 'interactive-orb.glb');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, Buffer.concat([header, jsonHeader, jsonBuf, binHeader, binBuf]));
  console.log(
    `Built ${outPath} (${(totalLength / 1024).toFixed(1)} KB | shell: ${shell.positions.length / 3}v | core: ${core.positions.length / 3}v | ring: ${innerRing.positions.length / 3}v | gimbal: ${outerGimbal.positions.length / 3}v)`
  );
}

buildGlb();
