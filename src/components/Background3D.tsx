import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import orbModelUrl from '../assets/interactive-orb.glb?url';
import { NavSection } from '../types';
import { MoodVibe } from '../mood';

interface Background3DProps {
  activeSection: NavSection;
  darkMode: boolean;
}

interface PersistedOrbState {
  normX: number;
  normY: number;
  vx: number;
  vy: number;
  wanderPhase: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  colorPhase: number;
  sloshX?: number;
  sloshZ?: number;
  sloshVx?: number;
  sloshVz?: number;
}

const ORB_STORAGE_KEY = 'social-buddy-orb-state-v4';

function readPersistedOrb(): PersistedOrbState | null {
  try {
    const raw = sessionStorage.getItem(ORB_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedOrbState>;
    if (
      typeof parsed.normX === 'number' &&
      typeof parsed.normY === 'number' &&
      Number.isFinite(parsed.normX) &&
      Number.isFinite(parsed.normY)
    ) {
      const vx = typeof parsed.vx === 'number' && Number.isFinite(parsed.vx) ? parsed.vx : 0.46;
      const vy = typeof parsed.vy === 'number' && Number.isFinite(parsed.vy) ? parsed.vy : 0.30;
      return {
        normX: Math.max(-0.88, Math.min(0.88, parsed.normX)),
        normY: Math.max(-0.88, Math.min(0.88, parsed.normY)),
        vx: Math.hypot(vx, vy) < 0.08 ? 0.42 : vx,
        vy: Math.hypot(vx, vy) < 0.08 ? 0.28 : vy,
        wanderPhase:
          typeof parsed.wanderPhase === 'number' && Number.isFinite(parsed.wanderPhase)
            ? parsed.wanderPhase
            : 0.8,
        rotX: typeof parsed.rotX === 'number' && Number.isFinite(parsed.rotX) ? parsed.rotX : 0.2,
        rotY: typeof parsed.rotY === 'number' && Number.isFinite(parsed.rotY) ? parsed.rotY : 0.4,
        rotZ: typeof parsed.rotZ === 'number' && Number.isFinite(parsed.rotZ) ? parsed.rotZ : 0,
        colorPhase: typeof parsed.colorPhase === 'number' && Number.isFinite(parsed.colorPhase) ? parsed.colorPhase : 0,
        sloshX: typeof parsed.sloshX === 'number' && Number.isFinite(parsed.sloshX) ? parsed.sloshX : 0.08,
        sloshZ: typeof parsed.sloshZ === 'number' && Number.isFinite(parsed.sloshZ) ? parsed.sloshZ : 0.05,
        sloshVx: typeof parsed.sloshVx === 'number' && Number.isFinite(parsed.sloshVx) ? parsed.sloshVx : 0,
        sloshVz: typeof parsed.sloshVz === 'number' && Number.isFinite(parsed.sloshVz) ? parsed.sloshVz : 0,
      };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function writePersistedOrb(state: PersistedOrbState) {
  try {
    sessionStorage.setItem(ORB_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

// Procedural fallback sculpted core + segmented ring for instant first frame & mobile
function buildFallbackCoreGeometry(radius: number, detail: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uvs = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const len = Math.hypot(vx, vy, vz) || 1;
    const nx = vx / len;
    const ny = vy / len;
    const nz = vz / len;

    const theta = Math.atan2(nz, nx);
    const phi = Math.asin(Math.max(-1, Math.min(1, ny)));
    const absLat = Math.abs(phi);
    const cosLat = Math.cos(phi);

    const eq = -0.068 * Math.exp(-Math.pow(absLat / 0.08, 2));
    const tropic = -0.045 * Math.exp(-Math.pow((absLat - 0.54) / 0.06, 2));
    const cell = Math.cos(theta * 8 + Math.sin(phi * 5) * 0.55) * Math.cos(phi * 7);
    const disp = eq + tropic + 0.032 * cell * cosLat;
    const r = radius * (1 + disp);

    pos.setXYZ(i, nx * r, ny * r, nz * r);
    const mask = Math.max(0, Math.min(1, (-eq - tropic) * 8.5 + (cell < -0.25 ? 0.55 : 0)));
    uvs[i * 2] = Math.max(0, Math.min(1, 0.5 + disp * 4.0));
    uvs[i * 2 + 1] = mask;
  }

  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

function buildFallbackSegmentedRing(
  majorR: number,
  tubeR: number,
  radialSegs: number,
  tubularSegs: number,
  segments = 12,
): THREE.BufferGeometry {
  const geo = new THREE.TorusGeometry(majorR, tubeR, radialSegs, tubularSegs);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ang = Math.atan2(y, x);
    const rXY = Math.hypot(x, y);
    const radialOut = rXY - majorR;
    const segWave = Math.cos(ang * segments);
    const toothWave = Math.cos(ang * segments * 3);
    const isPlate = segWave > -0.4;

    let nextR = rXY;
    if (radialOut > 0) {
      nextR += isPlate ? tubeR * 0.35 : -tubeR * 0.18;
      if (isPlate && toothWave > 0.5) nextR += tubeR * 0.22;
    }
    const nextZ = z * (isPlate ? 1.15 : 0.72);
    pos.setXYZ(i, Math.cos(ang) * nextR, Math.sin(ang) * nextR, nextZ);
    uv.setXY(i, (ang + Math.PI) / (Math.PI * 2), isPlate ? (toothWave > 0.5 ? 0.85 : 0.18) : 0.92);
  }
  geo.computeVertexNormals();
  return geo;
}

// Polar disk geometry for the free upper liquid meniscus & rolling wave surface
function buildMeniscusDiskGeometry(radialSteps: number, angularSteps: number): THREE.BufferGeometry {
  const positions: number[] = [0, 0, 0];
  const uvs: number[] = [0, 0];
  const indices: number[] = [];

  for (let rIdx = 1; rIdx <= radialSteps; rIdx++) {
    const t = rIdx / radialSteps;
    const r = Math.pow(t, 0.82) * 1.002;
    for (let aIdx = 0; aIdx < angularSteps; aIdx++) {
      const ang = (aIdx / angularSteps) * Math.PI * 2;
      const x = Math.cos(ang) * r;
      const y = Math.sin(ang) * r;
      positions.push(x, y, 0);
      uvs.push(r, ang / (Math.PI * 2));
    }
  }

  for (let aIdx = 0; aIdx < angularSteps; aIdx++) {
    const nextA = (aIdx + 1) % angularSteps;
    indices.push(0, 1 + aIdx, 1 + nextA);
  }

  for (let rIdx = 1; rIdx < radialSteps; rIdx++) {
    const ringStart = 1 + (rIdx - 1) * angularSteps;
    const nextRingStart = 1 + rIdx * angularSteps;
    for (let aIdx = 0; aIdx < angularSteps; aIdx++) {
      const nextA = (aIdx + 1) % angularSteps;
      const a = ringStart + aIdx;
      const b = ringStart + nextA;
      const c = nextRingStart + nextA;
      const d = nextRingStart + aIdx;
      indices.push(a, d, c, a, c, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

// ============================================================================
// 1. AURORA BOREALIS BACKGROUND SHADER
// ============================================================================
const AURORA_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const AURORA_FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 vUv;

  uniform float uTime;
  uniform float uIsDark;
  uniform float uIsMobile;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform vec2 uOrbUV;
  uniform float uVibe;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    int octaves = uIsMobile > 0.5 ? 2 : 4;
    for (int i = 0; i < 4; i++) {
      if (i >= octaves) break;
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  float auroraRibbon(vec2 uv, float offset, float speed, float width, float baseHeight) {
    float drift = uTime * speed + offset;
    float wave = sin(uv.x * 2.4 + drift) * 0.08 + sin(uv.x * 4.7 - drift * 0.7) * 0.04;
    float n = fbm(vec2(uv.x * 2.0 + drift * 0.35, offset + uTime * 0.06));
    float centerY = baseHeight + wave + (n - 0.5) * 0.22;
    float dist = uv.y - centerY;
    float lower = smoothstep(-width * 0.65, 0.02, dist);
    float upper = exp(-max(0.0, dist) * (3.8 / width));
    float curtainRays = uIsMobile > 0.5 ? 0.85 : (0.75 + 0.25 * noise(vec2(uv.x * 16.0 + drift * 0.6, uv.y * 2.5)));
    return lower * upper * curtainRays;
  }

  void main() {
    vec2 uv = vUv;
    vec2 aspectUv = vec2((uv.x - 0.5) * (uResolution.x / max(1.0, uResolution.y)), uv.y - 0.5);
    vec2 delta = uv - uOrbUV;
    delta.x *= uResolution.x / max(1.0, uResolution.y);
    float halo = exp(-dot(delta, delta) * 11.0);
    float tide = sin(uv.x * 4.0 + uTime * 0.39 + uOrbUV.x * 2.0);
    vec2 parallaxUv = uv + (uPointer * 0.014)
      + vec2(0.018 * tide, 0.038 * halo + 0.018 * uVibe);

    float r1 = auroraRibbon(parallaxUv, 0.4, 0.14, 0.34, 0.68);
    float r2 = auroraRibbon(parallaxUv, 2.1, -0.11, 0.28, 0.56);
    float r3 = auroraRibbon(parallaxUv, 4.3, 0.09, 0.24, 0.76);

    vec3 darkBg = vec3(0.027, 0.059, 0.142);
    vec3 lightBg = vec3(0.931, 0.958, 1.0);

    vec3 cCobalt = vec3(0.24, 0.35, 1.0);
    vec3 cTeal = vec3(0.08, 0.66, 0.62);
    vec3 cMint = vec3(0.22, 0.74, 0.58);

    vec3 auroraDark = r1 * cCobalt * 0.51 + r2 * cTeal * 0.43 + r3 * cMint * 0.31;
    vec3 auroraLight = r1 * vec3(0.42, 0.62, 0.95) * 0.18 + r2 * vec3(0.35, 0.78, 0.76) * 0.16 + r3 * vec3(0.55, 0.80, 0.92) * 0.12;

    float vignette = 1.0 - smoothstep(0.35, 1.15, length(aspectUv));
    vec3 colDark = darkBg + auroraDark * (0.65 + 0.35 * vignette);
    vec3 colLight = lightBg - (vec3(0.13, 0.09, 0.03) * (r1 * 0.35 + r2 * 0.35)) + auroraLight * 0.3;

    vec3 veil = mix(vec3(0.34,0.28,0.94), vec3(0.04,0.82,0.74),
      clamp(0.48 + 0.31 * tide + 0.21 * uVibe, 0.0, 1.0));
    float glow = halo * 0.13 + r3 * 0.08 + r2 * 0.045;
    colLight = mix(colLight, veil, glow * 0.85);
    colDark += veil * glow;
    vec3 finalColor = mix(colLight, colDark, uIsDark);
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

// ============================================================================
// 2. SCULPTED INNER CHRONO-CORE & SEGMENTED MECHANICAL RING SHADER
// ============================================================================
const CORE_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  varying vec3 vOrbPos;
  varying vec2 vUv;

  uniform vec3 uOrbCenter;

  void main() {
    vUv = uv;
    vLocalPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vOrbPos = worldPos.xyz - uOrbCenter;
    vec4 mvPos = viewMatrix * worldPos;
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CORE_FRAGMENT_SHADER = `
  precision highp float;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  varying vec3 vOrbPos;
  varying vec2 vUv;

  uniform float uTime;
  uniform float uMood;
  uniform float uIsDark;
  uniform vec3 uLiquidNormal;
  uniform float uFillHeight;

  float hash3(vec3 p) {
    return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash3(i + vec3(0.0, 0.0, 0.0)), hash3(i + vec3(1.0, 0.0, 0.0)), f.x),
        mix(hash3(i + vec3(0.0, 1.0, 0.0)), hash3(i + vec3(1.0, 1.0, 0.0)), f.x),
        f.y
      ),
      mix(
        mix(hash3(i + vec3(0.0, 0.0, 1.0)), hash3(i + vec3(1.0, 0.0, 1.0)), f.x),
        mix(hash3(i + vec3(0.0, 1.0, 1.0)), hash3(i + vec3(1.0, 1.0, 1.0)), f.x),
        f.y
      ),
      f.z
    );
  }

  float microEngraving(vec3 p) {
    vec3 n = normalize(p + vec3(1e-5));
    float phi = asin(clamp(n.y, -1.0, 1.0));
    float cosLat = cos(phi);
    float rings = cos(phi * 28.0);
    // Use continuous Cartesian/harmonic patterns without atan/step branch cuts so normals stay smooth everywhere
    float gridA = sin(n.x * 18.0 + cos(n.z * 12.0) * 1.4) * cos(n.z * 18.0 - sin(n.y * 10.0) * 1.2);
    float circuit = smoothstep(0.35, 0.88, rings * 0.45 + gridA * 0.55 * cosLat);
    float fineNoise = noise3(p * 14.0);
    return circuit * 0.58 + fineNoise * 0.28;
  }

  void main() {
    float engrave = microEngraving(vLocalPos * 2.2);
    vec3 N = normalize(vNormal + normalize(vNormal) * (engrave - 0.4) * 0.08);
    vec3 V = normalize(vViewDir);

    float reliefHeight = vUv.x;
    float glyphMask = clamp(vUv.y + smoothstep(0.62, 0.88, engrave) * 0.45, 0.0, 1.0);

    vec3 deepCobalt = vec3(0.04, 0.16, 0.48);
    vec3 royalBlue  = vec3(0.09, 0.36, 0.82);
    vec3 turquoise  = vec3(0.04, 0.78, 0.82);
    vec3 emerald    = vec3(0.08, 0.82, 0.60);
    vec3 goldAmber  = vec3(0.98, 0.74, 0.18);
    vec3 brightGold = vec3(1.00, 0.90, 0.48);

    float iridShift = clamp(dot(N, V), 0.0, 1.0);
    vec3 armorBase = mix(turquoise, deepCobalt, pow(iridShift, 0.75));
    armorBase = mix(armorBase, royalBlue, smoothstep(0.42, 0.72, reliefHeight));

    float pulse = 0.72 + 0.28 * sin(uTime * 2.4 + vLocalPos.y * 9.0 + vLocalPos.x * 7.0);
    vec3 grooveColor = mix(turquoise, goldAmber, smoothstep(0.32, 0.78, glyphMask));
    vec3 baseAlbedo = mix(armorBase, grooveColor, glyphMask * 0.85);

    if (uMood > 0.15) {
      baseAlbedo = mix(baseAlbedo, emerald, clamp(uMood, 0.0, 1.0) * 0.35);
    } else if (uMood < -0.15) {
      baseAlbedo = mix(baseAlbedo, vec3(0.95, 0.32, 0.28), clamp(-uMood, 0.0, 1.0) * 0.35);
    }

    vec3 L1 = normalize(vec3(0.55, 0.72, 0.62));
    vec3 L2 = normalize(vec3(-0.68, 0.35, 0.52));
    vec3 L3 = normalize(vec3(0.25, -0.78, 0.45));

    float diff1 = max(0.0, dot(N, L1));
    float diff2 = max(0.0, dot(N, L2));
    float diff3 = max(0.0, dot(N, L3));

    vec3 H1 = normalize(L1 + V);
    vec3 H2 = normalize(L2 + V);
    float specGold = pow(max(0.0, dot(N, H1)), 46.0);
    float specCyan = pow(max(0.0, dot(N, H2)), 28.0);
    float rim = pow(1.0 - max(0.0, dot(N, V)), 2.6);

    vec3 lit = baseAlbedo * (0.34 + diff1 * 0.78 + diff2 * 0.36 + diff3 * 0.22);
    lit += mix(turquoise, brightGold, glyphMask) * specGold * 0.92;
    lit += turquoise * specCyan * 0.45;
    lit += mix(goldAmber, turquoise, 0.5) * glyphMask * pulse * 0.42;
    lit += mix(turquoise, goldAmber, 0.35) * rim * 0.48;

    float signedSubmerge = dot(vOrbPos, uLiquidNormal) - uFillHeight;
    if (signedSubmerge < 0.0) {
      float depthFactor = clamp(-signedSubmerge * 4.5, 0.0, 1.0);
      float cWave1 = sin(vOrbPos.x * 26.0 + uTime * 5.2 + sin(vOrbPos.z * 19.0 - uTime * 4.1));
      float cWave2 = cos(vOrbPos.z * 24.0 - uTime * 4.7 + cos(vOrbPos.x * 21.0 + uTime * 3.8));
      float caustic = pow(clamp(cWave1 * cWave2 * 0.5 + 0.5, 0.0, 1.0), 2.6);
      lit = mix(lit, lit * vec3(0.68, 0.96, 1.04) + turquoise * caustic * 0.62, depthFactor * 0.76);
    }

    vec3 metalR = reflect(-V, N);
    float sweep = pow(max(0.0, dot(metalR, normalize(vec3(sin(uTime * 0.58), 0.62, 0.8)))), 32.0);
    lit += mix(vec3(0.68,0.91,1.0), brightGold, glyphMask) * sweep * 0.65;
    lit += vec3(0.20,0.34,0.74) * rim * (0.6 + 0.4 * sin(uTime + vOrbPos.y * 8.0));
    lit *= mix(0.95, 1.08, uIsDark);
    gl_FragColor = vec4(lit, 1.0);
  }
`;

// ============================================================================
// 3. SMOOTH ROLLING, SLOSHING & MULTI-RIPPLE PARTIAL-FILL LIQUID SHADERS
// ============================================================================
const SHARED_WAVE_GLSL = `
  uniform float uTime;
  uniform float uIsMobile;
  uniform float uLiqRadius;
  uniform float uFillHeight;
  uniform float uSloshEnergy;
  uniform float uHoverAgitation;
  uniform vec3 uLiquidNormal;
  uniform vec3 uTangentU;
  uniform vec3 uTangentV;
  uniform vec4 uSplashes[4];

  float evalWaveOffset(vec2 planeXY, float rNorm) {
    // Taper vertical wave amplitude smoothly near the glass wall so the edge NEVER breaks into jagged polygons
    float edgeTaper = 1.0 - smoothstep(0.70, 0.99, clamp(rNorm, 0.0, 1.0));

    float rollAmp1 = (0.026 + 0.056 * uSloshEnergy + 0.036 * uHoverAgitation) * edgeTaper;
    float rollAmp2 = (0.015 + 0.032 * uSloshEnergy + 0.022 * uHoverAgitation) * edgeTaper;
    float rippleAmp = (0.006 + 0.010 * uSloshEnergy + 0.018 * uHoverAgitation) * edgeTaper;

    float wRoll1 = sin(planeXY.x * 3.8 + uTime * 4.2) * cos(planeXY.y * 3.1 - uTime * 3.5) * rollAmp1;
    float wRoll2 = cos((planeXY.x * 5.8 - planeXY.y * 5.2) - uTime * 5.3) * rollAmp2;
    float wRipple = sin(planeXY.x * 10.5 + uTime * 7.2) * cos(planeXY.y * 9.8 - uTime * 6.8) * rippleAmp;

    // Multi-ripple expanding concentric waves from returning droplets & bubble pops
    float splashSum = 0.0;
    int maxSplashes = uIsMobile > 0.5 ? 2 : 4;
    for (int i = 0; i < 4; i++) {
      if (i >= maxSplashes) break;
      vec4 sp = uSplashes[i];
      if (sp.w > 0.0005 && sp.z < 2.2) {
        float sDist = length(planeXY - sp.xy);
        splashSum += sin(sDist * 20.0 - sp.z * 14.5)
          * exp(-sDist * 3.8)
          * exp(-sp.z * 2.1)
          * sp.w
          * edgeTaper;
      }
    }

    // Gentle, smooth capillary meniscus curve hugging the glass wall without sticking out
    float meniscus = smoothstep(0.78, 1.0, clamp(rNorm, 0.0, 1.0)) * 0.016;

    return (wRoll1 + wRoll2 + wRipple + splashSum + meniscus) * uLiqRadius;
  }

  float evalLiquidWave(vec3 orbPos, out float outRNorm) {
    vec2 planeXY = vec2(dot(orbPos, uTangentU), dot(orbPos, uTangentV)) / max(0.001, uLiqRadius);
    float hRatio = clamp(uFillHeight / max(0.001, uLiqRadius), -0.95, 0.95);
    float sliceMaxR = sqrt(max(0.02, 1.0 - hRatio * hRatio));
    outRNorm = length(planeXY) / sliceMaxR;
    return evalWaveOffset(planeXY, outRNorm);
  }
`;

const LIQUID_BOWL_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vOrbPos;

  uniform vec3 uOrbCenter;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vOrbPos = worldPos.xyz - uOrbCenter;
    vec4 mvPos = viewMatrix * worldPos;
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const LIQUID_BOWL_FRAGMENT_SHADER = `
  precision highp float;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vOrbPos;

  uniform float uIsDark;
  uniform float uMood;
  uniform float uIsBackFace;
  ${SHARED_WAVE_GLSL}

  float hash2(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    float rNorm = 0.0;
    float waveH = evalLiquidWave(vOrbPos, rNorm);
    float surfaceDist = dot(vOrbPos, uLiquidNormal) - (uFillHeight + waveH);

    if (surfaceDist > 0.0) {
      discard;
    }

    vec3 N = normalize(vNormal) * (uIsBackFace > 0.5 ? -1.0 : 1.0);
    vec3 V = normalize(vViewDir);
    float NdotV = abs(dot(N, V));
    float fresnel = pow(1.0 - clamp(NdotV, 0.0, 1.0), 2.5);

    float depthNorm = clamp(-surfaceDist / (uLiqRadius * 0.82), 0.0, 1.0);

    vec3 surfaceAqua  = vec3(0.07, 0.86, 0.82);
    vec3 midEmerald   = vec3(0.01, 0.76, 0.69);
    vec3 deepSapphire = vec3(0.075, 0.19, 0.86);
    vec3 goldenGlint  = vec3(0.98, 0.78, 0.24);

    vec3 liqCol = mix(surfaceAqua, midEmerald, smoothstep(0.0, 0.45, depthNorm));
    liqCol = mix(liqCol, deepSapphire, smoothstep(0.38, 1.0, depthNorm));

    if (uMood > 0.15) {
      liqCol = mix(liqCol, vec3(0.08, 0.88, 0.56), clamp(uMood, 0.0, 1.0) * 0.35);
    } else if (uMood < -0.15) {
      liqCol = mix(liqCol, vec3(0.88, 0.24, 0.38), clamp(-uMood, 0.0, 1.0) * 0.35);
    }

    float c1 = sin(vOrbPos.x * 18.0 + uTime * 4.2 + cos(vOrbPos.y * 14.0 - uTime * 3.2));
    float c2 = cos(vOrbPos.z * 16.0 - uTime * 3.8 + sin(vOrbPos.x * 13.0 + uTime * 2.9));
    float caustics = pow(clamp(c1 * c2 * 0.5 + 0.5, 0.0, 1.0), 3.0);

    // Rising micro-bubble shimmer inside the water body
    vec2 bubbleGridUv = vec2(
      atan(vOrbPos.z, vOrbPos.x) * 6.5 + sin(vOrbPos.y * 12.0 + uTime * 3.2) * 0.35,
      (vOrbPos.y / max(0.001, uLiqRadius)) * 9.0 - uTime * (2.6 + 1.8 * uHoverAgitation)
    );
    vec2 bCell = floor(bubbleGridUv);
    vec2 bFrac = fract(bubbleGridUv) - 0.5;
    float bSeed = hash2(bCell);
    float bRadius = 0.11 + 0.12 * fract(bSeed * 13.7);
    float microBubble = (1.0 - smoothstep(bRadius * 0.35, bRadius, length(bFrac)))
      * step(0.62 - 0.22 * uHoverAgitation, bSeed)
      * smoothstep(0.0, 0.05 * uLiqRadius, -surfaceDist);

    // Soft, natural meniscus glow (no harsh white paper band)
    float meniscusRim = (1.0 - smoothstep(0.0, 0.045 * uLiqRadius, -surfaceDist)) * 0.32;

    vec3 L1 = normalize(vec3(0.52, 0.78, 0.58));
    vec3 H1 = normalize(L1 + V);
    float spec = pow(max(0.0, dot(N, H1)), 64.0);

    float aurora = 0.5 + 0.5 * sin(uTime * 0.91 + 4.8 * vOrbPos.x + 2.6 * depthNorm + uMood);
    liqCol = mix(liqCol, mix(vec3(0.26,0.19,0.91), vec3(0.06,0.91,0.79), aurora), 0.24);
    vec3 col = liqCol * (0.76 + 0.26 * NdotV);
    col += mix(surfaceAqua, goldenGlint, 0.26) * caustics * (0.34 - 0.14 * depthNorm);
    col += vec3(0.84, 0.99, 1.0) * microBubble * 0.65;
    col += vec3(0.45, 0.94, 0.94) * meniscusRim;
    col += mix(surfaceAqua, vec3(0.85, 0.98, 1.0), 0.45) * fresnel * 0.42;
    col += vec3(0.95, 1.0, 1.0) * spec * (uIsBackFace > 0.5 ? 0.18 : 0.65);

    col *= mix(0.94, 1.06, uIsDark);

    float baseAlpha = uIsBackFace > 0.5
      ? mix(0.30, 0.50, depthNorm)
      : mix(0.42, 0.72, depthNorm * 0.7 + fresnel * 0.3);
    float alpha = clamp(baseAlpha + meniscusRim * 0.45 + microBubble * 0.22 + spec * 0.30, 0.0, 0.90);

    gl_FragColor = vec4(col, alpha);
  }
`;

const MENISCUS_VERTEX_SHADER = `
  varying vec3 vOrbPos;
  varying vec3 vViewDir;
  varying vec3 vSmoothNormal;
  varying float vWaveH;
  varying float vRNorm;

  uniform vec3 uOrbCenter;
  ${SHARED_WAVE_GLSL}

  vec3 computeSurfacePos(vec2 diskXY, float sliceRadius, out float outW, out float outRNorm) {
    vec3 baseOrbPos = uLiquidNormal * uFillHeight
      + (uTangentU * diskXY.x + uTangentV * diskXY.y) * sliceRadius;
    vec2 planeXY = vec2(dot(baseOrbPos, uTangentU), dot(baseOrbPos, uTangentV)) / max(0.001, uLiqRadius);
    float hRatio = clamp(uFillHeight / max(0.001, uLiqRadius), -0.95, 0.95);
    float sliceMaxR = sqrt(max(0.02, 1.0 - hRatio * hRatio));
    outRNorm = length(planeXY) / sliceMaxR;
    outW = evalWaveOffset(planeXY, outRNorm);
    vec3 p = baseOrbPos + uLiquidNormal * outW;
    // Smoothly keep outer meniscus edge flush against the inner sphere wall (zero sawtooth clipping!)
    float pLen = length(p);
    if (pLen > uLiqRadius * 0.998) {
      p *= (uLiqRadius * 0.998) / pLen;
    }
    return p;
  }

  void main() {
    float hRatio = clamp(uFillHeight / max(0.001, uLiqRadius), -0.95, 0.95);
    float sliceRadius = sqrt(max(0.02, 1.0 - hRatio * hRatio)) * uLiqRadius;

    float w = 0.0;
    float rNorm = 0.0;
    vec3 displacedOrbPos = computeSurfacePos(position.xy, sliceRadius, w, rNorm);

    // Smooth vertex-interpolated finite-difference normal (eliminates flat faceted triangles completely!)
    float eps = 0.022;
    float wDummy = 0.0;
    float rDummy = 0.0;
    vec3 posU = computeSurfacePos(position.xy + vec2(eps, 0.0), sliceRadius, wDummy, rDummy);
    vec3 posV = computeSurfacePos(position.xy + vec2(0.0, eps), sliceRadius, wDummy, rDummy);
    vec3 gradient = cross(posV - displacedOrbPos, posU - displacedOrbPos);
    vec3 worldN = dot(gradient, gradient) > 1e-14 ? normalize(gradient) : uLiquidNormal;
    if (dot(worldN, uLiquidNormal) < 0.0) worldN = -worldN;

    vOrbPos = displacedOrbPos;
    vWaveH = w;
    vRNorm = rNorm;
    vSmoothNormal = normalize((viewMatrix * vec4(worldN, 0.0)).xyz);

    vec4 worldPos = vec4(uOrbCenter + displacedOrbPos, 1.0);
    vec4 mvPos = viewMatrix * worldPos;
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const MENISCUS_FRAGMENT_SHADER = `
  precision highp float;

  varying vec3 vOrbPos;
  varying vec3 vViewDir;
  varying vec3 vSmoothNormal;
  varying float vWaveH;
  varying float vRNorm;

  uniform float uTime;
  uniform float uLiqRadius;
  uniform float uIsDark;
  uniform float uMood;
  uniform float uSloshEnergy;
  uniform float uHoverAgitation;

  void main() {
    if (vRNorm > 1.015) {
      discard;
    }

    vec3 viewN = normalize(vSmoothNormal);
    if (!gl_FrontFacing) viewN = -viewN;

    vec3 V = normalize(vViewDir);
    float NdotV = abs(dot(viewN, V));
    float fresnel = pow(1.0 - clamp(NdotV, 0.0, 1.0), 2.5);

    vec3 crestCyan    = vec3(0.14, 0.90, 0.88);
    vec3 midTurquoise = vec3(0.05, 0.70, 0.78);
    vec3 troughBlue   = vec3(0.06, 0.34, 0.80);
    vec3 goldShimmer  = vec3(0.98, 0.80, 0.30);

    float crestFactor = clamp(vWaveH / (0.055 * uLiqRadius) * 0.5 + 0.5, 0.0, 1.0);
    vec3 surfCol = mix(troughBlue, midTurquoise, smoothstep(0.0, 0.52, crestFactor));
    surfCol = mix(surfCol, crestCyan, smoothstep(0.48, 1.0, crestFactor));

    if (uMood > 0.15) {
      surfCol = mix(surfCol, vec3(0.10, 0.90, 0.58), clamp(uMood, 0.0, 1.0) * 0.35);
    } else if (uMood < -0.15) {
      surfCol = mix(surfCol, vec3(0.92, 0.28, 0.40), clamp(-uMood, 0.0, 1.0) * 0.35);
    }

    vec3 L1 = normalize(vec3(0.48, 0.82, 0.55));
    vec3 L2 = normalize(vec3(-0.62, 0.45, 0.48));
    float spec1 = pow(max(0.0, dot(viewN, normalize(L1 + V))), 78.0);
    float spec2 = pow(max(0.0, dot(viewN, normalize(L2 + V))), 34.0);

    // Smooth translucent edge blend where water meets the glass wall (no hard white contour)
    float wallRim = smoothstep(0.82, 0.98, vRNorm) * (1.0 - smoothstep(0.985, 1.015, vRNorm));
    float edgeFade = 1.0 - smoothstep(0.98, 1.015, vRNorm);

    vec3 col = surfCol * (0.80 + 0.24 * NdotV);
    col += mix(crestCyan, goldShimmer, 0.35) * spec2 * 0.38;
    col += vec3(0.96, 1.0, 1.0) * spec1 * 0.72;
    col += vec3(0.42, 0.95, 0.95) * wallRim * 0.32;
    col += crestCyan * fresnel * 0.38;
    float bead = 1.0 - smoothstep(0.005, 0.027, abs(vRNorm - 0.975));
    col += vec3(0.68, 0.95, 1.0) * bead * (0.44 + 0.23 * sin(6.0 * vOrbPos.x - uTime * 1.7));
    col *= mix(0.94, 1.06, uIsDark);

    float alpha = clamp((0.56 + fresnel * 0.22 + wallRim * 0.18 + spec1 * 0.28) * edgeFade, 0.0, 0.90);
    gl_FragColor = vec4(col, alpha);
  }
`;

// ============================================================================
// 4. RISING SUBMERGED BUBBLES & FLYING REFRACTIVE SPLASH DROPLETS SHADER
// ============================================================================
const DROPLET_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying float vSeed;
  varying float vIsBubble;

  void main() {
    #ifdef USE_INSTANCING
      vec4 worldPos = modelMatrix * instanceMatrix * vec4(position, 1.0);
      vec3 ax0 = vec3(instanceMatrix[0][0], instanceMatrix[0][1], instanceMatrix[0][2]);
      vec3 ax1 = vec3(instanceMatrix[1][0], instanceMatrix[1][1], instanceMatrix[1][2]);
      vec3 ax2 = vec3(instanceMatrix[2][0], instanceMatrix[2][1], instanceMatrix[2][2]);
      float invS0 = 1.0 / max(1e-5, dot(ax0, ax0));
      float invS1 = 1.0 / max(1e-5, dot(ax1, ax1));
      float invS2 = 1.0 / max(1e-5, dot(ax2, ax2));
      vec3 objN = ax0 * (normal.x * invS0) + ax1 * (normal.y * invS1) + ax2 * (normal.z * invS2);
      vec3 transformedNormal = normalMatrix * normalize(objN);
      vSeed = fract(float(gl_InstanceID) * 0.618034);
    #else
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vec3 transformedNormal = normalMatrix * normal;
      vSeed = 0.5;
    #endif

    #ifdef USE_INSTANCING_COLOR
      vIsBubble = instanceColor.r;
    #else
      vIsBubble = 0.0;
    #endif

    vec4 mvPos = viewMatrix * worldPos;
    vNormal = normalize(transformedNormal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const DROPLET_FRAGMENT_SHADER = `
  precision highp float;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying float vSeed;
  varying float vIsBubble;

  uniform float uTime;
  uniform float uIsDark;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewDir);
    float NdotV = clamp(dot(N, V), 0.0, 1.0);

    vec3 L1 = normalize(vec3(0.52, 0.80, 0.60));
    vec3 L2 = normalize(vec3(-0.60, -0.45, 0.65));
    float specMain = pow(max(0.0, dot(N, normalize(L1 + V))), 95.0);
    float specBack = pow(max(0.0, dot(N, normalize(L2 + V))), 28.0);

    // Mode 1: Submerged rising gas/water bubble ("бульканье" inside the lower liquid)
    if (vIsBubble > 0.5) {
      float bubbleRim = pow(1.0 - NdotV, 1.85);
      vec3 pearl = mix(vec3(0.32, 0.96, 0.98), vec3(0.53, 0.59, 1.0), 0.5 + 0.5 * sin(uTime + vSeed * 6.28));
      vec3 bubbleCol = mix(pearl, vec3(0.92, 1.0, 1.0), bubbleRim);
      bubbleCol += vec3(1.0) * specMain * 1.6 + vec3(0.65, 0.98, 1.0) * specBack * 0.55;
      float bAlpha = clamp(0.14 + bubbleRim * 0.78 + specMain * 0.85, 0.0, 0.96);
      gl_FragColor = vec4(bubbleCol * mix(0.95, 1.08, uIsDark), bAlpha);
      return;
    }

    // Mode 2: Refractive flying liquid droplets & metaballs in the upper air chamber
    float fresnel = pow(1.0 - NdotV, 2.4);
    vec3 refrDir = refract(-V, N, 0.75);
    float swirl = 0.5 + 0.5 * sin(refrDir.x * 5.0 + refrDir.y * 4.0 + uTime * 2.8 + vSeed * 6.28);

    vec3 cAqua   = vec3(0.10, 0.94, 0.90);
    vec3 cCobalt = vec3(0.08, 0.42, 0.92);
    vec3 cGold   = vec3(1.00, 0.84, 0.34);

    vec3 bodyCol = mix(cCobalt, cAqua, swirl);
    bodyCol = mix(bodyCol, cGold, smoothstep(0.75, 1.0, swirl) * 0.48);

    float lensFocus = pow(max(0.0, dot(-N, L1)), 4.0) * (1.0 - fresnel);

    vec3 col = bodyCol * (0.55 + 0.45 * lensFocus);
    col += cAqua * lensFocus * 0.75;
    col += mix(cAqua, vec3(1.0), 0.65) * fresnel * 0.85;
    col += cGold * specBack * 0.42;
    col += vec3(1.0) * specMain * 1.45;
    col *= mix(0.95, 1.08, uIsDark);

    float alpha = clamp(0.40 + fresnel * 0.54 + specMain * 0.65 + lensFocus * 0.22, 0.0, 0.96);
    gl_FragColor = vec4(col, alpha);
  }
`;

// ============================================================================
// 5. THICK OPTICAL BOROSILICATE GLASS SHELL SHADER
// ============================================================================
const GLASS_SHELL_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  varying float vDentAmount;

  uniform float uOrbRadius;

  void main() {
    vLocalPos = position;
    float rDiff = clamp((uOrbRadius - length(position)) / max(0.001, uOrbRadius * 0.08), 0.0, 1.0);
    vDentAmount = rDiff;

    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const GLASS_SHELL_FRAGMENT_SHADER = `
  precision highp float;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  varying float vDentAmount;

  uniform float uIsDark;
  uniform float uIsBackFace;
  uniform float uTime;

  void main() {
    vec3 N = normalize(vNormal) * (uIsBackFace > 0.5 ? -1.0 : 1.0);
    vec3 V = normalize(vViewDir);
    float NdotV = clamp(dot(N, V), 0.0, 1.0);

    if (uIsBackFace > 0.5) {
      float innerRim = pow(1.0 - NdotV, 3.6);
      vec3 backCol = mix(vec3(0.12, 0.65, 0.85), vec3(0.45, 0.85, 1.0), innerRim);
      float backAlpha = innerRim * mix(0.14, 0.22, uIsDark);
      gl_FragColor = vec4(backCol, backAlpha);
      return;
    }

    float rimOuter = pow(1.0 - NdotV, 4.4);
    float rimMid   = (1.0 - smoothstep(0.14, 0.46, NdotV)) * smoothstep(0.03, 0.16, NdotV);
    float wallBand = pow(1.0 - NdotV, 2.2) * 0.22;

    vec3 dispColor = vec3(
      pow(1.0 - NdotV, 3.6) * 0.72,
      pow(1.0 - NdotV, 4.1) * 0.96,
      pow(1.0 - NdotV, 4.7) * 1.12
    );

    vec3 R = reflect(-V, N);
    vec3 studioKeyDir = normalize(vec3(-0.48, 0.68, 0.55));
    float softboxDot = max(0.0, dot(R, studioKeyDir));
    float windowHighlight = smoothstep(0.88, 0.985, softboxDot) * (0.85 + 0.15 * sin(R.x * 18.0));
    float pinpointSpec = pow(max(0.0, dot(N, normalize(vec3(0.52, 0.78, 0.62) + V))), 140.0);

    vec3 warmBounceDir = normalize(vec3(0.58, -0.64, 0.50));
    float warmSpec = pow(max(0.0, dot(R, warmBounceDir)), 22.0);

    vec3 cyanEdge = mix(vec3(0.22, 0.82, 0.96), vec3(0.86, 0.97, 1.0), rimOuter);
    vec3 dentGlow = vec3(0.20, 0.94, 0.88) * vDentAmount * 0.62;

    vec3 glassCol = cyanEdge * (rimOuter * 1.15 + rimMid * 0.42 + wallBand);
    glassCol += dispColor * 0.35;
    glassCol += vec3(0.96, 0.99, 1.0) * (windowHighlight * 0.78 + pinpointSpec * 1.35);
    glassCol += vec3(1.0, 0.82, 0.44) * warmSpec * 0.36;
    // A long reflected strip and a second, narrower curved catchlight.
    float phase = uTime * 0.51 + R.x * 1.4;
    float strip = 1.0 - smoothstep(0.015, 0.068, abs(R.y - 0.61 + R.x * 0.21 + 0.05 * sin(phase)));
    strip *= smoothstep(-0.15, 0.45, R.z) * (1.0 - smoothstep(0.16, 0.68, R.x));
    float arc = (1.0 - smoothstep(0.006, 0.042, abs(R.x + 0.65 + 0.09 * sin(phase + R.y))))
      * smoothstep(0.05, 0.79, -R.z) * (1.0 - smoothstep(0.28, 0.6, abs(R.y)));
    // Schlick reflectance with air / borosilicate IOR ~1.47.
    float fresnel = 0.036 + 0.964 * pow(1.0 - NdotV, 5.0);
    vec3 spectrum = 0.5 + 0.5 * cos(vec3(0.0, 2.09, 4.19) + 10.0 * NdotV + phase + 3.0 * R.y);
    glassCol += spectrum * (0.24 * rimMid + 0.31 * fresnel);
    glassCol += vec3(0.89, 0.98, 1.0) * (strip * 0.86 + arc * 0.74);
    glassCol += dentGlow;
    // Keep the reflection luminous even at low opacity on a white page.
    float edgeLight = smoothstep(0.25, 0.52, NdotV);
    glassCol = mix(glassCol, max(glassCol, vec3(0.82, 0.93, 1.0)), edgeLight * (1.0 - uIsDark));
    float bevel = 1.0 - smoothstep(0.008, 0.058, abs(NdotV - 0.26));
    glassCol += bevel * (0.25 + 0.38 * spectrum);

    float lightModeContour = (1.0 - uIsDark) * (1.0 - smoothstep(0.04, 0.28, NdotV)) * 0.36;
    glassCol = mix(glassCol, vec3(0.08, 0.32, 0.58), lightModeContour * (1.0 - windowHighlight));

    float alpha = 0.025
      + strip * 0.54 + arc * 0.48 + fresnel * 0.15
      + bevel * 0.25 + rimOuter * 0.78
      + rimMid * 0.24
      + lightModeContour * 0.45
      + windowHighlight * 0.58
      + pinpointSpec * 0.85
      + warmSpec * 0.20
      + vDentAmount * 0.24;

    gl_FragColor = vec4(glassCol, clamp(alpha, 0.0, 0.96));
  }
`;

type ParticleRole = 'bubble' | 'droplet';
type DropletMotionMode = 'airborne' | 'wall-slide';

interface FluidParticleState {
  role: ParticleRole;
  mode: DropletMotionMode;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  baseRadius: number;
  phase: number;
  age: number;
  maxLife: number;
}

export default function Background3D({ activeSection, darkMode }: Background3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const darkModeRef = useRef(darkMode);
  const moodVibeRef = useRef<MoodVibe>('neutral');
  const sectionPulseRef = useRef(0);
  const syncOrbNowRef = useRef<(() => void) | null>(null);
  const themeUpdaterRef = useRef<((isDark: boolean) => void) | null>(null);

  useEffect(() => {
    sectionPulseRef.current = 1.0;
    syncOrbNowRef.current?.();
  }, [activeSection]);

  useEffect(() => {
    darkModeRef.current = darkMode;
    themeUpdaterRef.current?.(darkMode);
  }, [darkMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isMobile =
      window.innerWidth < 768 ||
      (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches);
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReduced = reducedMotionQuery.matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: false,
        powerPreference: isMobile ? 'low-power' : 'high-performance',
      });
    } catch {
      return;
    }

    // Bound fill cost on high-DPI screens without changing simulation cadence.
    const pixelRatio = (mobile: boolean) => Math.min(
      window.devicePixelRatio || 1, mobile ? 1.35 : 1.75,
      Math.sqrt((mobile ? 900000 : 3100000) / Math.max(1, window.innerWidth * window.innerHeight)),
    );
    const dpr = pixelRatio(isMobile);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.className = 'fixed inset-0 pointer-events-none z-0';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 40);
    const CAM_Z = 7.4;
    camera.position.set(0, 0, CAM_Z);
    camera.lookAt(0, 0, 0);

    const getWorldBounds = () => {
      const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * CAM_Z;
      const halfW = halfH * camera.aspect;
      return { halfW, halfH };
    };

    const disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[] } = {
      geometries: [],
      materials: [],
    };

    // 1. Aurora Borealis Fullscreen Background
    const auroraGeo = new THREE.PlaneGeometry(2, 2);
    const auroraUniforms = {
      uTime: { value: 0 },
      uIsDark: { value: darkModeRef.current ? 1.0 : 0.0 },
      uIsMobile: { value: isMobile ? 1.0 : 0.0 },
      uResolution: { value: new THREE.Vector2(window.innerWidth * dpr, window.innerHeight * dpr) },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uOrbUV: { value: new THREE.Vector2(0.5, 0.5) },
      uVibe: { value: 0 },
    };
    const auroraMat = new THREE.ShaderMaterial({
      vertexShader: AURORA_VERTEX_SHADER,
      fragmentShader: AURORA_FRAGMENT_SHADER,
      uniforms: auroraUniforms,
      depthTest: false,
      depthWrite: false,
    });
    const auroraMesh = new THREE.Mesh(auroraGeo, auroraMat);
    auroraMesh.frustumCulled = false;
    auroraMesh.renderOrder = -10;
    scene.add(auroraMesh);
    disposables.geometries.push(auroraGeo);
    disposables.materials.push(auroraMat);

    // 2. Orb Root Group (World-aligned so gravity pulls liquid downward along -Y)
    const orbGroup = new THREE.Group();
    const coreRig = new THREE.Group();
    orbGroup.add(coreRig);

    const initialBounds = getWorldBounds();
    const ORB_RADIUS = isMobile ? 0.68 : 0.94;
    const LIQ_RADIUS = ORB_RADIUS * 0.925;
    const BASE_FILL_HEIGHT = -0.17 * LIQ_RADIUS;

    const savedState = readPersistedOrb();
    const posState = {
      x: savedState ? savedState.normX * initialBounds.halfW : initialBounds.halfW * 0.42,
      y: savedState ? savedState.normY * initialBounds.halfH : 0.16,
      vx: savedState ? savedState.vx : 0.52,
      vy: savedState ? savedState.vy : 0.34,
      wanderPhase: savedState ? savedState.wanderPhase : 0.85,
      colorPhase: savedState ? savedState.colorPhase : 0,
    };

    orbGroup.position.set(posState.x, posState.y, 0);
    if (savedState) {
      coreRig.rotation.set(savedState.rotX, savedState.rotY, savedState.rotZ);
    } else {
      coreRig.rotation.set(0.22, 0.45, 0.08);
    }
    scene.add(orbGroup);

    const sharedOrbCenter = new THREE.Vector3(posState.x, posState.y, 0);
    const sharedLiquidNormal = new THREE.Vector3(0, 1, 0);
    const sharedTangentU = new THREE.Vector3(1, 0, 0);
    const sharedTangentV = new THREE.Vector3(0, 0, 1);
    const sharedSplashes = [
      new THREE.Vector4(0, 0, 5, 0),
      new THREE.Vector4(0, 0, 5, 0),
      new THREE.Vector4(0, 0, 5, 0),
      new THREE.Vector4(0, 0, 5, 0),
    ];
    let splashWriteIdx = 0;

    const sloshState = {
      sx: savedState?.sloshX ?? 0.12,
      sz: savedState?.sloshZ ?? 0.08,
      svx: savedState?.sloshVx ?? 0.25,
      svz: savedState?.sloshVz ?? -0.18,
      energy: 0.32,
      hoverAgitation: 0,
      fillHeight: BASE_FILL_HEIGHT,
    };

    // 3. Sculpted Core & Segmented Mechanical Ring Material (renderOrder = 1)
    const coreUniforms = {
      uTime: { value: posState.colorPhase },
      uMood: { value: 0 },
      uIsDark: { value: darkModeRef.current ? 1.0 : 0.0 },
      uOrbCenter: { value: sharedOrbCenter },
      uLiquidNormal: { value: sharedLiquidNormal },
      uFillHeight: { value: BASE_FILL_HEIGHT },
    };
    const coreMaterial = new THREE.ShaderMaterial({
      vertexShader: CORE_VERTEX_SHADER,
      fragmentShader: CORE_FRAGMENT_SHADER,
      uniforms: coreUniforms,
      transparent: false,
      depthWrite: true,
      depthTest: true,
    });

    // 4. Lively Sloshing & Bubbling Liquid Materials
    const makeLiquidBowlMat = (isBackFace: boolean) =>
      new THREE.ShaderMaterial({
        vertexShader: LIQUID_BOWL_VERTEX_SHADER,
        fragmentShader: LIQUID_BOWL_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uIsMobile: { value: isMobile ? 1.0 : 0.0 },
          uIsDark: { value: darkModeRef.current ? 1.0 : 0.0 },
          uMood: { value: 0 },
          uIsBackFace: { value: isBackFace ? 1.0 : 0.0 },
          uOrbCenter: { value: sharedOrbCenter },
          uLiqRadius: { value: LIQ_RADIUS },
          uFillHeight: { value: BASE_FILL_HEIGHT },
          uSloshEnergy: { value: 0.32 },
          uHoverAgitation: { value: 0.0 },
          uLiquidNormal: { value: sharedLiquidNormal },
          uTangentU: { value: sharedTangentU },
          uTangentV: { value: sharedTangentV },
          uSplashes: { value: sharedSplashes },
        },
        side: isBackFace ? THREE.BackSide : THREE.FrontSide,
        transparent: true,
        depthWrite: false,
        depthTest: true,
      });

    const liquidBackMat = makeLiquidBowlMat(true);
    const liquidFrontMat = makeLiquidBowlMat(false);

    const meniscusUniforms = {
      uTime: { value: 0 },
      uIsMobile: { value: isMobile ? 1.0 : 0.0 },
      uIsDark: { value: darkModeRef.current ? 1.0 : 0.0 },
      uMood: { value: 0 },
      uOrbCenter: { value: sharedOrbCenter },
      uLiqRadius: { value: LIQ_RADIUS },
      uFillHeight: { value: BASE_FILL_HEIGHT },
      uSloshEnergy: { value: 0.32 },
      uHoverAgitation: { value: 0.0 },
      uLiquidNormal: { value: sharedLiquidNormal },
      uTangentU: { value: sharedTangentU },
      uTangentV: { value: sharedTangentV },
      uSplashes: { value: sharedSplashes },
    };
    const meniscusMat = new THREE.ShaderMaterial({
      vertexShader: MENISCUS_VERTEX_SHADER,
      fragmentShader: MENISCUS_FRAGMENT_SHADER,
      uniforms: meniscusUniforms,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      depthTest: true,
    });

    // 5. Rising Bottom Bubbles + Flying Splash Droplets Material (renderOrder = 6)
    const dropletUniforms = {
      uTime: { value: 0 },
      uIsDark: { value: darkModeRef.current ? 1.0 : 0.0 },
    };
    const dropletMat = new THREE.ShaderMaterial({
      vertexShader: DROPLET_VERTEX_SHADER,
      fragmentShader: DROPLET_FRAGMENT_SHADER,
      uniforms: dropletUniforms,
      transparent: true,
      depthWrite: false,
      depthTest: true,
    });

    // 6. Thick Optical Glass Shell Materials
    const shellBackMat = new THREE.ShaderMaterial({
      vertexShader: GLASS_SHELL_VERTEX_SHADER,
      fragmentShader: GLASS_SHELL_FRAGMENT_SHADER,
      uniforms: {
        uOrbRadius: { value: ORB_RADIUS },
        uIsDark: { value: darkModeRef.current ? 1.0 : 0.0 },
        uIsBackFace: { value: 1.0 },
        uTime: { value: 0 },
      },
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      depthTest: true,
    });

    const shellFrontMat = new THREE.ShaderMaterial({
      vertexShader: GLASS_SHELL_VERTEX_SHADER,
      fragmentShader: GLASS_SHELL_FRAGMENT_SHADER,
      uniforms: {
        uOrbRadius: { value: ORB_RADIUS },
        uIsDark: { value: darkModeRef.current ? 1.0 : 0.0 },
        uIsBackFace: { value: 0.0 },
        uTime: { value: 0 },
      },
      side: THREE.FrontSide,
      transparent: true,
      depthWrite: false,
      depthTest: true,
    });

    disposables.materials.push(
      coreMaterial,
      liquidBackMat,
      liquidFrontMat,
      meniscusMat,
      dropletMat,
      shellBackMat,
      shellFrontMat,
    );

    interface DeformBuffers {
      geometry: THREE.BufferGeometry;
      vertToNode: Int32Array;
      nodeCount: number;
      restPos: Float32Array;
      restNorm: Float32Array;
      disp: Float32Array;
      vel: Float32Array;
      normSum: Float32Array;
    }

    let deform: DeformBuffers | null = null;

    const bindDeformableShell = (geo: THREE.BufferGeometry) => {
      const posAttr = geo.attributes.position as THREE.BufferAttribute;
      let normAttr = geo.attributes.normal as THREE.BufferAttribute | undefined;
      if (!normAttr) {
        geo.computeVertexNormals();
        normAttr = geo.attributes.normal as THREE.BufferAttribute;
      }
      const vertCount = posAttr.count;
      const vertToNode = new Int32Array(vertCount);
      const nodeMap = new Map<string, number>();
      const nodePositions: number[] = [];
      const nodeNormals: number[] = [];

      // Weld coincident vertices (e.g. UV seams) so deformation & normals stay seamless
      for (let i = 0; i < vertCount; i++) {
        const x = posAttr.getX(i);
        const y = posAttr.getY(i);
        const z = posAttr.getZ(i);
        const key = `${Math.round(x * 2000)}_${Math.round(y * 2000)}_${Math.round(z * 2000)}`;
        let nodeIdx = nodeMap.get(key);
        if (nodeIdx === undefined) {
          nodeIdx = nodePositions.length / 3;
          nodeMap.set(key, nodeIdx);
          nodePositions.push(x, y, z);
          const rLen = Math.hypot(x, y, z) || 1;
          nodeNormals.push(x / rLen, y / rLen, z / rLen);
        }
        vertToNode[i] = nodeIdx;
      }

      const nodeCount = nodePositions.length / 3;
      deform = {
        geometry: geo,
        vertToNode,
        nodeCount,
        restPos: new Float32Array(nodePositions),
        restNorm: new Float32Array(nodeNormals),
        disp: new Float32Array(nodeCount),
        vel: new Float32Array(nodeCount),
        normSum: new Float32Array(nodeCount * 3),
      };
    };

    const fallbackShellGeo = new THREE.SphereGeometry(
      ORB_RADIUS,
      isMobile ? 36 : 56,
      isMobile ? 28 : 42,
    );
    const fallbackCoreGeo = buildFallbackCoreGeometry(ORB_RADIUS * 0.38, isMobile ? 3 : 4);
    const fallbackRingGeo = buildFallbackSegmentedRing(
      ORB_RADIUS * 0.515,
      ORB_RADIUS * 0.024,
      8,
      isMobile ? 64 : 96,
      12,
    );
    const fallbackGimbalGeo = buildFallbackSegmentedRing(
      ORB_RADIUS * 0.452,
      ORB_RADIUS * 0.016,
      8,
      isMobile ? 48 : 72,
      8,
    );
    const liquidSphereGeo = new THREE.SphereGeometry(
      LIQ_RADIUS,
      isMobile ? 40 : 64,
      isMobile ? 30 : 48,
    );
    const meniscusDiskGeo = buildMeniscusDiskGeometry(isMobile ? 30 : 52, isMobile ? 48 : 88);
    const dropletBaseGeo = new THREE.SphereGeometry(1, isMobile ? 10 : 14, isMobile ? 8 : 12);

    disposables.geometries.push(
      fallbackShellGeo,
      fallbackCoreGeo,
      fallbackRingGeo,
      fallbackGimbalGeo,
      liquidSphereGeo,
      meniscusDiskGeo,
      dropletBaseGeo,
    );

    const coreMesh = new THREE.Mesh(fallbackCoreGeo, coreMaterial);
    coreMesh.renderOrder = 1;

    const innerRingMesh = new THREE.Mesh(fallbackRingGeo, coreMaterial);
    innerRingMesh.rotation.set(0.58, 0.32, 0.1);
    innerRingMesh.scale.setScalar(1.13);
    innerRingMesh.renderOrder = 1;

    const outerGimbalMesh = new THREE.Mesh(fallbackGimbalGeo, coreMaterial);
    outerGimbalMesh.rotation.set(-0.88, 0.48, 0.25);
    outerGimbalMesh.scale.setScalar(1.085);
    outerGimbalMesh.renderOrder = 1;

    coreRig.add(coreMesh, innerRingMesh, outerGimbalMesh);

    const shellBackMesh = new THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>(fallbackShellGeo, shellBackMat);
    shellBackMesh.renderOrder = 2;

    const liquidBackMesh = new THREE.Mesh(liquidSphereGeo, liquidBackMat);
    liquidBackMesh.renderOrder = 3;

    const meniscusMesh = new THREE.Mesh(meniscusDiskGeo, meniscusMat);
    meniscusMesh.frustumCulled = false;
    meniscusMesh.renderOrder = 4;

    const liquidFrontMesh = new THREE.Mesh(liquidSphereGeo, liquidFrontMat);
    liquidFrontMesh.renderOrder = 5;

    // Initialize Fluid Particles:
    // 1) Submerged rising bottom bubbles ("бульканье")
    // 2) Dynamic flying, swirling, wall-bouncing & glass-sliding droplets + micro-spray
    const BUBBLE_COUNT = isMobile ? 10 : 26;
    const DROPLET_COUNT = isMobile ? 18 : 48;
    const TOTAL_PARTICLES = BUBBLE_COUNT + DROPLET_COUNT;

    const dropletInstanced = new THREE.InstancedMesh(dropletBaseGeo, dropletMat, TOTAL_PARTICLES);
    dropletInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    dropletInstanced.frustumCulled = false;
    dropletInstanced.renderOrder = 6;

    const particles: FluidParticleState[] = [];
    const bubbleCol = new THREE.Color(1, 1, 1);
    const dropCol = new THREE.Color(0, 1, 1);

    const recordSplashRipple = (wx: number, wy: number, wz: number, amp: number) => {
      const uCoord = (wx * sharedTangentU.x + wy * sharedTangentU.y + wz * sharedTangentU.z) / LIQ_RADIUS;
      const vCoord = (wx * sharedTangentV.x + wy * sharedTangentV.y + wz * sharedTangentV.z) / LIQ_RADIUS;
      sharedSplashes[splashWriteIdx].set(
        THREE.MathUtils.clamp(uCoord, -0.82, 0.82),
        THREE.MathUtils.clamp(vCoord, -0.82, 0.82),
        0,
        THREE.MathUtils.clamp(amp, 0.012, 0.048),
      );
      splashWriteIdx = (splashWriteIdx + 1) % 4;
    };

    const spawnBottomBubble = (p: FluidParticleState, randomDepth = false) => {
      const ang = Math.random() * Math.PI * 2;
      const yRel = randomDepth ? -0.84 + Math.random() * 0.58 : -0.86 + Math.random() * 0.16;
      const maxRadialAtY = Math.sqrt(Math.max(0.04, 1 - yRel * yRel)) * LIQ_RADIUS * 0.86;
      const minCoreR = Math.abs(yRel * LIQ_RADIUS) < ORB_RADIUS * 0.44 ? ORB_RADIUS * 0.44 : 0.04 * ORB_RADIUS;
      const r = minCoreR + Math.random() * Math.max(0.03 * ORB_RADIUS, maxRadialAtY - minCoreR);

      p.mode = 'airborne';
      p.age = 0;
      p.maxLife = 4.0;
      p.x = Math.cos(ang) * r;
      p.y = yRel * LIQ_RADIUS;
      p.z = Math.sin(ang) * r;
      p.vx = (Math.random() - 0.5) * 0.25 * ORB_RADIUS;
      p.vy = (0.48 + Math.random() * 0.52) * ORB_RADIUS;
      p.vz = (Math.random() - 0.5) * 0.25 * ORB_RADIUS;
    };

    const spawnDropletFromSurface = (
      p: FluidParticleState,
      boost = 1.0,
      originX?: number,
      originZ?: number,
      fromRing = false,
    ) => {
      p.mode = 'airborne';
      p.age = 0;
      p.maxLife = 1.6 + Math.random() * 2.2;

      const angle = Math.random() * Math.PI * 2;
      if (fromRing) {
        // Centrifugal fling directly off the rotating mechanical ring / core!
        const rRing = ORB_RADIUS * (0.44 + Math.random() * 0.10);
        const elev = (Math.random() - 0.2) * 0.7;
        p.x = Math.cos(angle) * rRing;
        p.y = elev * rRing + 0.05 * ORB_RADIUS;
        p.z = Math.sin(angle) * rRing;
        const tangentialSpeed = (1.1 + Math.random() * 1.1) * ORB_RADIUS * boost;
        p.vx = -Math.sin(angle) * tangentialSpeed + Math.cos(angle) * 0.55 * ORB_RADIUS;
        p.vy = (0.75 + Math.random() * 1.1) * ORB_RADIUS * boost;
        p.vz = Math.cos(angle) * tangentialSpeed + Math.sin(angle) * 0.55 * ORB_RADIUS;
        return;
      }

      const radial = (0.46 + Math.random() * 0.36) * LIQ_RADIUS;
      const dx = originX !== undefined ? originX : Math.cos(angle) * radial;
      const dz = originZ !== undefined ? originZ : Math.sin(angle) * radial;
      const surfY =
        sloshState.fillHeight -
        (dx * sharedLiquidNormal.x + dz * sharedLiquidNormal.z) / Math.max(0.35, sharedLiquidNormal.y);

      p.x = dx;
      p.y = surfY + 0.025 * ORB_RADIUS;
      p.z = dz;

      // Eject along tilted liquid normal + swirling arc so droplets cross the upper air chamber
      const upSpeed = (1.25 + Math.random() * 1.55) * ORB_RADIUS * boost;
      const swirlSpeed = (0.65 + Math.random() * 0.75) * ORB_RADIUS * boost;
      p.vx = sharedLiquidNormal.x * upSpeed * 0.65 - Math.sin(angle) * swirlSpeed + (Math.random() - 0.5) * 0.65;
      p.vy = sharedLiquidNormal.y * upSpeed + Math.random() * 0.35 * ORB_RADIUS;
      p.vz = sharedLiquidNormal.z * upSpeed * 0.65 + Math.cos(angle) * swirlSpeed + (Math.random() - 0.5) * 0.65;
    };

    for (let i = 0; i < TOTAL_PARTICLES; i++) {
      const role: ParticleRole = i < BUBBLE_COUNT ? 'bubble' : 'droplet';
      const baseRadius =
        role === 'bubble'
          ? ORB_RADIUS * (0.011 + ((i * 13) % 9) * 0.0024)
          : ORB_RADIUS * (0.014 + ((i * 19) % 11) * 0.0028);

      const p: FluidParticleState = {
        role,
        mode: 'airborne',
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        baseRadius,
        phase: i * 1.41,
        age: Math.random() * 1.2,
        maxLife: 2.0 + Math.random() * 2.0,
      };

      if (role === 'bubble') {
        spawnBottomBubble(p, true);
        dropletInstanced.setColorAt(i, bubbleCol);
      } else {
        spawnDropletFromSurface(p, 1.0, undefined, undefined, i % 4 === 0);
        p.y += Math.random() * 0.42 * ORB_RADIUS;
        dropletInstanced.setColorAt(i, dropCol);
      }

      particles.push(p);
    }
    if (dropletInstanced.instanceColor) {
      dropletInstanced.instanceColor.needsUpdate = true;
    }

    const shellFrontMesh = new THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>(fallbackShellGeo, shellFrontMat);
    shellFrontMesh.renderOrder = 7;

    orbGroup.add(
      shellBackMesh,
      liquidBackMesh,
      meniscusMesh,
      liquidFrontMesh,
      dropletInstanced,
      shellFrontMesh,
    );
    bindDeformableShell(fallbackShellGeo);

    // Load High-Detail Sculpted GLB Asset on Desktop
    let disposed = false;
    if (!isMobile) {
      const loader = new GLTFLoader();
      loader.load(
        orbModelUrl,
        (gltf) => {
          if (disposed) return;
          const glbShell = gltf.scene.getObjectByName('OrbOuterShell') as THREE.Mesh | undefined;
          const glbCore = gltf.scene.getObjectByName('OrbInnerCore') as THREE.Mesh | undefined;
          const glbRing = gltf.scene.getObjectByName('OrbInnerRing') as THREE.Mesh | undefined;
          const glbGimbal = gltf.scene.getObjectByName('OrbOuterGimbal') as THREE.Mesh | undefined;

          if (glbShell?.geometry) {
            const g = glbShell.geometry.clone();
            g.scale(ORB_RADIUS, ORB_RADIUS, ORB_RADIUS);
            disposables.geometries.push(g);
            shellBackMesh.geometry = g;
            shellFrontMesh.geometry = g;
            bindDeformableShell(g);
          }
          if (glbCore?.geometry) {
            const g = glbCore.geometry.clone();
            g.scale(ORB_RADIUS, ORB_RADIUS, ORB_RADIUS);
            disposables.geometries.push(g);
            coreMesh.geometry = g;
          }
          if (glbRing?.geometry) {
            const g = glbRing.geometry.clone();
            g.scale(ORB_RADIUS, ORB_RADIUS, ORB_RADIUS);
            disposables.geometries.push(g);
            innerRingMesh.geometry = g;
          }
          if (glbGimbal?.geometry) {
            const g = glbGimbal.geometry.clone();
            g.scale(ORB_RADIUS, ORB_RADIUS, ORB_RADIUS);
            disposables.geometries.push(g);
            outerGimbalMesh.geometry = g;
          }
        },
        undefined,
        () => {
          // Procedural fallback meshes already active
        },
      );
    }

    themeUpdaterRef.current = (isDark: boolean) => {
      const val = isDark ? 1.0 : 0.0;
      auroraUniforms.uIsDark.value = val;
      coreUniforms.uIsDark.value = val;
      liquidBackMat.uniforms.uIsDark.value = val;
      liquidFrontMat.uniforms.uIsDark.value = val;
      meniscusUniforms.uIsDark.value = val;
      dropletUniforms.uIsDark.value = val;
      shellBackMat.uniforms.uIsDark.value = val;
      shellFrontMat.uniforms.uIsDark.value = val;
    };

    const onMoodEvent = (e: Event) => {
      moodVibeRef.current = (e as CustomEvent<MoodVibe>).detail;
    };
    window.addEventListener('social-buddy-mood', onMoodEvent);

    // Passive Pointer & Touch State — NEVER blocks clicks/scroll on page elements,
    // and ONLY triggers orb interactions when raycast hits the orb bounding sphere!
    const auroraTarget = new THREE.Vector2();
    const pointerNdc = new THREE.Vector2(99, 99);
    const prevPointerNdc = new THREE.Vector2(99, 99);
    const pointerDeltaWorld = new THREE.Vector2(0, 0);
    let pointerInsideWindow = false;
    let pendingDirectClickBurst = false;

    const raycaster = new THREE.Raycaster();
    const orbBoundSphere = new THREE.Sphere(sharedOrbCenter, ORB_RADIUS);
    const hitWorldPt = new THREE.Vector3();
    const localHit = new THREE.Vector3();

    const saveCurrentOrbState = () => {
      const { halfW, halfH } = getWorldBounds();
      writePersistedOrb({
        normX: halfW > 0 ? posState.x / halfW : 0,
        normY: halfH > 0 ? posState.y / halfH : 0,
        vx: posState.vx,
        vy: posState.vy,
        wanderPhase: posState.wanderPhase,
        rotX: coreRig.rotation.x,
        rotY: coreRig.rotation.y,
        rotZ: coreRig.rotation.z,
        colorPhase: posState.colorPhase,
        sloshX: sloshState.sx,
        sloshZ: sloshState.sz,
        sloshVx: sloshState.svx,
        sloshVz: sloshState.svz,
      });
    };
    syncOrbNowRef.current = saveCurrentOrbState;

    const updatePointerCoords = (clientX: number, clientY: number) => {
      const nx = (clientX / window.innerWidth) * 2 - 1;
      const ny = -(clientY / window.innerHeight) * 2 + 1;
      if (pointerInsideWindow && prevPointerNdc.x < 50) {
        const { halfW, halfH } = getWorldBounds();
        pointerDeltaWorld.x += (nx - prevPointerNdc.x) * halfW;
        pointerDeltaWorld.y += (ny - prevPointerNdc.y) * halfH;
      }
      prevPointerNdc.set(nx, ny);
      pointerNdc.set(nx, ny);
      auroraTarget.set(nx, ny);
      pointerInsideWindow = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointerCoords(e.clientX, e.clientY);
    };

    const onPointerDown = (e: PointerEvent) => {
      updatePointerCoords(e.clientX, e.clientY);
      pendingDirectClickBurst = true;
    };

    const onPointerLeave = () => {
      auroraTarget.set(0, 0);
      pointerInsideWindow = false;
      pointerNdc.set(99, 99);
      prevPointerNdc.set(99, 99);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updatePointerCoords(e.touches[0].clientX, e.touches[0].clientY);
        pendingDirectClickBurst = true;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updatePointerCoords(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const onTouchEnd = () => {
      auroraTarget.set(0, 0);
      pointerInsideWindow = false;
      pointerNdc.set(99, 99);
      prevPointerNdc.set(99, 99);
    };

    const onResize = () => {
      const mobileNow =
        window.innerWidth < 768 ||
        (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches);
      const nextDpr = pixelRatio(mobileNow) * quality;
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      auroraUniforms.uResolution.value.set(window.innerWidth * nextDpr, window.innerHeight * nextDpr);
      auroraUniforms.uIsMobile.value = mobileNow ? 1.0 : 0.0;
      liquidBackMat.uniforms.uIsMobile.value = mobileNow ? 1.0 : 0.0;
      liquidFrontMat.uniforms.uIsMobile.value = mobileNow ? 1.0 : 0.0;
      meniscusUniforms.uIsMobile.value = mobileNow ? 1.0 : 0.0;

      const { halfW, halfH } = getWorldBounds();
      posState.x = THREE.MathUtils.clamp(posState.x, -halfW + ORB_RADIUS, halfW - ORB_RADIUS);
      posState.y = THREE.MathUtils.clamp(posState.y, -halfH + ORB_RADIUS, halfH - ORB_RADIUS);
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      prefersReduced = e.matches;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('blur', onPointerLeave);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('beforeunload', saveCurrentOrbState);
    window.addEventListener('pagehide', saveCurrentOrbState);
    reducedMotionQuery.addEventListener('change', onMotionChange);

    const dummyObj = new THREE.Object3D();
    const velVec = new THREE.Vector3();
    const upAxis = new THREE.Vector3(0, 1, 0);
    const worldUp = new THREE.Vector3(0, 1, 0);
    const refForward = new THREE.Vector3(0, 0, 1);
    const refRight = new THREE.Vector3(1, 0, 0);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastSyncAt = 0;
    let shellMoving = false;
    let frameCount = 0;
    let frameBudget = 0;
    let quality = 1;
    let bank = 0;
    let splashSpawnTimer = 0;
    let splashCursor = BUBBLE_COUNT;

    const triggerSplashEruption = (
      count: number,
      boost: number,
      originX?: number,
      originZ?: number,
      fromRing = false,
    ) => {
      if (DROPLET_COUNT <= 0) return;
      for (let n = 0; n < count; n++) {
        const idx = BUBBLE_COUNT + ((splashCursor + n) % DROPLET_COUNT);
        spawnDropletFromSurface(particles[idx], boost, originX, originZ, fromRing);
      }
      splashCursor = (splashCursor + count) % Math.max(1, DROPLET_COUNT);
    };

    const animate = (now: number) => {
      const frameMs = now - lastTime;
      if (isMobile && frameMs > 0 && frameMs < 350) {
        frameCount++;
        frameBudget += frameMs;
        if (frameBudget >= 1800 && frameCount >= 12) {
          const mean = frameBudget / frameCount;
          const next = mean > 30 ? Math.max(0.7, quality - 0.1)
            : mean < 19 ? Math.min(1, quality + 0.05) : quality;
          if (Math.abs(next - quality) > 0.001) {
            quality = next;
            renderer.setPixelRatio(quality * pixelRatio(true));
            renderer.getDrawingBufferSize(auroraUniforms.uResolution.value);
          }
          frameCount = frameBudget = 0;
        }
      }
      const dt = Math.min(0.033, Math.max(0.001, frameMs / 1000));
      lastTime = now;

      const motionScale = prefersReduced ? 0.35 : 1.0;
      elapsed += dt * motionScale;

      posState.colorPhase += dt * (prefersReduced ? 0.35 : 0.92);
      auroraUniforms.uTime.value = elapsed;
      coreUniforms.uTime.value = posState.colorPhase;
      liquidBackMat.uniforms.uTime.value = elapsed;
      liquidFrontMat.uniforms.uTime.value = elapsed;
      meniscusUniforms.uTime.value = elapsed;
      dropletUniforms.uTime.value = elapsed;
      shellBackMat.uniforms.uTime.value = elapsed;
      shellFrontMat.uniforms.uTime.value = elapsed;

      const targetMoodVal = moodVibeRef.current === 'good' ? 1 : moodVibeRef.current === 'bad' ? -1 : 0;
      const nextMood = coreUniforms.uMood.value + (targetMoodVal - coreUniforms.uMood.value) * (1 - Math.exp(-3.5 * dt));
      coreUniforms.uMood.value = nextMood;
      liquidBackMat.uniforms.uMood.value = nextMood;
      liquidFrontMat.uniforms.uMood.value = nextMood;
      meniscusUniforms.uMood.value = nextMood;

      sectionPulseRef.current = Math.max(0, sectionPulseRef.current - dt * 2.2);

      // ======================================================================
      // A. EXACT HIT-TEST ON THE ORB BOUNDING SPHERE (ZERO RAYCAST JITTER!)
      // ======================================================================
      let hasExactOrbHit = false;
      if (pointerInsideWindow && pointerNdc.x < 50) {
        orbBoundSphere.center.copy(sharedOrbCenter);
        raycaster.setFromCamera(pointerNdc, camera);
        const hitPt = raycaster.ray.intersectSphere(orbBoundSphere, hitWorldPt);
        if (hitPt) {
          hasExactOrbHit = true;
          localHit.copy(hitPt).sub(sharedOrbCenter);
        }
      }

      const dPtrX = pointerDeltaWorld.x;
      const dPtrY = pointerDeltaWorld.y;
      pointerDeltaWorld.set(0, 0);

      if (hasExactOrbHit) {
        sloshState.hoverAgitation += (1.0 - sloshState.hoverAgitation) * (1 - Math.exp(-6.5 * dt));

        // Stir liquid & gently nudge orb ONLY when pointer moves directly over the orb itself!
        const ptrSpeed = Math.hypot(dPtrX, dPtrY) / Math.max(0.004, dt);
        if (ptrSpeed > 0.02) {
          const clampedVx = THREE.MathUtils.clamp(dPtrX / dt, -8, 8);
          const clampedVy = THREE.MathUtils.clamp(dPtrY / dt, -8, 8);
          sloshState.svx += clampedVx * 0.42;
          sloshState.svz -= clampedVy * 0.38;
          posState.vx += clampedVx * 0.045;
          posState.vy += clampedVy * 0.045;
        }

        if (pendingDirectClickBurst) {
          sloshState.hoverAgitation = 1.35;
          sloshState.svx += (Math.random() - 0.5) * 3.4;
          sloshState.svz += (Math.random() - 0.5) * 3.4;
          recordSplashRipple(localHit.x, localHit.y, localHit.z, 0.044);
          triggerSplashEruption(isMobile ? 4 : 8, 1.45, undefined, undefined, false);
        }
      } else {
        sloshState.hoverAgitation *= Math.exp(-2.1 * dt);
      }
      pendingDirectClickBurst = false;

      // ======================================================================
      // B. AUTONOMOUS SMOOTH FLIGHT & GENTLE EDGE BANKING / REFLECTION
      // ======================================================================
      const { halfW, halfH } = getWorldBounds();
      const boundX = Math.max(0.25, halfW - ORB_RADIUS * 1.12);
      const boundY = Math.max(0.25, halfH - ORB_RADIUS * 1.12);

      const prevVx = posState.vx;
      const prevVy = posState.vy;

      // Smooth wandering trajectory (curved Lissajous-like drift with varying cadence)
      posState.wanderPhase += dt * 0.42 * motionScale;
      const wp = posState.wanderPhase;
      const cruiseDirX = Math.cos(wp) + 0.52 * Math.sin(wp * 1.71 + 1.3);
      const cruiseDirY = Math.sin(wp * 0.84 + 0.5) + 0.48 * Math.cos(wp * 1.43 + 2.1);
      const dirLen = Math.hypot(cruiseDirX, cruiseDirY) || 1;

      const baseCruiseSpeed = (isMobile ? 0.50 : 0.72) * (0.84 + 0.30 * Math.sin(wp * 0.93)) * motionScale;
      let desiredVx = (cruiseDirX / dirLen) * baseCruiseSpeed;
      let desiredVy = (cruiseDirY / dirLen) * baseCruiseSpeed;

      // Smooth soft-boundary turn-back cushion so the orb banks gracefully near edges
      const softZoneX = Math.max(0.2, boundX - ORB_RADIUS * 0.85);
      const softZoneY = Math.max(0.2, boundY - ORB_RADIUS * 0.85);
      if (Math.abs(posState.x) > softZoneX) {
        const pushIn = (Math.abs(posState.x) - softZoneX) / Math.max(0.15, boundX - softZoneX);
        desiredVx -= Math.sign(posState.x) * pushIn * 1.15 * motionScale;
      }
      if (Math.abs(posState.y) > softZoneY) {
        const pushIn = (Math.abs(posState.y) - softZoneY) / Math.max(0.15, boundY - softZoneY);
        desiredVy -= Math.sign(posState.y) * pushIn * 1.15 * motionScale;
      }

      const steerRate = 1.65;
      posState.vx += (desiredVx - posState.vx) * steerRate * dt;
      posState.vy += (desiredVy - posState.vy) * steerRate * dt;

      // Clamp maximum velocity so nudges remain graceful
      const maxSpeed = isMobile ? 1.55 : 2.15;
      const curSpeed = Math.hypot(posState.vx, posState.vy);
      if (curSpeed > maxSpeed) {
        posState.vx = (posState.vx / curSpeed) * maxSpeed;
        posState.vy = (posState.vy / curSpeed) * maxSpeed;
      }

      posState.x += posState.vx * dt;
      posState.y += posState.vy * dt;

      let wallBounceImpulse = 0;
      if (posState.x > boundX) {
        posState.x = boundX;
        wallBounceImpulse = Math.abs(posState.vx);
        posState.vx = -Math.abs(posState.vx) * 0.85;
        posState.wanderPhase += 0.65;
      } else if (posState.x < -boundX) {
        posState.x = -boundX;
        wallBounceImpulse = Math.abs(posState.vx);
        posState.vx = Math.abs(posState.vx) * 0.85;
        posState.wanderPhase += 0.65;
      }
      if (posState.y > boundY) {
        posState.y = boundY;
        wallBounceImpulse = Math.max(wallBounceImpulse, Math.abs(posState.vy));
        posState.vy = -Math.abs(posState.vy) * 0.85;
        posState.wanderPhase += 0.55;
      } else if (posState.y < -boundY) {
        posState.y = -boundY;
        wallBounceImpulse = Math.max(wallBounceImpulse, Math.abs(posState.vy));
        posState.vy = Math.abs(posState.vy) * 0.85;
        posState.wanderPhase += 0.55;
      }

      orbGroup.position.set(posState.x, posState.y, 0);
      sharedOrbCenter.set(posState.x, posState.y, 0);
      auroraUniforms.uPointer.value.lerp(auroraTarget, 1 - Math.exp(-8 * dt));
      auroraUniforms.uOrbUV.value.set(0.5 + posState.x / (2 * halfW), 0.5 + posState.y / (2 * halfH));
      auroraUniforms.uVibe.value = nextMood;

      const rawAx = THREE.MathUtils.clamp((posState.vx - prevVx) / dt, -24, 24);
      const rawAy = THREE.MathUtils.clamp((posState.vy - prevVy) / dt, -24, 24);

      // ======================================================================
      // C. INNER SCULPTED CORE & COUNTER-ROTATING GIMBAL MECHANISM
      // ======================================================================
      bank += (Math.atan2(posState.vy, 1 + Math.abs(posState.vx)) - bank) * (1 - Math.exp(-3.8 * dt));
      coreRig.rotation.z += dt * (0.28 * bank + 0.065 * Math.sin(elapsed * 1.2));
      const hoverSpinBoost = sloshState.hoverAgitation * 0.65;
      coreRig.rotation.y +=
        dt * ((0.36 + hoverSpinBoost) * motionScale + sectionPulseRef.current * 0.65) +
        posState.vx * dt * 0.28;
      coreRig.rotation.x += dt * 0.16 * motionScale - posState.vy * dt * 0.26;

      const accelMag = Math.hypot(rawAx, rawAy);
      innerRingMesh.rotation.z += dt * ((0.58 + hoverSpinBoost * 0.8) * motionScale + accelMag * 0.055);
      innerRingMesh.rotation.x += dt * 0.25 * motionScale + rawAy * dt * 0.015;

      outerGimbalMesh.rotation.z -= dt * ((0.46 + hoverSpinBoost * 0.7) * motionScale + accelMag * 0.045);
      outerGimbalMesh.rotation.y += dt * 0.32 * motionScale - rawAx * dt * 0.015;

      // ======================================================================
      // D. EXPRESSIVE ROLLING, SLOSHING & LEVEL-BOBBING LIQUID SOLVER
      // ======================================================================
      const sloshStiffness = 18.5;
      const sloshDamping = 1.38;

      // Active rolling wave surge + stronger coupling to flight turns + hover agitation
      const rollingSurgeX =
        (Math.sin(elapsed * 2.15) * 1.25 + Math.cos(elapsed * 3.45) * 0.62) * motionScale +
        sloshState.hoverAgitation * Math.sin(elapsed * 8.4) * 3.2;
      const rollingSurgeZ =
        (Math.cos(elapsed * 1.88) * 1.15 + Math.sin(elapsed * 3.12) * 0.58) * motionScale +
        sloshState.hoverAgitation * Math.cos(elapsed * 7.8) * 3.0;

      const sloshAccX =
        -sloshStiffness * sloshState.sx -
        sloshDamping * sloshState.svx +
        rawAx * 0.78 +
        posState.vx * 0.32 +
        rollingSurgeX;
      const sloshAccZ =
        -sloshStiffness * 0.92 * sloshState.sz -
        sloshDamping * sloshState.svz +
        (rawAy * 0.45 - rawAx * 0.22) +
        posState.vy * 0.26 +
        rollingSurgeZ;

      // Split the spring step on longer frames to preserve the wave phase.
      const halfStep = dt * 0.5;
      sloshState.svx += sloshAccX * halfStep;
      sloshState.svz += sloshAccZ * halfStep;
      sloshState.sx += sloshState.svx * halfStep;
      sloshState.sz += sloshState.svz * halfStep;
      sloshState.svx += (sloshAccX - halfStep * (sloshStiffness * sloshState.svx + sloshDamping * sloshAccX)) * halfStep;
      sloshState.svz += (sloshAccZ - halfStep * (0.92 * sloshStiffness * sloshState.svz + sloshDamping * sloshAccZ)) * halfStep;
      sloshState.sx += sloshState.svx * halfStep;
      sloshState.sz += sloshState.svz * halfStep;

      const tiltMag = Math.hypot(sloshState.sx, sloshState.sz);
      if (tiltMag > 0.82) {
        const s = 0.82 / tiltMag;
        sloshState.sx *= s;
        sloshState.sz *= s;
        sloshState.svx *= 0.86;
        sloshState.svz *= 0.86;
      }

      // Dynamic level oscillation (vertical sloshing & bubbling surge)
      sloshState.fillHeight =
        BASE_FILL_HEIGHT +
        (Math.sin(elapsed * 2.65) * 0.036 * motionScale +
          Math.cos(elapsed * 4.3) * 0.016 * motionScale +
          sloshState.hoverAgitation * Math.sin(elapsed * 7.6) * 0.032) *
          LIQ_RADIUS;

      coreUniforms.uFillHeight.value = sloshState.fillHeight;
      liquidBackMat.uniforms.uFillHeight.value = sloshState.fillHeight;
      liquidFrontMat.uniforms.uFillHeight.value = sloshState.fillHeight;
      meniscusUniforms.uFillHeight.value = sloshState.fillHeight;

      sharedLiquidNormal.set(sloshState.sx, 1.0, sloshState.sz).normalize();
      if (Math.abs(sharedLiquidNormal.z) < 0.9) {
        sharedTangentU.crossVectors(sharedLiquidNormal, refForward).normalize();
      } else {
        sharedTangentU.crossVectors(worldUp, sharedLiquidNormal).normalize();
      }
      if (sharedTangentU.lengthSq() < 0.001) sharedTangentU.copy(refRight);
      sharedTangentV.crossVectors(sharedLiquidNormal, sharedTangentU).normalize();

      const targetEnergy = THREE.MathUtils.clamp(
        0.28 +
          Math.hypot(sloshState.svx, sloshState.svz) * 0.34 +
          tiltMag * 0.72 +
          wallBounceImpulse * 0.35 +
          sloshState.hoverAgitation * 0.55,
        0.24,
        1.45,
      );
      sloshState.energy += (targetEnergy - sloshState.energy) * (1 - Math.exp(-5.5 * dt));

      for (let s = 0; s < 4; s++) {
        sharedSplashes[s].z += dt;
      }

      liquidBackMat.uniforms.uSloshEnergy.value = sloshState.energy;
      liquidFrontMat.uniforms.uSloshEnergy.value = sloshState.energy;
      meniscusUniforms.uSloshEnergy.value = sloshState.energy;

      liquidBackMat.uniforms.uHoverAgitation.value = sloshState.hoverAgitation;
      liquidFrontMat.uniforms.uHoverAgitation.value = sloshState.hoverAgitation;
      meniscusUniforms.uHoverAgitation.value = sloshState.hoverAgitation;

      // ======================================================================
      // E. SUBMERGED RISING BUBBLES + TRUE 3D FLYING, WALL-BOUNCING & SLIDING DROPLETS
      // ======================================================================
      if (wallBounceImpulse > 0.35) {
        triggerSplashEruption(isMobile ? 2 : 5, 1.25 + wallBounceImpulse * 0.45, undefined, undefined, false);
      } else if (accelMag > 4.2 && Math.random() < 0.38) {
        triggerSplashEruption(1, 1.08 + sloshState.energy * 0.35, undefined, undefined, Math.random() < 0.35);
      }

      splashSpawnTimer += dt * (1.4 + sloshState.energy * 2.8 + sloshState.hoverAgitation * 3.5);
      if (splashSpawnTimer > (isMobile ? 0.22 : 0.10)) {
        splashSpawnTimer = 0;
        const fromRing = Math.random() < 0.28 + sloshState.hoverAgitation * 0.25;
        triggerSplashEruption(1, 0.96 + sloshState.energy * 0.45 + sloshState.hoverAgitation * 0.35, undefined, undefined, fromRing);
      }

      const maxBubbleBowlR = LIQ_RADIUS * 0.90;
      const minCoreClearR = ORB_RADIUS * 0.60;
      const gravity = -3.15 * ORB_RADIUS * motionScale;

      for (let i = 0; i < TOTAL_PARTICLES; i++) {
        const p = particles[i];
        const maxInnerShellR = ORB_RADIUS * 0.93 - 2.26 * p.baseRadius;
        p.age += dt;

        if (p.role === 'bubble') {
          const riseBoost = 1.0 + sloshState.hoverAgitation * 1.15 + sloshState.energy * 0.35;
          const wobbleFreq = 6.8 + (i % 4) * 1.3;
          p.vx =
            Math.cos(elapsed * wobbleFreq + p.phase) * 0.26 * ORB_RADIUS +
            sharedLiquidNormal.x * 0.32 * ORB_RADIUS;
          p.vz =
            Math.sin(elapsed * (wobbleFreq * 0.92) + p.phase) * 0.26 * ORB_RADIUS +
            sharedLiquidNormal.z * 0.32 * ORB_RADIUS;
          p.vy = (0.58 + ((i * 7) % 5) * 0.12) * ORB_RADIUS * riseBoost * motionScale;

          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;

          const dist = Math.hypot(p.x, p.y, p.z);
          if (dist > maxBubbleBowlR && dist > 0.0001) {
            const s = maxBubbleBowlR / dist;
            p.x *= s;
            p.y *= s;
            p.z *= s;
          }
          if (dist < minCoreClearR * 0.86 && dist > 0.0001) {
            const s = (minCoreClearR * 0.86) / dist;
            p.x *= s;
            p.z *= s;
          }

          const signedH =
            p.x * sharedLiquidNormal.x +
            p.y * sharedLiquidNormal.y +
            p.z * sharedLiquidNormal.z -
            sloshState.fillHeight;

          if (signedH >= -0.012 * ORB_RADIUS) {
            recordSplashRipple(p.x, p.y, p.z, 0.018 + sloshState.energy * 0.014 + sloshState.hoverAgitation * 0.016);
            if (Math.random() < 0.45 + sloshState.hoverAgitation * 0.35) {
              triggerSplashEruption(1, 0.98 + sloshState.hoverAgitation * 0.42, p.x, p.z, false);
            }
            spawnBottomBubble(p, false);
          }

          const depthProgress = THREE.MathUtils.clamp((p.y + LIQ_RADIUS) / LIQ_RADIUS, 0.2, 1.35);
          const wobble = 1.0 + 0.14 * Math.sin(elapsed * 11.0 + p.phase);
          const rNow = p.baseRadius * depthProgress * (1.0 + sloshState.hoverAgitation * 0.22);
          dummyObj.position.set(p.x, p.y, p.z);
          dummyObj.quaternion.identity();
          dummyObj.scale.set(rNow * wobble, rNow / wobble, rNow * wobble);
          dummyObj.updateMatrix();
          dropletInstanced.setMatrixAt(i, dummyObj.matrix);
          continue;
        }

        // Dynamic Airborne & Wall-Sliding Droplet Physics
        if (p.mode === 'wall-slide') {
          // Cling & glide smoothly down the curved inner glass sphere under gravity
          const dist = Math.hypot(p.x, p.y, p.z) || 1;
          const nx = p.x / dist;
          const ny = p.y / dist;
          const nz = p.z / dist;

          // Project gravity & inertia onto the tangent plane of the glass wall
          const gDotN = gravity * ny;
          const tx = -gDotN * nx - rawAx * 0.35;
          const ty = gravity * 0.72 - gDotN * ny - rawAy * 0.35;
          const tz = -gDotN * nz;

          p.vx = (p.vx + tx * dt) * Math.exp(-2.8 * dt);
          p.vy = (p.vy + ty * dt) * Math.exp(-2.8 * dt);
          p.vz = (p.vz + tz * dt) * Math.exp(-2.8 * dt);

          // Remove any normal velocity component so it slides cleanly on the inner surface
          const vDotN = p.vx * nx + p.vy * ny + p.vz * nz;
          p.vx -= vDotN * nx;
          p.vy -= vDotN * ny;
          p.vz -= vDotN * nz;

          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;

          const newDist = Math.hypot(p.x, p.y, p.z) || 1;
          p.x = (p.x / newDist) * maxInnerShellR;
          p.y = (p.y / newDist) * maxInnerShellR;
          p.z = (p.z / newDist) * maxInnerShellR;

          // Detach back into airborne flight if shaken violently by orb turn/hover
          if (accelMag > 7.5 && Math.random() < 0.08) {
            p.mode = 'airborne';
            p.vx -= nx * 0.6 * ORB_RADIUS;
            p.vy -= ny * 0.4 * ORB_RADIUS;
            p.vz -= nz * 0.6 * ORB_RADIUS;
          }
        } else {
          // Airborne: gravity + orb inertia + gentle 3D internal vortex swirl + light drag
          const swirlStrength = 0.75 + sloshState.energy * 0.85 + sloshState.hoverAgitation * 0.9;
          const vortexX = -p.z * swirlStrength;
          const vortexZ = p.x * swirlStrength;

          p.vx += (-rawAx * 0.62 + vortexX - p.vx * 0.38) * dt;
          p.vy += (gravity - rawAy * 0.62 - p.vy * 0.32) * dt;
          p.vz += (vortexZ - p.vz * 0.38) * dt;

          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;

          // Inner glass wall collision: bounce inward or transition to curved wall-slide!
          const distCenter = Math.hypot(p.x, p.y, p.z);
          if (distCenter > maxInnerShellR && distCenter > 0.0001) {
            const nx = p.x / distCenter;
            const ny = p.y / distCenter;
            const nz = p.z / distCenter;
            p.x = nx * maxInnerShellR;
            p.y = ny * maxInnerShellR;
            p.z = nz * maxInnerShellR;

            const vDotN = p.vx * nx + p.vy * ny + p.vz * nz;
            if (vDotN > 0) {
              if (vDotN < 0.48 * ORB_RADIUS && ny > -0.1) {
                // Grazing contact: droplet adheres briefly and slides down the glass curve
                p.mode = 'wall-slide';
                p.vx -= vDotN * nx;
                p.vy -= vDotN * ny;
                p.vz -= vDotN * nz;
              } else {
                // Energetic bounce off the inner glass wall (restitution ~ 0.60)
                p.vx -= 1.60 * vDotN * nx;
                p.vy -= 1.60 * vDotN * ny;
                p.vz -= 1.60 * vDotN * nz;
              }
            }
          }

          // Central sculpted core & rotating gimbal ring collision (deflect + spin transfer!)
          if (distCenter < minCoreClearR && distCenter > 0.0001) {
            const nx = p.x / distCenter;
            const ny = p.y / distCenter;
            const nz = p.z / distCenter;
            p.x = nx * minCoreClearR;
            p.y = ny * minCoreClearR;
            p.z = nz * minCoreClearR;

            const vDotN = p.vx * nx + p.vy * ny + p.vz * nz;
            if (vDotN < 0) {
              p.vx -= 1.68 * vDotN * nx;
              p.vy -= 1.68 * vDotN * ny;
              p.vz -= 1.68 * vDotN * nz;
              // Tangential spin kick from rotating core/ring
              p.vx += -nz * 0.42 * ORB_RADIUS;
              p.vz += nx * 0.42 * ORB_RADIUS;
            }
          }
        }

        // Interaction with lower sloshing liquid layer -> splash ripple + re-ejection
        const signedH =
          p.x * sharedLiquidNormal.x +
          p.y * sharedLiquidNormal.y +
          p.z * sharedLiquidNormal.z -
          sloshState.fillHeight;

        if (signedH < -0.018 * ORB_RADIUS || p.age > p.maxLife) {
          const impactSpeed = Math.hypot(p.vx, p.vy, p.vz);
          if (signedH < -0.018 * ORB_RADIUS && impactSpeed > 0.35 * ORB_RADIUS) {
            recordSplashRipple(
              p.x,
              p.y,
              p.z,
              0.016 + Math.min(0.032, impactSpeed * 0.012) + sloshState.energy * 0.012,
            );
          }
          spawnDropletFromSurface(
            p,
            0.88 + sloshState.energy * 0.52 + sloshState.hoverAgitation * 0.38,
            undefined,
            undefined,
            Math.random() < 0.22,
          );
        }

        const speed = Math.hypot(p.vx, p.vy, p.vz);
        const wobble = 1.0 + 0.10 * Math.sin(elapsed * 7.2 + p.phase);
        const stretch = THREE.MathUtils.clamp(1.0 + speed * 0.30, 1.0, 2.05) * wobble;
        const invSquash = 1.0 / Math.sqrt(stretch);

        dummyObj.position.set(p.x, p.y, p.z);
        if (speed > 0.05) {
          velVec.set(p.vx / speed, p.vy / speed, p.vz / speed);
          dummyObj.quaternion.setFromUnitVectors(upAxis, velVec);
        } else {
          dummyObj.quaternion.identity();
        }
        dummyObj.scale.set(
          p.baseRadius * invSquash,
          p.baseRadius * stretch,
          p.baseRadius * invSquash,
        );
        dummyObj.updateMatrix();
        dropletInstanced.setMatrixAt(i, dummyObj.matrix);
      }
      dropletInstanced.instanceMatrix.needsUpdate = true;

      // ======================================================================
      // F. BOUNDED ELASTIC SHELL DENTING & SMOOTH SEAMLESS NORMALS
      // ======================================================================
      if (deform && (hasExactOrbHit || shellMoving)) {
        const { geometry, vertToNode, nodeCount, restPos, restNorm, disp, vel } = deform;
        const posAttr = geometry.attributes.position as THREE.BufferAttribute;
        const dentRadius = ORB_RADIUS * 0.62;
        // Max dent stays strictly outside LIQ_RADIUS (0.925 * R) so shell never clips liquid!
        const dentDepth = ORB_RADIUS * 0.056;
        const springK = 145.0;
        const springDamp = 14.5;
        let anyActive = false;

        for (let n = 0; n < nodeCount; n++) {
          const n3 = n * 3;
          const rx = restPos[n3];
          const ry = restPos[n3 + 1];
          const rz = restPos[n3 + 2];

          let targetDisp = 0;
          if (hasExactOrbHit) {
            const dx = rx - localHit.x;
            const dy = ry - localHit.y;
            const dz = rz - localHit.z;
            const distSq = dx * dx + dy * dy + dz * dz;
            if (distSq < dentRadius * dentRadius) {
              const normDist = Math.sqrt(distSq) / dentRadius;
              const centerProfile = 1 - normDist * normDist;
              const smoothCore = centerProfile * centerProfile;
              // Soft outer rim bulge balances the central cushion dent visually
              const rimRing = Math.exp(-Math.pow((normDist - 0.78) / 0.22, 2)) * 0.26
                * (1 - THREE.MathUtils.smoothstep(normDist, 0.8, 1));
              targetDisp = -dentDepth * smoothCore + dentDepth * rimRing;
            }
          }

          const currentDisp = disp[n];
          const currentVel = vel[n];

          if (Math.abs(targetDisp - currentDisp) > 0.00008 || Math.abs(currentVel) > 0.00008) {
            const force = (targetDisp - currentDisp) * springK - currentVel * springDamp;
            const nextVel = currentVel + force * dt;
            const nextDisp = THREE.MathUtils.clamp(
              currentDisp + nextVel * dt,
              -ORB_RADIUS * 0.059,
              ORB_RADIUS * 0.032,
            );
            vel[n] = nextVel;
            disp[n] = nextDisp;
            anyActive = true;
          } else if (currentDisp !== Math.fround(targetDisp)) {
            vel[n] = 0;
            disp[n] = targetDisp;
            anyActive = true;
          }
        }

        shellMoving = anyActive;
        if (anyActive) {
          for (let v = 0; v < posAttr.count; v++) {
            const n = vertToNode[v];
            const n3 = n * 3;
            const d = disp[n];
            posAttr.setXYZ(
              v,
              restPos[n3] + restNorm[n3] * d,
              restPos[n3 + 1] + restNorm[n3 + 1] * d,
              restPos[n3 + 2] + restNorm[n3 + 2] * d,
            );
          }
          posAttr.needsUpdate = true;
          geometry.computeVertexNormals();

          // Average normals across welded seam vertices so UV seams stay completely invisible
          const normAttr = geometry.attributes.normal as THREE.BufferAttribute;
          const { normSum } = deform;
          normSum.fill(0);
          for (let v = 0; v < normAttr.count; v++) {
            const n3 = vertToNode[v] * 3;
            normSum[n3] += normAttr.getX(v);
            normSum[n3 + 1] += normAttr.getY(v);
            normSum[n3 + 2] += normAttr.getZ(v);
          }
          for (let v = 0; v < normAttr.count; v++) {
            const n3 = vertToNode[v] * 3;
            const nx = normSum[n3];
            const ny = normSum[n3 + 1];
            const nz = normSum[n3 + 2];
            const nLen = Math.hypot(nx, ny, nz) || 1;
            normAttr.setXYZ(v, nx / nLen, ny / nLen, nz / nLen);
          }
          normAttr.needsUpdate = true;
        }
      }

      if (now - lastSyncAt > 1200) {
        lastSyncAt = now;
        saveCurrentOrbState();
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        saveCurrentOrbState();
        cancelAnimationFrame(rafId);
      } else {
        lastTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      saveCurrentOrbState();
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('social-buddy-mood', onMoodEvent);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('beforeunload', saveCurrentOrbState);
      window.removeEventListener('pagehide', saveCurrentOrbState);
      reducedMotionQuery.removeEventListener('change', onMotionChange);
      syncOrbNowRef.current = null;
      themeUpdaterRef.current = null;

      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
      dropletInstanced.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
    />
  );
}
