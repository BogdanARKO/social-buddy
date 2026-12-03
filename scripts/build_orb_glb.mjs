import fs from 'node:fs';
import path from 'node:path';

/**
 * Builds a valid binary glTF 2.0 (.glb) containing:
 *  - Node 0 ("OrbOuterShell"): high-density subdivided icosphere (subdivisions=4 -> 2,562 vertices, 5,120 tris)
 *  - Node 1 ("OrbInnerCore"): multifaceted inner crystal nucleus (subdivisions=1 -> radius 0.42)
 *  - Node 2 ("OrbInnerRing"): slim inner meridian ring (radius 0.66)
 */

function createIcosphere(radius, subdivisions) {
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

  const positions = new Float32Array(vertices.length * 3);
  const normals = new Float32Array(vertices.length * 3);
  const uvs = new Float32Array(vertices.length * 2);

  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

  for (let i = 0; i < vertices.length; i++) {
    const [nx, ny, nz] = vertices[i];
    const px = nx * radius;
    const py = ny * radius;
    const pz = nz * radius;
    positions[i * 3] = px;
    positions[i * 3 + 1] = py;
    positions[i * 3 + 2] = pz;
    normals[i * 3] = nx;
    normals[i * 3 + 1] = ny;
    normals[i * 3 + 2] = nz;
    uvs[i * 2] = 0.5 + Math.atan2(nz, nx) / (2 * Math.PI);
    uvs[i * 2 + 1] = 0.5 - Math.asin(Math.max(-1, Math.min(1, ny))) / Math.PI;
    if (px < minX) minX = px;
    if (py < minY) minY = py;
    if (pz < minZ) minZ = pz;
    if (px > maxX) maxX = px;
    if (py > maxY) maxY = py;
    if (pz > maxZ) maxZ = pz;
  }

  const indices = new Uint16Array(faces.length * 3);
  for (let i = 0; i < faces.length; i++) {
    indices[i * 3] = faces[i][0];
    indices[i * 3 + 1] = faces[i][1];
    indices[i * 3 + 2] = faces[i][2];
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

function createTorus(majorR, minorR, majorSegs, minorSegs) {
  const vertCount = (majorSegs + 1) * (minorSegs + 1);
  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

  let vIdx = 0;
  for (let j = 0; j <= minorSegs; j++) {
    const v = (j / minorSegs) * Math.PI * 2;
    const cv = Math.cos(v);
    const sv = Math.sin(v);
    for (let i = 0; i <= majorSegs; i++) {
      const u = (i / majorSegs) * Math.PI * 2;
      const cu = Math.cos(u);
      const su = Math.sin(u);

      const px = (majorR + minorR * cv) * cu;
      const py = (majorR + minorR * cv) * su;
      const pz = minorR * sv;

      const cx = majorR * cu;
      const cy = majorR * su;
      const nx = px - cx;
      const ny = py - cy;
      const nz = pz;
      const nLen = Math.hypot(nx, ny, nz) || 1;

      positions[vIdx * 3] = px;
      positions[vIdx * 3 + 1] = py;
      positions[vIdx * 3 + 2] = pz;
      normals[vIdx * 3] = nx / nLen;
      normals[vIdx * 3 + 1] = ny / nLen;
      normals[vIdx * 3 + 2] = nz / nLen;
      uvs[vIdx * 2] = i / majorSegs;
      uvs[vIdx * 2 + 1] = j / minorSegs;

      if (px < minX) minX = px;
      if (py < minY) minY = py;
      if (pz < minZ) minZ = pz;
      if (px > maxX) maxX = px;
      if (py > maxY) maxY = py;
      if (pz > maxZ) maxZ = pz;
      vIdx++;
    }
  }

  const triIndices = [];
  for (let j = 1; j <= minorSegs; j++) {
    for (let i = 1; i <= majorSegs; i++) {
      const a = (majorSegs + 1) * j + i - 1;
      const b = (majorSegs + 1) * (j - 1) + i - 1;
      const c = (majorSegs + 1) * (j - 1) + i;
      const d = (majorSegs + 1) * j + i;
      triIndices.push(a, b, d, b, c, d);
    }
  }

  return {
    positions,
    normals,
    uvs,
    indices: new Uint16Array(triIndices),
    min: [minX, minY, minZ],
    max: [maxX, maxY, maxZ],
  };
}

function pad4(buf) {
  const rem = buf.length % 4;
  if (rem === 0) return buf;
  return Buffer.concat([buf, Buffer.alloc(4 - rem, 0)]);
}

function buildGlb() {
  const shell = createIcosphere(1.0, 4); // 2,562 vertices, 5,120 triangles
  const core = createIcosphere(0.42, 1); // 42 vertices
  const ring = createTorus(0.66, 0.018, 64, 12);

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
      componentType: 5123,
      count: geo.indices.length,
      type: 'SCALAR',
    });

    return { posAcc, normAcc, uvAcc, idxAcc };
  };

  const shellAcc = addMeshData(shell);
  const coreAcc = addMeshData(core);
  const ringAcc = addMeshData(ring);

  const gltf = {
    asset: {
      version: '2.0',
      generator: 'Social Buddy Orb Generator (Blender-compatible glTF 2.0)',
    },
    extensionsUsed: ['KHR_materials_transmission', 'KHR_materials_ior'],
    scene: 0,
    scenes: [{ name: 'OrbScene', nodes: [0, 1, 2] }],
    nodes: [
      { name: 'OrbOuterShell', mesh: 0 },
      { name: 'OrbInnerCore', mesh: 1 },
      { name: 'OrbInnerRing', mesh: 2, rotation: [0.31, 0.18, 0.05, 0.93] },
    ],
    materials: [
      {
        name: 'AuroraGlassShell',
        pbrMetallicRoughness: {
          baseColorFactor: [0.84, 0.91, 1.0, 1.0],
          metallicFactor: 0.0,
          roughnessFactor: 0.07,
        },
        extensions: {
          KHR_materials_transmission: { transmissionFactor: 0.92 },
          KHR_materials_ior: { ior: 1.46 },
        },
      },
      {
        name: 'InnerPrismCore',
        pbrMetallicRoughness: {
          baseColorFactor: [0.16, 0.36, 0.85, 1.0],
          metallicFactor: 0.25,
          roughnessFactor: 0.22,
        },
        emissiveFactor: [0.18, 0.44, 0.88],
      },
    ],
    meshes: [
      {
        name: 'OrbOuterShellMesh',
        primitives: [
          {
            attributes: {
              POSITION: shellAcc.posAcc,
              NORMAL: shellAcc.normAcc,
              TEXCOORD_0: shellAcc.uvAcc,
            },
            indices: shellAcc.idxAcc,
            material: 0,
          },
        ],
      },
      {
        name: 'OrbInnerCoreMesh',
        primitives: [
          {
            attributes: {
              POSITION: coreAcc.posAcc,
              NORMAL: coreAcc.normAcc,
              TEXCOORD_0: coreAcc.uvAcc,
            },
            indices: coreAcc.idxAcc,
            material: 1,
          },
        ],
      },
      {
        name: 'OrbInnerRingMesh',
        primitives: [
          {
            attributes: {
              POSITION: ringAcc.posAcc,
              NORMAL: ringAcc.normAcc,
              TEXCOORD_0: ringAcc.uvAcc,
            },
            indices: ringAcc.idxAcc,
            material: 1,
          },
        ],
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
  header.writeUInt32LE(0x46546c67, 0); // "glTF"
  header.writeUInt32LE(2, 4);          // version 2
  header.writeUInt32LE(totalLength, 8);

  const jsonHeader = Buffer.alloc(8);
  jsonHeader.writeUInt32LE(jsonBuf.length, 0);
  jsonHeader.writeUInt32LE(0x4e4f534a, 4); // "JSON"

  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(binBuf.length, 0);
  binHeader.writeUInt32LE(0x004e4942, 4); // "BIN\0"

  const outPath = path.join(process.cwd(), 'src', 'assets', 'interactive-orb.glb');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, Buffer.concat([header, jsonHeader, jsonBuf, binHeader, binBuf]));
  console.log(`Built ${outPath} (${totalLength} bytes, shell vertices: ${shell.positions.length / 3})`);
}

buildGlb();
