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
  rotX: number;
  rotY: number;
  rotZ: number;
  colorPhase: number;
  sloshX?: number;
  sloshZ?: number;
}

const ORB_STORAGE_KEY = 'social-buddy-orb-state-v3';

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
      const vx = typeof parsed.vx === 'number' && Number.isFinite(parsed.vx) ? parsed.vx : 0.42;
      const vy = typeof parsed.vy === 'number' && Number.isFinite(parsed.vy) ? parsed.vy : 0.28;
      return {
        normX: Math.max(-0.88, Math.min(0.88, parsed.normX)),
        normY: Math.max(-0.88, Math.min(0.88, parsed.normY)),
        vx: Math.hypot(vx, vy) < 0.08 ? 0.36 : vx,
        vy: Math.hypot(vx, vy) < 0.08 ? 0.24 : vy,
        rotX: typeof parsed.rotX === 'number' && Number.isFinite(parsed.rotX) ? parsed.rotX : 0.2,
        rotY: typeof parsed.rotY === 'number' && Number.isFinite(parsed.rotY) ? parsed.rotY : 0.4,
        rotZ: typeof parsed.rotZ === 'number' && Number.isFinite(parsed.rotZ) ? parsed.rotZ : 0,
        colorPhase: typeof parsed.colorPhase === 'number' && Number.isFinite(parsed.colorPhase) ? parsed.colorPhase : 0,
        sloshX: typeof parsed.sloshX === 'number' && Number.isFinite(parsed.sloshX) ? parsed.sloshX : 0,
        sloshZ: typeof parsed.sloshZ === 'number' && Number.isFinite(parsed.sloshZ) ? parsed.sloshZ : 0,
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

// Polar disk geometry for the free upper liquid meniscus & wave surface
function buildMeniscusDiskGeometry(radialSteps: number, angularSteps: number): THREE.BufferGeometry {
  const positions: number[] = [0, 0, 0];
  const uvs: number[] = [0, 0];
  const indices: number[] = [];

  for (let rIdx = 1; rIdx <= radialSteps; rIdx++) {
    // Cluster radial rings slightly denser near outer meniscus edge (r -> 1)
    const t = rIdx / radialSteps;
    const r = Math.pow(t, 0.82) * 1.03;
    for (let aIdx = 0; aIdx < angularSteps; aIdx++) {
      const ang = (aIdx / angularSteps) * Math.PI * 2;
      const x = Math.cos(ang) * r;
      const y = Math.sin(ang) * r;
      positions.push(x, y, 0);
      uvs.push(r, ang / (Math.PI * 2));
    }
  }

  // Center fan
  for (let aIdx = 0; aIdx < angularSteps; aIdx++) {
    const nextA = (aIdx + 1) % angularSteps;
    indices.push(0, 1 + aIdx, 1 + nextA);
  }

  // Concentric quads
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
    vec2 parallaxUv = uv + (uPointer * 0.016);

    float r1 = auroraRibbon(parallaxUv, 0.4, 0.14, 0.34, 0.68);
    float r2 = auroraRibbon(parallaxUv, 2.1, -0.11, 0.28, 0.56);
    float r3 = auroraRibbon(parallaxUv, 4.3, 0.09, 0.24, 0.76);

    vec3 darkBg = vec3(0.047, 0.059, 0.082);
    vec3 lightBg = vec3(0.953, 0.961, 0.973);

    vec3 cCobalt = vec3(0.16, 0.39, 0.88);
    vec3 cTeal = vec3(0.08, 0.66, 0.62);
    vec3 cMint = vec3(0.22, 0.74, 0.58);

    vec3 auroraDark = r1 * cCobalt * 0.40 + r2 * cTeal * 0.34 + r3 * cMint * 0.22;
    vec3 auroraLight = r1 * vec3(0.42, 0.62, 0.95) * 0.18 + r2 * vec3(0.35, 0.78, 0.76) * 0.16 + r3 * vec3(0.55, 0.80, 0.92) * 0.12;

    float vignette = 1.0 - smoothstep(0.35, 1.15, length(aspectUv));
    vec3 colDark = darkBg + auroraDark * (0.65 + 0.35 * vignette);
    vec3 colLight = lightBg - (vec3(0.13, 0.09, 0.03) * (r1 * 0.35 + r2 * 0.35)) + auroraLight * 0.3;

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

  // Procedural techno-glyph micro-engraving pattern
  float microEngraving(vec3 p) {
    vec3 n = normalize(p + vec3(1e-5));
    float theta = atan(n.z, n.x);
    float phi = asin(clamp(n.y, -1.0, 1.0));
    float rings = cos(phi * 34.0);
    float ticks = cos(theta * 24.0 + step(0.0, sin(phi * 12.0)) * 1.57);
    float circuit = smoothstep(0.72, 0.92, rings * ticks);
    float fineNoise = noise3(p * 18.0);
    return circuit * 0.65 + fineNoise * 0.35;
  }

  void main() {
    float engrave = microEngraving(vLocalPos * 2.4);
    // Screen-space derivative bump mapping for crisp metallic relief edges
    vec3 dpdx = dFdx(vOrbPos);
    vec3 dpdy = dFdy(vOrbPos);
    float dhdx = dFdx(engrave);
    float dhdy = dFdy(engrave);
    vec3 bumpOffset = (dhdx * cross(vNormal, dpdy) + dhdy * cross(dpdx, vNormal)) * 0.16;
    vec3 N = normalize(vNormal + bumpOffset);
    vec3 V = normalize(vViewDir);

    float reliefHeight = vUv.x;
    float glyphMask = clamp(vUv.y + smoothstep(0.62, 0.88, engrave) * 0.45, 0.0, 1.0);

    // Rich reference palette: deep cobalt sapphire, iridescent turquoise, luminous golden-amber
    vec3 deepCobalt = vec3(0.04, 0.16, 0.48);
    vec3 royalBlue  = vec3(0.09, 0.36, 0.82);
    vec3 turquoise  = vec3(0.04, 0.78, 0.82);
    vec3 emerald    = vec3(0.08, 0.82, 0.60);
    vec3 goldAmber  = vec3(0.98, 0.74, 0.18);
    vec3 brightGold = vec3(1.00, 0.90, 0.48);

    float iridShift = clamp(dot(N, V), 0.0, 1.0);
    vec3 armorBase = mix(turquoise, deepCobalt, pow(iridShift, 0.75));
    armorBase = mix(armorBase, royalBlue, smoothstep(0.42, 0.72, reliefHeight));

    // Golden-amber & cyan glowing glyph conduits inside carved channels
    float pulse = 0.72 + 0.28 * sin(uTime * 2.4 + vLocalPos.y * 9.0 + vLocalPos.x * 7.0);
    vec3 grooveColor = mix(turquoise, goldAmber, smoothstep(0.32, 0.78, glyphMask));
    vec3 baseAlbedo = mix(armorBase, grooveColor, glyphMask * 0.85);

    if (uMood > 0.15) {
      baseAlbedo = mix(baseAlbedo, emerald, clamp(uMood, 0.0, 1.0) * 0.35);
    } else if (uMood < -0.15) {
      baseAlbedo = mix(baseAlbedo, vec3(0.95, 0.32, 0.28), clamp(-uMood, 0.0, 1.0) * 0.35);
    }

    // Studio 3-point metallic lighting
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

    // Underwater caustics & refraction tint when submerged below sloshing liquid plane
    float signedSubmerge = dot(vOrbPos, uLiquidNormal) - uFillHeight;
    if (signedSubmerge < 0.0) {
      float depthFactor = clamp(-signedSubmerge * 4.5, 0.0, 1.0);
      float cWave1 = sin(vOrbPos.x * 26.0 + uTime * 4.2 + sin(vOrbPos.z * 19.0 - uTime * 3.1));
      float cWave2 = cos(vOrbPos.z * 24.0 - uTime * 3.7 + cos(vOrbPos.x * 21.0 + uTime * 2.9));
      float caustic = pow(clamp(cWave1 * cWave2 * 0.5 + 0.5, 0.0, 1.0), 3.0);
      lit = mix(lit, lit * vec3(0.68, 0.96, 1.04) + turquoise * caustic * 0.52, depthFactor * 0.72);
    }

    lit *= mix(0.95, 1.08, uIsDark);
    gl_FragColor = vec4(lit, 1.0);
  }
`;

// ============================================================================
// 3. PARTIAL-FILL SLOSHING LIQUID BOWL & FREE MENISCUS WAVE SHADERS
// ============================================================================
const SHARED_WAVE_GLSL = `
  uniform float uTime;
  uniform float uLiqRadius;
  uniform float uFillHeight;
  uniform float uSloshEnergy;
  uniform vec3 uLiquidNormal;
  uniform vec3 uTangentU;
  uniform vec3 uTangentV;
  uniform vec2 uSplashCenter;
  uniform float uSplashAge;
  uniform float uSplashAmp;

  float evalLiquidWave(vec3 orbPos, out float outRNorm) {
    vec2 planeXY = vec2(dot(orbPos, uTangentU), dot(orbPos, uTangentV)) / max(0.001, uLiqRadius);
    float hRatio = clamp(uFillHeight / max(0.001, uLiqRadius), -0.95, 0.95);
    float sliceMaxR = sqrt(max(0.02, 1.0 - hRatio * hRatio));
    outRNorm = length(planeXY) / sliceMaxR;

    // Primary sloshing gravity waves + lively capillary ripples
    float amp = 0.012 + 0.062 * uSloshEnergy;
    float w1 = sin(planeXY.x * 4.8 + uTime * 3.9) * cos(planeXY.y * 3.9 - uTime * 3.2) * amp;
    float w2 = sin((planeXY.x * 8.4 - planeXY.y * 7.1) + uTime * 5.6) * (0.007 + 0.026 * uSloshEnergy);
    float w3 = cos((planeXY.x * 6.2 + planeXY.y * 9.3) - uTime * 4.7) * (0.005 + 0.018 * uSloshEnergy);

    // Concentric droplet splash rings
    float sDist = length(planeXY - uSplashCenter);
    float splash = sin(sDist * 24.0 - uSplashAge * 15.0)
      * exp(-sDist * 4.2)
      * exp(-uSplashAge * 2.6)
      * uSplashAmp;

    // Realistic upward capillary meniscus wetting the inner glass wall
    float meniscus = smoothstep(0.74, 1.0, clamp(outRNorm, 0.0, 1.08)) * (0.034 + 0.016 * uSloshEnergy);

    return (w1 + w2 + w3 + splash + meniscus) * uLiqRadius;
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

  void main() {
    float rNorm = 0.0;
    float waveH = evalLiquidWave(vOrbPos, rNorm);
    float surfaceDist = dot(vOrbPos, uLiquidNormal) - (uFillHeight + waveH);

    // Discard everything in the upper empty air chamber above the sloshing wave meniscus!
    if (surfaceDist > 0.0) {
      discard;
    }

    vec3 N = normalize(vNormal) * (uIsBackFace > 0.5 ? -1.0 : 1.0);
    vec3 V = normalize(vViewDir);
    float NdotV = abs(dot(N, V));
    float fresnel = pow(1.0 - clamp(NdotV, 0.0, 1.0), 2.5);

    // Depth below free surface drives Beer-Lambert absorption from bright turquoise/emerald to deep cobalt
    float depthNorm = clamp(-surfaceDist / (uLiqRadius * 0.82), 0.0, 1.0);

    vec3 surfaceAqua = vec3(0.06, 0.88, 0.84);
    vec3 midEmerald  = vec3(0.04, 0.68, 0.66);
    vec3 deepSapphire = vec3(0.05, 0.24, 0.68);
    vec3 goldenGlint = vec3(0.98, 0.78, 0.24);

    vec3 liqCol = mix(surfaceAqua, midEmerald, smoothstep(0.0, 0.45, depthNorm));
    liqCol = mix(liqCol, deepSapphire, smoothstep(0.38, 1.0, depthNorm));

    if (uMood > 0.15) {
      liqCol = mix(liqCol, vec3(0.08, 0.88, 0.56), clamp(uMood, 0.0, 1.0) * 0.35);
    } else if (uMood < -0.15) {
      liqCol = mix(liqCol, vec3(0.88, 0.24, 0.38), clamp(-uMood, 0.0, 1.0) * 0.35);
    }

    // Animated internal volumetric caustics
    float c1 = sin(vOrbPos.x * 19.0 + uTime * 3.4 + cos(vOrbPos.y * 15.0 - uTime * 2.6));
    float c2 = cos(vOrbPos.z * 17.0 - uTime * 3.1 + sin(vOrbPos.x * 14.0 + uTime * 2.3));
    float caustics = pow(clamp(c1 * c2 * 0.5 + 0.5, 0.0, 1.0), 3.2);

    // Bright capillary meniscus rim right where liquid meets the glass wall & air
    float meniscusBand = 1.0 - smoothstep(0.0, 0.052 * uLiqRadius, -surfaceDist);

    vec3 L1 = normalize(vec3(0.52, 0.78, 0.58));
    vec3 H1 = normalize(L1 + V);
    float spec = pow(max(0.0, dot(N, H1)), 64.0);

    vec3 col = liqCol * (0.78 + 0.28 * NdotV);
    col += mix(surfaceAqua, goldenGlint, 0.28) * caustics * (0.34 - 0.16 * depthNorm);
    col += mix(surfaceAqua, vec3(0.88, 0.99, 1.0), 0.55) * meniscusBand * 0.72;
    col += mix(surfaceAqua, vec3(1.0), 0.6) * fresnel * 0.48;
    col += vec3(0.95, 1.0, 1.0) * spec * (uIsBackFace > 0.5 ? 0.22 : 0.75);

    col *= mix(0.94, 1.06, uIsDark);

    float baseAlpha = uIsBackFace > 0.5
      ? mix(0.30, 0.52, depthNorm)
      : mix(0.42, 0.74, depthNorm * 0.7 + fresnel * 0.3);
    float alpha = clamp(baseAlpha + meniscusBand * 0.26 + spec * 0.35, 0.0, 0.92);

    gl_FragColor = vec4(col, alpha);
  }
`;

const MENISCUS_VERTEX_SHADER = `
  varying vec3 vOrbPos;
  varying vec3 vViewDir;
  varying float vWaveH;
  varying float vRNorm;

  uniform vec3 uOrbCenter;
  ${SHARED_WAVE_GLSL}

  void main() {
    float hRatio = clamp(uFillHeight / max(0.001, uLiqRadius), -0.95, 0.95);
    float sliceRadius = sqrt(max(0.02, 1.0 - hRatio * hRatio)) * uLiqRadius;

    vec3 baseOrbPos = uLiquidNormal * uFillHeight
      + (uTangentU * position.x + uTangentV * position.y) * sliceRadius;

    float rNorm = 0.0;
    float w = evalLiquidWave(baseOrbPos, rNorm);
    vec3 displacedOrbPos = baseOrbPos + uLiquidNormal * w;

    vOrbPos = displacedOrbPos;
    vWaveH = w;
    vRNorm = rNorm;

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
  varying float vWaveH;
  varying float vRNorm;

  uniform float uTime;
  uniform float uLiqRadius;
  uniform float uIsDark;
  uniform float uMood;
  uniform float uSloshEnergy;

  void main() {
    // Clip cleanly to the inner glass sphere radius
    if (length(vOrbPos) > uLiqRadius * 1.004) {
      discard;
    }

    // Exact wave surface normal from screen-space derivatives of displaced 3D surface!
    vec3 dx = dFdx(vOrbPos);
    vec3 dy = dFdy(vOrbPos);
    vec3 worldN = normalize(cross(dx, dy));
    vec3 viewN = normalize((viewMatrix * vec4(worldN, 0.0)).xyz);
    if (!gl_FrontFacing) viewN = -viewN;

    vec3 V = normalize(vViewDir);
    float NdotV = abs(dot(viewN, V));
    float fresnel = pow(1.0 - clamp(NdotV, 0.0, 1.0), 2.4);

    vec3 crestCyan   = vec3(0.16, 0.95, 0.90);
    vec3 midTurquoise = vec3(0.05, 0.72, 0.78);
    vec3 troughBlue  = vec3(0.06, 0.34, 0.80);
    vec3 goldShimmer = vec3(0.99, 0.82, 0.30);

    float crestFactor = clamp(vWaveH / (0.045 * uLiqRadius) * 0.5 + 0.5, 0.0, 1.0);
    vec3 surfCol = mix(troughBlue, midTurquoise, smoothstep(0.0, 0.55, crestFactor));
    surfCol = mix(surfCol, crestCyan, smoothstep(0.5, 1.0, crestFactor));

    if (uMood > 0.15) {
      surfCol = mix(surfCol, vec3(0.10, 0.90, 0.58), clamp(uMood, 0.0, 1.0) * 0.35);
    } else if (uMood < -0.15) {
      surfCol = mix(surfCol, vec3(0.92, 0.28, 0.40), clamp(-uMood, 0.0, 1.0) * 0.35);
    }

    // Shimmering capillary interference & dual studio highlights on the free water surface
    vec3 L1 = normalize(vec3(0.48, 0.82, 0.55));
    vec3 L2 = normalize(vec3(-0.62, 0.45, 0.48));
    float spec1 = pow(max(0.0, dot(viewN, normalize(L1 + V))), 72.0);
    float spec2 = pow(max(0.0, dot(viewN, normalize(L2 + V))), 32.0);

    float edgeMeniscus = smoothstep(0.78, 0.99, vRNorm);
    float rippleFoam = smoothstep(0.72, 1.0, crestFactor) * (0.25 + 0.45 * uSloshEnergy);

    vec3 col = surfCol * (0.82 + 0.25 * NdotV);
    col += mix(crestCyan, goldShimmer, 0.35) * spec2 * 0.55;
    col += vec3(0.96, 1.0, 1.0) * spec1 * 1.15;
    col += vec3(0.72, 0.98, 1.0) * edgeMeniscus * 0.58;
    col += vec3(0.85, 1.0, 0.98) * rippleFoam;
    col += crestCyan * fresnel * 0.45;
    col *= mix(0.94, 1.06, uIsDark);

    float alpha = clamp(0.62 + fresnel * 0.24 + edgeMeniscus * 0.22 + spec1 * 0.4, 0.0, 0.95);
    gl_FragColor = vec4(col, alpha);
  }
`;

// ============================================================================
// 4. FLYING REFRACTIVE DROPLETS & METABALL CLUSTERS SHADER
// ============================================================================
const DROPLET_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalNormal;
  varying float vSeed;

  void main() {
    vLocalNormal = normal;
    #ifdef USE_INSTANCING
      vec4 worldPos = modelMatrix * instanceMatrix * vec4(position, 1.0);
      mat3 instMat3 = mat3(instanceMatrix);
      vec3 transformedNormal = normalMatrix * normalize(instMat3 * normal);
      vSeed = fract(instanceMatrix[3][0] * 17.3 + instanceMatrix[3][1] * 31.7);
    #else
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vec3 transformedNormal = normalMatrix * normal;
      vSeed = 0.5;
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
  varying vec3 vLocalNormal;
  varying float vSeed;

  uniform float uTime;
  uniform float uIsDark;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewDir);
    float NdotV = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - NdotV, 2.4);

    // Refractive internal caustic color across turquoise, emerald, cobalt & gold
    vec3 refrDir = refract(-V, N, 0.75);
    float swirl = 0.5 + 0.5 * sin(refrDir.x * 5.0 + refrDir.y * 4.0 + uTime * 2.8 + vSeed * 6.28);

    vec3 cAqua   = vec3(0.10, 0.94, 0.90);
    vec3 cCobalt = vec3(0.08, 0.42, 0.92);
    vec3 cGold   = vec3(1.00, 0.84, 0.34);

    vec3 bodyCol = mix(cCobalt, cAqua, swirl);
    bodyCol = mix(bodyCol, cGold, smoothstep(0.75, 1.0, swirl) * 0.48);

    vec3 L1 = normalize(vec3(0.52, 0.80, 0.60));
    vec3 L2 = normalize(vec3(-0.60, -0.45, 0.65));
    float specMain = pow(max(0.0, dot(N, normalize(L1 + V))), 90.0);
    float specBack = pow(max(0.0, dot(N, normalize(L2 + V))), 26.0);
    // Internal focused caustic hotspot opposite the light (water-drop lens effect!)
    float lensFocus = pow(max(0.0, dot(-N, L1)), 4.0) * (1.0 - fresnel);

    vec3 col = bodyCol * (0.55 + 0.45 * lensFocus);
    col += cAqua * lensFocus * 0.75;
    col += mix(cAqua, vec3(1.0), 0.65) * fresnel * 0.85;
    col += cGold * specBack * 0.42;
    col += vec3(1.0) * specMain * 1.45;
    col *= mix(0.95, 1.08, uIsDark);

    // Clear liquid drop center + crisp luminous Fresnel rim & specular glint
    float alpha = clamp(0.38 + fresnel * 0.54 + specMain * 0.65 + lensFocus * 0.22, 0.0, 0.96);
    gl_FragColor = vec4(col, alpha);
  }
`;

// ============================================================================
// 5. THICK OPTICAL BOROSILICATE GLASS SHELL SHADER (NO CLOUDY GREY FILL!)
// ============================================================================
const GLASS_SHELL_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  varying float vDentAmount;

  uniform float uOrbRadius;

  void main() {
    vLocalPos = position;
    // Detect elastic cursor dent depth from deviation below rest radius
    float rDiff = clamp((uOrbRadius - length(position)) / max(0.001, uOrbRadius * 0.25), 0.0, 1.0);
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
      // Subtle internal back-wall reflection & inner wall thickness band
      float innerRim = pow(1.0 - NdotV, 3.6);
      vec3 backCol = mix(vec3(0.12, 0.65, 0.85), vec3(0.45, 0.85, 1.0), innerRim);
      float backAlpha = innerRim * mix(0.14, 0.22, uIsDark);
      gl_FragColor = vec4(backCol, backAlpha);
      return;
    }

    // Thick optical glass signature:
    // 1) Ultra-clear center (alpha ~ 0.025) so core, air pocket, water & droplets are 100% crisp!
    // 2) Double optical rim at grazing angles: inner dark/cyan refraction ring + outer bright Fresnel edge
    float rimOuter = pow(1.0 - NdotV, 4.4);
    float rimMid   = smoothstep(0.46, 0.14, NdotV) * smoothstep(0.03, 0.16, NdotV);
    float wallBand = pow(1.0 - NdotV, 2.2) * 0.22;

    // Chromatic dispersion tint along the thick glass bevel
    vec3 dispColor = vec3(
      pow(1.0 - NdotV, 3.6) * 0.72,
      pow(1.0 - NdotV, 4.1) * 0.96,
      pow(1.0 - NdotV, 4.7) * 1.12
    );

    // Studio curved softbox window reflection (top-left) & warm secondary rim bounce (bottom-right)
    vec3 R = reflect(-V, N);
    vec3 studioKeyDir = normalize(vec3(-0.48, 0.68, 0.55));
    float softboxDot = max(0.0, dot(R, studioKeyDir));
    // Crisp softbox window edge with subtle curved pane bar
    float windowHighlight = smoothstep(0.84, 0.93, softboxDot) * (0.85 + 0.15 * sin(R.x * 18.0));
    float pinpointSpec = pow(max(0.0, dot(N, normalize(vec3(0.52, 0.78, 0.62) + V))), 140.0);

    vec3 warmBounceDir = normalize(vec3(0.58, -0.64, 0.50));
    float warmSpec = pow(max(0.0, dot(R, warmBounceDir)), 22.0);

    vec3 cyanEdge = mix(vec3(0.22, 0.82, 0.96), vec3(0.86, 0.97, 1.0), rimOuter);
    vec3 dentGlow = vec3(0.20, 0.94, 0.88) * vDentAmount * 0.65;

    vec3 glassCol = cyanEdge * (rimOuter * 1.15 + rimMid * 0.42 + wallBand);
    glassCol += dispColor * 0.35;
    glassCol += vec3(0.96, 0.99, 1.0) * (windowHighlight * 0.78 + pinpointSpec * 1.35);
    glassCol += vec3(1.0, 0.82, 0.44) * warmSpec * 0.36;
    glassCol += dentGlow;

    // In light mode, add a razor-thin dark-cobalt optical contour right at the silhouette so glass pops against pale backgrounds!
    float lightModeContour = (1.0 - uIsDark) * smoothstep(0.28, 0.04, NdotV) * 0.36;
    glassCol = mix(glassCol, vec3(0.08, 0.32, 0.58), lightModeContour * (1.0 - windowHighlight));

    float alpha = 0.025
      + rimOuter * 0.78
      + rimMid * 0.24
      + lightModeContour * 0.45
      + windowHighlight * 0.58
      + pinpointSpec * 0.85
      + warmSpec * 0.20
      + vDentAmount * 0.28;

    gl_FragColor = vec4(glassCol, clamp(alpha, 0.0, 0.96));
  }
`;

interface DropletState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  baseRadius: number;
  phase: number;
  isCluster: boolean;
  clusterAnchor: number;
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

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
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

    // 2. Orb Root Group (World-aligned so gravity always pulls liquid to -Y!)
    const orbGroup = new THREE.Group();
    const coreRig = new THREE.Group();
    orbGroup.add(coreRig);

    const initialBounds = getWorldBounds();
    const ORB_RADIUS = isMobile ? 0.68 : 0.94;
    const LIQ_RADIUS = ORB_RADIUS * 0.925;
    // Partial liquid fill (~38% of lower volume — leaves upper ~62% crystal-clear air chamber!)
    const FILL_HEIGHT = -0.18 * LIQ_RADIUS;

    const savedState = readPersistedOrb();
    const posState = {
      x: savedState ? savedState.normX * initialBounds.halfW : initialBounds.halfW * 0.42,
      y: savedState ? savedState.normY * initialBounds.halfH : 0.14,
      vx: savedState ? savedState.vx : 0.42,
      vy: savedState ? savedState.vy : 0.26,
      colorPhase: savedState ? savedState.colorPhase : 0,
    };

    orbGroup.position.set(posState.x, posState.y, 0);
    if (savedState) {
      coreRig.rotation.set(savedState.rotX, savedState.rotY, savedState.rotZ);
    } else {
      coreRig.rotation.set(0.22, 0.45, 0.08);
    }
    scene.add(orbGroup);

    // Shared reactive uniforms across Core, Liquid Bowl, Meniscus & Glass Shell
    const sharedOrbCenter = new THREE.Vector3(posState.x, posState.y, 0);
    const sharedLiquidNormal = new THREE.Vector3(0, 1, 0);
    const sharedTangentU = new THREE.Vector3(1, 0, 0);
    const sharedTangentV = new THREE.Vector3(0, 0, 1);
    const sharedSplashCenter = new THREE.Vector2(0, 0);

    const sloshState = {
      sx: savedState?.sloshX ?? 0.06,
      sz: savedState?.sloshZ ?? 0.03,
      svx: 0,
      svz: 0,
      energy: 0.18,
      splashAge: 10,
      splashAmp: 0,
    };

    // 3. Sculpted Core & Segmented Mechanical Ring Material (renderOrder = 1, opaque)
    const coreUniforms = {
      uTime: { value: posState.colorPhase },
      uMood: { value: 0 },
      uIsDark: { value: darkModeRef.current ? 1.0 : 0.0 },
      uOrbCenter: { value: sharedOrbCenter },
      uLiquidNormal: { value: sharedLiquidNormal },
      uFillHeight: { value: FILL_HEIGHT },
    };
    const coreMaterial = new THREE.ShaderMaterial({
      vertexShader: CORE_VERTEX_SHADER,
      fragmentShader: CORE_FRAGMENT_SHADER,
      uniforms: coreUniforms,
      transparent: false,
      depthWrite: true,
      depthTest: true,
    });

    // 4. Partial-Fill Sloshing Liquid Materials (Back bowl = 3, Wavy Meniscus = 4, Front bowl = 5)
    const makeLiquidBowlMat = (isBackFace: boolean) =>
      new THREE.ShaderMaterial({
        vertexShader: LIQUID_BOWL_VERTEX_SHADER,
        fragmentShader: LIQUID_BOWL_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uIsDark: { value: darkModeRef.current ? 1.0 : 0.0 },
          uMood: { value: 0 },
          uIsBackFace: { value: isBackFace ? 1.0 : 0.0 },
          uOrbCenter: { value: sharedOrbCenter },
          uLiqRadius: { value: LIQ_RADIUS },
          uFillHeight: { value: FILL_HEIGHT },
          uSloshEnergy: { value: 0.15 },
          uLiquidNormal: { value: sharedLiquidNormal },
          uTangentU: { value: sharedTangentU },
          uTangentV: { value: sharedTangentV },
          uSplashCenter: { value: sharedSplashCenter },
          uSplashAge: { value: 10.0 },
          uSplashAmp: { value: 0.0 },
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
      uIsDark: { value: darkModeRef.current ? 1.0 : 0.0 },
      uMood: { value: 0 },
      uOrbCenter: { value: sharedOrbCenter },
      uLiqRadius: { value: LIQ_RADIUS },
      uFillHeight: { value: FILL_HEIGHT },
      uSloshEnergy: { value: 0.15 },
      uLiquidNormal: { value: sharedLiquidNormal },
      uTangentU: { value: sharedTangentU },
      uTangentV: { value: sharedTangentV },
      uSplashCenter: { value: sharedSplashCenter },
      uSplashAge: { value: 10.0 },
      uSplashAmp: { value: 0.0 },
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

    // 5. Flying Refractive Droplets & Metaballs Material (renderOrder = 6)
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

    // 6. Thick Optical Borosilicate Glass Shell Materials (Back = 2, Front = 7)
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
      restPos: Float32Array;
      restNorm: Float32Array;
      disp: Float32Array;
      vel: Float32Array;
    }

    let deform: DeformBuffers | null = null;

    const bindDeformableShell = (geo: THREE.BufferGeometry) => {
      const posAttr = geo.attributes.position as THREE.BufferAttribute;
      let normAttr = geo.attributes.normal as THREE.BufferAttribute | undefined;
      if (!normAttr) {
        geo.computeVertexNormals();
        normAttr = geo.attributes.normal as THREE.BufferAttribute;
      }
      const count = posAttr.count;
      const restPos = new Float32Array(count * 3);
      const restNorm = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        restPos[i * 3] = posAttr.getX(i);
        restPos[i * 3 + 1] = posAttr.getY(i);
        restPos[i * 3 + 2] = posAttr.getZ(i);
        restNorm[i * 3] = normAttr.getX(i);
        restNorm[i * 3 + 1] = normAttr.getY(i);
        restNorm[i * 3 + 2] = normAttr.getZ(i);
      }
      deform = {
        geometry: geo,
        restPos,
        restNorm,
        disp: new Float32Array(count),
        vel: new Float32Array(count),
      };
    };

    // Build initial / mobile meshes
    const fallbackShellGeo = new THREE.IcosahedronGeometry(ORB_RADIUS, isMobile ? 3 : 4);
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
    const meniscusDiskGeo = buildMeniscusDiskGeometry(isMobile ? 28 : 48, isMobile ? 48 : 84);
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
    innerRingMesh.renderOrder = 1;

    const outerGimbalMesh = new THREE.Mesh(fallbackGimbalGeo, coreMaterial);
    outerGimbalMesh.rotation.set(-0.88, 0.48, 0.25);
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

    // Initialize Dynamic Flying Droplets & Metaball Clusters inside upper air space
    const DROPLET_COUNT = isMobile ? 20 : 46;
    const dropletInstanced = new THREE.InstancedMesh(dropletBaseGeo, dropletMat, DROPLET_COUNT);
    dropletInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    dropletInstanced.frustumCulled = false;
    dropletInstanced.renderOrder = 6;

    const droplets: DropletState[] = [];
    const spawnDropletFromSurface = (d: DropletState, boost = 1.0) => {
      const angle = Math.random() * Math.PI * 2;
      const radial = (0.48 + Math.random() * 0.34) * LIQ_RADIUS;
      const dx = Math.cos(angle) * radial;
      const dz = Math.sin(angle) * radial;
      // Launch upward from the sloshing free surface into the upper empty chamber!
      const surfY =
        FILL_HEIGHT -
        (dx * sharedLiquidNormal.x + dz * sharedLiquidNormal.z) / Math.max(0.35, sharedLiquidNormal.y);
      d.x = dx;
      d.y = surfY + 0.03 * ORB_RADIUS;
      d.z = dz;
      const upSpeed = (0.85 + Math.random() * 1.35) * ORB_RADIUS * boost;
      d.vx = -Math.sin(angle) * 0.35 * ORB_RADIUS + (Math.random() - 0.5) * 0.55;
      d.vy = upSpeed;
      d.vz = Math.cos(angle) * 0.35 * ORB_RADIUS + (Math.random() - 0.5) * 0.55;
    };

    for (let i = 0; i < DROPLET_COUNT; i++) {
      const isCluster = i < (isMobile ? 7 : 16);
      const clusterAnchor = Math.floor(i / 3) * 3;
      const ang = (i / DROPLET_COUNT) * Math.PI * 2 * 2.4;
      const rOrbit = (0.56 + (i % 5) * 0.055) * ORB_RADIUS;
      const yInit = (0.04 + ((i * 37) % 100) / 100 * 0.66) * ORB_RADIUS;
      const baseRadius = isCluster
        ? ORB_RADIUS * (0.026 + (i % 3) * 0.011)
        : ORB_RADIUS * (0.016 + ((i * 19) % 10) * 0.0028);

      droplets.push({
        x: Math.cos(ang) * rOrbit * 0.72,
        y: yInit,
        z: Math.sin(ang) * rOrbit * 0.72,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.2) * 0.65,
        vz: (Math.random() - 0.5) * 0.45,
        baseRadius,
        phase: i * 1.37,
        isCluster,
        clusterAnchor,
      });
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

    // Pointer + Touch Tracking
    const pointerNdc = new THREE.Vector2(99, 99);
    const targetWorld = new THREE.Vector2(posState.x, posState.y);
    let pointerActive = false;
    let lastPointerMoveAt = 0;
    const raycaster = new THREE.Raycaster();
    const localHit = new THREE.Vector3();

    const saveCurrentOrbState = () => {
      const { halfW, halfH } = getWorldBounds();
      writePersistedOrb({
        normX: halfW > 0 ? posState.x / halfW : 0,
        normY: halfH > 0 ? posState.y / halfH : 0,
        vx: posState.vx,
        vy: posState.vy,
        rotX: coreRig.rotation.x,
        rotY: coreRig.rotation.y,
        rotZ: coreRig.rotation.z,
        colorPhase: posState.colorPhase,
        sloshX: sloshState.sx,
        sloshZ: sloshState.sz,
      });
    };
    syncOrbNowRef.current = saveCurrentOrbState;

    const updatePointerFromClient = (clientX: number, clientY: number) => {
      const nx = (clientX / window.innerWidth) * 2 - 1;
      const ny = -(clientY / window.innerHeight) * 2 + 1;
      pointerNdc.set(nx, ny);
      auroraUniforms.uPointer.value.set(nx, ny);

      const { halfW, halfH } = getWorldBounds();
      const margin = ORB_RADIUS * 1.12;
      targetWorld.set(
        THREE.MathUtils.clamp(nx * halfW, -halfW + margin, halfW - margin),
        THREE.MathUtils.clamp(ny * halfH, -halfH + margin, halfH - margin),
      );
      pointerActive = true;
      lastPointerMoveAt = performance.now();
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointerFromClient(e.clientX, e.clientY);
    };

    const onPointerLeave = () => {
      pointerActive = false;
      pointerNdc.set(99, 99);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updatePointerFromClient(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updatePointerFromClient(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const onTouchEnd = () => {
      pointerActive = false;
      pointerNdc.set(99, 99);
    };

    const onResize = () => {
      const mobileNow =
        window.innerWidth < 768 ||
        (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches);
      const nextDpr = Math.min(window.devicePixelRatio || 1, mobileNow ? 1.35 : 1.75);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      auroraUniforms.uResolution.value.set(window.innerWidth * nextDpr, window.innerHeight * nextDpr);
      auroraUniforms.uIsMobile.value = mobileNow ? 1.0 : 0.0;

      const { halfW, halfH } = getWorldBounds();
      posState.x = THREE.MathUtils.clamp(posState.x, -halfW + ORB_RADIUS, halfW - ORB_RADIUS);
      posState.y = THREE.MathUtils.clamp(posState.y, -halfH + ORB_RADIUS, halfH - ORB_RADIUS);
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      prefersReduced = e.matches;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('blur', onPointerLeave);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('beforeunload', saveCurrentOrbState);
    window.addEventListener('pagehide', saveCurrentOrbState);
    reducedMotionQuery.addEventListener('change', onMotionChange);

    // Scratch objects for zero-GC 60fps animation loop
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
    let fountainTimer = 0;

    const animate = (now: number) => {
      const dt = Math.min(0.033, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const motionScale = prefersReduced ? 0.3 : 1.0;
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
      // A. ORB FLIGHT & INERTIAL COASTING PHYSICS
      // ======================================================================
      const { halfW, halfH } = getWorldBounds();
      const boundX = Math.max(0.25, halfW - ORB_RADIUS * 1.12);
      const boundY = Math.max(0.25, halfH - ORB_RADIUS * 1.12);
      const pointerTracking = pointerActive && now - lastPointerMoveAt < 1800;

      const prevVx = posState.vx;
      const prevVy = posState.vy;

      if (pointerTracking) {
        const followStiffness = prefersReduced ? 4.5 : 8.4;
        const followDamping = 4.1;
        const ax = (targetWorld.x - posState.x) * followStiffness - posState.vx * followDamping;
        const ay = (targetWorld.y - posState.y) * followStiffness - posState.vy * followDamping;
        posState.vx += ax * dt;
        posState.vy += ay * dt;
      } else {
        const drag = Math.exp(-0.34 * dt);
        posState.vx *= drag;
        posState.vy *= drag;

        const speed = Math.hypot(posState.vx, posState.vy);
        const minDrift = prefersReduced ? 0.15 : 0.44;
        if (speed < minDrift) {
          const angle = elapsed * 0.48 + Math.atan2(posState.vy || 0.2, posState.vx || 0.3);
          posState.vx += Math.cos(angle) * 0.32 * dt;
          posState.vy += Math.sin(angle * 0.82) * 0.26 * dt;
        }
      }

      posState.x += posState.vx * dt;
      posState.y += posState.vy * dt;

      let wallBounceImpulse = 0;
      if (posState.x > boundX) {
        posState.x = boundX;
        wallBounceImpulse = Math.abs(posState.vx);
        posState.vx = -Math.abs(posState.vx) * 0.82;
      } else if (posState.x < -boundX) {
        posState.x = -boundX;
        wallBounceImpulse = Math.abs(posState.vx);
        posState.vx = Math.abs(posState.vx) * 0.82;
      }
      if (posState.y > boundY) {
        posState.y = boundY;
        wallBounceImpulse = Math.max(wallBounceImpulse, Math.abs(posState.vy));
        posState.vy = -Math.abs(posState.vy) * 0.82;
      } else if (posState.y < -boundY) {
        posState.y = -boundY;
        wallBounceImpulse = Math.max(wallBounceImpulse, Math.abs(posState.vy));
        posState.vy = Math.abs(posState.vy) * 0.82;
      }

      orbGroup.position.set(posState.x, posState.y, 0);
      sharedOrbCenter.set(posState.x, posState.y, 0);

      // Instantaneous orb acceleration (drives liquid sloshing, droplets & gimbal torque!)
      const rawAx = THREE.MathUtils.clamp((posState.vx - prevVx) / dt, -26, 26);
      const rawAy = THREE.MathUtils.clamp((posState.vy - prevVy) / dt, -26, 26);

      // ======================================================================
      // B. INNER SCULPTED CORE & COUNTER-ROTATING GIMBAL MECHANISM
      // ======================================================================
      coreRig.rotation.y += dt * (0.34 * motionScale + sectionPulseRef.current * 0.65) + posState.vx * dt * 0.26;
      coreRig.rotation.x += dt * 0.15 * motionScale - posState.vy * dt * 0.24;

      const accelMag = Math.hypot(rawAx, rawAy);
      innerRingMesh.rotation.z += dt * (0.56 * motionScale + accelMag * 0.045);
      innerRingMesh.rotation.x += dt * 0.24 * motionScale + rawAy * dt * 0.012;

      outerGimbalMesh.rotation.z -= dt * (0.44 * motionScale + accelMag * 0.038);
      outerGimbalMesh.rotation.y += dt * 0.31 * motionScale - rawAx * dt * 0.012;

      // ======================================================================
      // C. REAL-TIME 2D PENDULUM LIQUID SLOSHING SOLVER
      // ======================================================================
      const sloshStiffness = 24.0;
      const sloshDamping = 2.85;
      // Horizontal orb acceleration tilts the liquid surface; vertical acceleration & swirl add depth slosh
      const idleSwirlX = Math.sin(elapsed * 1.45) * 0.35 * motionScale;
      const idleSwirlZ = Math.cos(elapsed * 1.18) * 0.32 * motionScale;

      const sloshAccX = -sloshStiffness * sloshState.sx - sloshDamping * sloshState.svx + rawAx * 0.36 + idleSwirlX;
      const sloshAccZ =
        -sloshStiffness * 0.92 * sloshState.sz -
        sloshDamping * sloshState.svz +
        (rawAy * 0.16 - rawAx * 0.12) +
        idleSwirlZ;

      sloshState.svx += sloshAccX * dt;
      sloshState.svz += sloshAccZ * dt;
      sloshState.sx += sloshState.svx * dt;
      sloshState.sz += sloshState.svz * dt;

      // Clamp maximum tilt (~37 deg) so partial-fill water climbs high up the glass wall without inverting
      const tiltMag = Math.hypot(sloshState.sx, sloshState.sz);
      if (tiltMag > 0.76) {
        const s = 0.76 / tiltMag;
        sloshState.sx *= s;
        sloshState.sz *= s;
        sloshState.svx *= 0.85;
        sloshState.svz *= 0.85;
      }

      sharedLiquidNormal.set(sloshState.sx, 1.0, sloshState.sz).normalize();
      // Build orthonormal tangent basis (uTangentU, uLiquidNormal, uTangentV) for the wavy meniscus plane
      if (Math.abs(sharedLiquidNormal.z) < 0.9) {
        sharedTangentU.crossVectors(sharedLiquidNormal, refForward).normalize();
      } else {
        sharedTangentU.crossVectors(worldUp, sharedLiquidNormal).normalize();
      }
      if (sharedTangentU.lengthSq() < 0.001) sharedTangentU.copy(refRight);
      sharedTangentV.crossVectors(sharedLiquidNormal, sharedTangentU).normalize();

      const targetEnergy = THREE.MathUtils.clamp(
        0.14 + Math.hypot(sloshState.svx, sloshState.svz) * 0.28 + tiltMag * 0.65 + wallBounceImpulse * 0.25,
        0.12,
        1.25,
      );
      sloshState.energy += (targetEnergy - sloshState.energy) * (1 - Math.exp(-5.0 * dt));
      sloshState.splashAge += dt;

      liquidBackMat.uniforms.uSloshEnergy.value = sloshState.energy;
      liquidFrontMat.uniforms.uSloshEnergy.value = sloshState.energy;
      meniscusUniforms.uSloshEnergy.value = sloshState.energy;

      liquidBackMat.uniforms.uSplashAge.value = sloshState.splashAge;
      liquidFrontMat.uniforms.uSplashAge.value = sloshState.splashAge;
      meniscusUniforms.uSplashAge.value = sloshState.splashAge;

      liquidBackMat.uniforms.uSplashAmp.value = sloshState.splashAmp;
      liquidFrontMat.uniforms.uSplashAmp.value = sloshState.splashAmp;
      meniscusUniforms.uSplashAmp.value = sloshState.splashAmp;

      // ======================================================================
      // D. FLYING DROPLETS, SPLASHES & METABALL CLUSTERS IN UPPER AIR CHAMBER
      // ======================================================================
      fountainTimer += dt * (1.0 + sloshState.energy * 2.8);
      if (fountainTimer > (isMobile ? 0.34 : 0.16)) {
        fountainTimer = 0;
        // Pick a non-cluster droplet near the surface to erupt upward on wave crests / acceleration!
        const candidateIdx = Math.floor(Math.random() * DROPLET_COUNT);
        const cand = droplets[candidateIdx];
        if (!cand.isCluster && cand.y < FILL_HEIGHT + 0.15 * ORB_RADIUS) {
          spawnDropletFromSurface(cand, 0.88 + sloshState.energy * 0.55);
        }
      }

      const maxInnerShellR = ORB_RADIUS * 0.865;
      const minCoreClearR = ORB_RADIUS * 0.535;
      const gravity = -3.35 * ORB_RADIUS * motionScale;

      for (let i = 0; i < DROPLET_COUNT; i++) {
        const d = droplets[i];

        if (d.isCluster) {
          // Buoyant metaball droplets orbiting gently in the upper air chamber & reacting to inertia!
          const anchor = droplets[d.clusterAnchor];
          const targetAngle = elapsed * 0.95 + d.clusterAnchor * 1.1;
          const homeX = Math.cos(targetAngle) * ORB_RADIUS * 0.52;
          const homeY = ORB_RADIUS * (0.24 + 0.18 * Math.sin(elapsed * 1.2 + d.phase));
          const homeZ = Math.sin(targetAngle) * ORB_RADIUS * 0.48;

          if (i === d.clusterAnchor) {
            d.vx += ((homeX - d.x) * 4.2 - rawAx * 0.42 - d.vx * 1.9) * dt;
            d.vy += ((homeY - d.y) * 4.2 - rawAy * 0.42 - d.vy * 1.9) * dt;
            d.vz += ((homeZ - d.z) * 4.2 - d.vz * 1.9) * dt;
          } else {
            // Satellite metaball droplet cohering closely around its cluster anchor
            const offAngle = elapsed * 2.6 + d.phase;
            const sep = ORB_RADIUS * 0.052;
            const tx = anchor.x + Math.cos(offAngle) * sep;
            const ty = anchor.y + Math.sin(offAngle * 1.3) * sep;
            const tz = anchor.z + Math.sin(offAngle) * sep;
            d.vx += ((tx - d.x) * 14.0 - rawAx * 0.25 - d.vx * 3.2) * dt;
            d.vy += ((ty - d.y) * 14.0 - rawAy * 0.25 - d.vy * 3.2) * dt;
            d.vz += ((tz - d.z) * 14.0 - d.vz * 3.2) * dt;
          }
        } else {
          // Ballistic splash droplets flying through the upper air space
          d.vx += (-rawAx * 0.48 - d.vx * 0.55) * dt;
          d.vy += (gravity - rawAy * 0.48 - d.vy * 0.45) * dt;
          d.vz += (Math.sin(elapsed * 2.1 + d.phase) * 0.25 - d.vz * 0.55) * dt;
        }

        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.z += d.vz * dt;

        // 1. Bounce elastically off the curved inner glass wall
        const distCenter = Math.hypot(d.x, d.y, d.z);
        if (distCenter > maxInnerShellR && distCenter > 0.0001) {
          const nx = d.x / distCenter;
          const ny = d.y / distCenter;
          const nz = d.z / distCenter;
          d.x = nx * maxInnerShellR;
          d.y = ny * maxInnerShellR;
          d.z = nz * maxInnerShellR;
          const vDotN = d.vx * nx + d.vy * ny + d.vz * nz;
          if (vDotN > 0) {
            d.vx -= 1.72 * vDotN * nx;
            d.vy -= 1.72 * vDotN * ny;
            d.vz -= 1.72 * vDotN * nz;
          }
        }

        // 2. Deflect smoothly around the central sculpted core & mechanical ring
        if (distCenter < minCoreClearR && distCenter > 0.0001) {
          const nx = d.x / distCenter;
          const ny = d.y / distCenter;
          const nz = d.z / distCenter;
          d.x = nx * minCoreClearR;
          d.y = ny * minCoreClearR;
          d.z = nz * minCoreClearR;
          const vDotN = d.vx * nx + d.vy * ny + d.vz * nz;
          if (vDotN < 0) {
            d.vx -= 1.65 * vDotN * nx;
            d.vy -= 1.65 * vDotN * ny;
            d.vz -= 1.65 * vDotN * nz;
          }
        }

        // 3. Interaction with the sloshing liquid free surface!
        const signedH =
          d.x * sharedLiquidNormal.x +
          d.y * sharedLiquidNormal.y +
          d.z * sharedLiquidNormal.z -
          FILL_HEIGHT;

        if (signedH < -0.02 * ORB_RADIUS) {
          if (d.isCluster) {
            // Buoyant metaball clusters float back above the meniscus
            d.x += sharedLiquidNormal.x * (-signedH + 0.05 * ORB_RADIUS);
            d.y += sharedLiquidNormal.y * (-signedH + 0.05 * ORB_RADIUS);
            d.z += sharedLiquidNormal.z * (-signedH + 0.05 * ORB_RADIUS);
            d.vy = Math.abs(d.vy) * 0.6 + 0.25;
          } else {
            // Trigger concentric splash ripple on the water surface when droplet plunges back in!
            if (sloshState.splashAge > 0.22 && Math.hypot(d.vx, d.vy, d.vz) > 0.45) {
              const uCoord = (d.x * sharedTangentU.x + d.y * sharedTangentU.y + d.z * sharedTangentU.z) / LIQ_RADIUS;
              const vCoord = (d.x * sharedTangentV.x + d.y * sharedTangentV.y + d.z * sharedTangentV.z) / LIQ_RADIUS;
              sharedSplashCenter.set(uCoord, vCoord);
              sloshState.splashAge = 0;
              sloshState.splashAmp = THREE.MathUtils.clamp(0.018 + sloshState.energy * 0.024, 0.015, 0.045);
            }
            spawnDropletFromSurface(d, 0.78 + sloshState.energy * 0.62);
          }
        }

        // Velocity-aligned teardrop stretch + organic liquid wobble
        const speed = Math.hypot(d.vx, d.vy, d.vz);
        const wobble = 1.0 + 0.11 * Math.sin(elapsed * 6.5 + d.phase);
        const stretch = THREE.MathUtils.clamp(1.0 + speed * 0.24, 1.0, 1.85) * wobble;
        const invSquash = 1.0 / Math.sqrt(stretch);

        dummyObj.position.set(d.x, d.y, d.z);
        if (speed > 0.05) {
          velVec.set(d.vx / speed, d.vy / speed, d.vz / speed);
          dummyObj.quaternion.setFromUnitVectors(upAxis, velVec);
        } else {
          dummyObj.quaternion.identity();
        }
        dummyObj.scale.set(
          d.baseRadius * invSquash,
          d.baseRadius * stretch,
          d.baseRadius * invSquash,
        );
        dummyObj.updateMatrix();
        dropletInstanced.setMatrixAt(i, dummyObj.matrix);
      }
      dropletInstanced.instanceMatrix.needsUpdate = true;

      // ======================================================================
      // E. HOVER RAYCAST ELASTIC DENTING ON OUTER OPTICAL GLASS SHELL
      // ======================================================================
      let hasHit = false;
      const pointerStillMoving = pointerActive && now - lastPointerMoveAt < 320;

      if (deform && pointerStillMoving) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObject(shellFrontMesh, false);
        if (hits.length > 0) {
          hasHit = true;
          localHit.copy(hits[0].point);
          shellFrontMesh.worldToLocal(localHit);
        }
      }

      if (deform) {
        const { geometry, restPos, restNorm, disp, vel } = deform;
        const posAttr = geometry.attributes.position as THREE.BufferAttribute;
        const dentRadius = ORB_RADIUS * 0.62;
        const dentDepth = ORB_RADIUS * 0.24;
        const springK = 125.0;
        const springDamp = 10.8;
        let anyActive = false;

        for (let i = 0; i < posAttr.count; i++) {
          const i3 = i * 3;
          const rx = restPos[i3];
          const ry = restPos[i3 + 1];
          const rz = restPos[i3 + 2];

          let targetDisp = 0;
          if (hasHit) {
            const dx = rx - localHit.x;
            const dy = ry - localHit.y;
            const dz = rz - localHit.z;
            const distSq = dx * dx + dy * dy + dz * dz;
            if (distSq < dentRadius * dentRadius) {
              const dist = Math.sqrt(distSq);
              const t = 1 - dist / dentRadius;
              targetDisp = -dentDepth * t * t * (3 - 2 * t);
            }
          }

          const currentDisp = disp[i];
          const currentVel = vel[i];

          if (Math.abs(targetDisp - currentDisp) > 0.0001 || Math.abs(currentVel) > 0.0001) {
            const force = (targetDisp - currentDisp) * springK - currentVel * springDamp;
            const nextVel = currentVel + force * dt;
            const nextDisp = currentDisp + nextVel * dt;
            vel[i] = nextVel;
            disp[i] = nextDisp;
            posAttr.setXYZ(
              i,
              rx + restNorm[i3] * nextDisp,
              ry + restNorm[i3 + 1] * nextDisp,
              rz + restNorm[i3 + 2] * nextDisp,
            );
            anyActive = true;
          } else if (currentDisp !== 0) {
            vel[i] = 0;
            disp[i] = 0;
            posAttr.setXYZ(i, rx, ry, rz);
            anyActive = true;
          }
        }

        if (anyActive) {
          posAttr.needsUpdate = true;
          geometry.computeVertexNormals();
        }
      }

      if (now - lastSyncAt > 120) {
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
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('beforeunload', saveCurrentOrbState);
      window.removeEventListener('pagehide', saveCurrentOrbState);
      reducedMotionQuery.removeEventListener('change', onMotionChange);
      syncOrbNowRef.current = null;
      themeUpdaterRef.current = null;

      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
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
