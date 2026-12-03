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

// Vivid opaque iridescent plasma core inside the transparent refractive glass shell
const NEBULA_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec3 vViewDir;

  void main() {
    vPos = position;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const NEBULA_FRAGMENT_SHADER = `
  precision highp float;
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec3 vViewDir;

  uniform float uPhase;
  uniform float uMood;
  uniform float uIsDark;

  float hash3(vec3 p) {
    return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash3(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash3(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash3(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash3(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash3(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash3(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash3(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash3(i + vec3(1.0, 1.0, 1.0));
    return mix(
      mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
      mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
      f.z
    );
  }

  void main() {
    vec3 dir = normalize(vPos);
    // Flowing internal plasma ribbons
    vec3 flow1 = dir * 2.5 + vec3(uPhase * 0.55, -uPhase * 0.35, uPhase * 0.4);
    vec3 flow2 = dir * 3.8 - vec3(uPhase * 0.42, uPhase * 0.62, -uPhase * 0.3);
    float s1 = noise3(flow1);
    float s2 = noise3(flow2);
    float plasma = clamp(s1 * 0.58 + s2 * 0.42, 0.0, 1.0);

    // Rich harmonious color spectrum cycling smoothly inside the orb
    vec3 cCobalt = vec3(0.14, 0.38, 0.94);
    vec3 cCyan   = vec3(0.05, 0.78, 0.88);
    vec3 cMint   = vec3(0.16, 0.86, 0.62);
    vec3 cAmber  = vec3(0.96, 0.60, 0.16);

    float cycle = fract(plasma * 1.15 + uPhase * 0.14 + dot(dir, vec3(0.3, 0.5, 0.2)) * 0.25);
    vec3 col = mix(cCobalt, cCyan, smoothstep(0.0, 0.33, cycle));
    col = mix(col, cMint, smoothstep(0.28, 0.65, cycle));
    col = mix(col, cAmber, smoothstep(0.58, 0.85, cycle) * 0.78);
    col = mix(col, cCobalt, smoothstep(0.82, 1.0, cycle));

    if (uMood > 0.2) {
      col = mix(col, vec3(0.12, 0.88, 0.56), clamp(uMood, 0.0, 1.0) * 0.5);
    } else if (uMood < -0.2) {
      col = mix(col, vec3(0.95, 0.25, 0.34), clamp(-uMood, 0.0, 1.0) * 0.55);
    }

    float fresnel = pow(1.0 - max(0.0, dot(vNormal, vViewDir)), 1.6);
    float coreGlow = 0.85 + 0.55 * s2;
    vec3 finalCol = col * coreGlow + fresnel * mix(cCyan, cCobalt, 0.45) * 0.65;
    finalCol *= mix(0.92, 1.08, uIsDark);

    // Output opaque alpha = 1.0 so it ALWAYS renders crisply inside the transparent glass shell
    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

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

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.4 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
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

    // 1. Aurora Borealis Fullscreen Shader Plane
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

    // 2. Scene Lighting for Glass Highlights & Reflections
    const ambientLight = new THREE.AmbientLight(0xffffff, darkModeRef.current ? 0.85 : 1.15);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);

    const cyanRim = new THREE.DirectionalLight(0x38bdf8, 1.1);
    cyanRim.position.set(-5, 4, 4);
    scene.add(cyanRim);

    const warmRim = new THREE.DirectionalLight(0xf59e0b, 0.7);
    warmRim.position.set(4, -5, 2);
    scene.add(warmRim);

    // 3. Interactive Orb Group (restored seamlessly from sessionStorage)
    const orbGroup = new THREE.Group();
    const initialBounds = getWorldBounds();
    const ORB_RADIUS = isMobile ? 0.64 : 0.9;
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
      orbGroup.rotation.set(savedState.rotX, savedState.rotY, savedState.rotZ);
    }
    scene.add(orbGroup);

    // Crystal clear glossy outer shell (no opaque transmission pass blocking inner layers!)
    const shellMaterial = new THREE.MeshPhysicalMaterial({
      color: darkModeRef.current ? 0xdbeafe : 0xeff6ff,
      metalness: 0.04,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 0.72,
      iridescenceIOR: 1.35,
      reflectivity: 0.95,
      transparent: true,
      opacity: 0.30,
      depthWrite: false,
    });

    // Inner animated color-shifting plasma/nebula core
    const nebulaUniforms = {
      uPhase: { value: posState.colorPhase },
      uMood: { value: 0 },
      uIsDark: { value: darkModeRef.current ? 1.0 : 0.0 },
    };
    const nebulaMaterial = new THREE.ShaderMaterial({
      vertexShader: NEBULA_VERTEX_SHADER,
      fragmentShader: NEBULA_FRAGMENT_SHADER,
      uniforms: nebulaUniforms,
      transparent: false,
      depthWrite: true,
    });

    const ringMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x2563eb,
      emissiveIntensity: 0.45,
      roughness: 0.18,
      metalness: 0.45,
      transparent: false,
    });

    const wispMatA = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const wispMatB = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const wispMatC = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    disposables.materials.push(shellMaterial, nebulaMaterial, ringMaterial, wispMatA, wispMatB, wispMatC);

    interface DeformBuffers {
      geometry: THREE.BufferGeometry;
      restPos: Float32Array;
      restNorm: Float32Array;
      disp: Float32Array;
      vel: Float32Array;
    }

    let deform: DeformBuffers | null = null;
    let shellMesh: THREE.Mesh | null = null;

    const bindDeformableShell = (mesh: THREE.Mesh) => {
      const geo = mesh.geometry;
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

    // High-density outer glass mesh + opaque inner flowing nebula & prism core
    const fallbackShellGeo = new THREE.IcosahedronGeometry(ORB_RADIUS, isMobile ? 3 : 4);
    const nebulaGeo = new THREE.SphereGeometry(ORB_RADIUS * 0.62, isMobile ? 24 : 36, isMobile ? 18 : 28);
    const fallbackRingGeo = new THREE.TorusGeometry(ORB_RADIUS * 0.76, ORB_RADIUS * 0.022, 12, isMobile ? 42 : 64);
    const wispGeo = new THREE.SphereGeometry(ORB_RADIUS * 0.085, 14, 14);
    disposables.geometries.push(fallbackShellGeo, nebulaGeo, fallbackRingGeo, wispGeo);

    const nebulaMesh = new THREE.Mesh(nebulaGeo, nebulaMaterial);
    nebulaMesh.renderOrder = 1;

    const innerRingMesh: THREE.Mesh = new THREE.Mesh(fallbackRingGeo, ringMaterial);
    innerRingMesh.rotation.set(0.65, 0.35, 0.1);
    innerRingMesh.renderOrder = 2;

    // 3 orbiting glowing color particles swimming inside the orb
    const wispA = new THREE.Mesh(wispGeo, wispMatA);
    const wispB = new THREE.Mesh(wispGeo, wispMatB);
    const wispC = new THREE.Mesh(wispGeo, wispMatC);
    wispA.renderOrder = 2;
    wispB.renderOrder = 2;
    wispC.renderOrder = 2;

    shellMesh = new THREE.Mesh(fallbackShellGeo, shellMaterial);
    shellMesh.renderOrder = 3;

    orbGroup.add(nebulaMesh, innerRingMesh, wispA, wispB, wispC, shellMesh);
    bindDeformableShell(shellMesh);

    let disposed = false;
    if (!isMobile) {
      const loader = new GLTFLoader();
      loader.load(
        orbModelUrl,
        (gltf) => {
          if (disposed) return;
          const glbShell = gltf.scene.getObjectByName('OrbOuterShell') as THREE.Mesh | undefined;
          const glbRing = gltf.scene.getObjectByName('OrbInnerRing') as THREE.Mesh | undefined;

          if (glbShell?.geometry && shellMesh) {
            const g = glbShell.geometry.clone();
            g.scale(ORB_RADIUS, ORB_RADIUS, ORB_RADIUS);
            disposables.geometries.push(g);
            shellMesh.geometry = g;
            bindDeformableShell(shellMesh);
          }
          if (glbRing?.geometry && innerRingMesh) {
            const g = glbRing.geometry.clone();
            g.scale(ORB_RADIUS * 1.12, ORB_RADIUS * 1.12, ORB_RADIUS * 1.12);
            disposables.geometries.push(g);
            innerRingMesh.geometry = g;
          }
        },
        undefined,
        () => {
          // Keep procedural mesh if GLB fails
        },
      );
    }

    themeUpdaterRef.current = (isDark: boolean) => {
      auroraUniforms.uIsDark.value = isDark ? 1.0 : 0.0;
      nebulaUniforms.uIsDark.value = isDark ? 1.0 : 0.0;
      ambientLight.intensity = isDark ? 0.85 : 1.15;
      shellMaterial.color.setHex(isDark ? 0xdbeafe : 0xeff6ff);
    };

    const onMoodEvent = (e: Event) => {
      moodVibeRef.current = (e as CustomEvent<MoodVibe>).detail;
    };
    window.addEventListener('social-buddy-mood', onMoodEvent);

    // Pointer + passive Touch tracking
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
        rotX: orbGroup.rotation.x,
        rotY: orbGroup.rotation.y,
        rotZ: orbGroup.rotation.z,
        colorPhase: posState.colorPhase,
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
      const nextDpr = Math.min(window.devicePixelRatio || 1, mobileNow ? 1.4 : 1.75);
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

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastSyncAt = 0;

    const animate = (now: number) => {
      const dt = Math.min(0.035, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const motionScale = prefersReduced ? 0.25 : 1.0;
      elapsed += dt * motionScale;
      auroraUniforms.uTime.value = elapsed;

      // Always keep inner color nebula flowing so color never freezes dead
      posState.colorPhase += dt * (prefersReduced ? 0.35 : 0.95);
      nebulaUniforms.uPhase.value = posState.colorPhase;

      const targetMoodVal = moodVibeRef.current === 'good' ? 1 : moodVibeRef.current === 'bad' ? -1 : 0;
      nebulaUniforms.uMood.value += (targetMoodVal - nebulaUniforms.uMood.value) * (1 - Math.exp(-3.5 * dt));

      sectionPulseRef.current = Math.max(0, sectionPulseRef.current - dt * 2.2);

      // 1. Orb Flight Physics: track cursor smoothly while active; glide by pure inertia when lost/idle
      const { halfW, halfH } = getWorldBounds();
      const boundX = Math.max(0.25, halfW - ORB_RADIUS * 1.12);
      const boundY = Math.max(0.25, halfH - ORB_RADIUS * 1.12);
      const pointerTracking = pointerActive && now - lastPointerMoveAt < 1800;

      if (pointerTracking) {
        const followStiffness = prefersReduced ? 4.5 : 8.2;
        const followDamping = 4.2;
        const ax = (targetWorld.x - posState.x) * followStiffness - posState.vx * followDamping;
        const ay = (targetWorld.y - posState.y) * followStiffness - posState.vy * followDamping;
        posState.vx += ax * dt;
        posState.vy += ay * dt;
      } else {
        // Pure inertial coasting after pointer leaves window / stops / touch ends
        const drag = Math.exp(-0.35 * dt);
        posState.vx *= drag;
        posState.vy *= drag;

        // Guarantee living drift floor so the orb never freezes static on screen
        const speed = Math.hypot(posState.vx, posState.vy);
        const minDrift = prefersReduced ? 0.14 : 0.42;
        if (speed < minDrift) {
          const angle = elapsed * 0.45 + Math.atan2(posState.vy || 0.2, posState.vx || 0.3);
          posState.vx += Math.cos(angle) * 0.28 * dt;
          posState.vy += Math.sin(angle * 0.8) * 0.24 * dt;
        }
      }

      posState.x += posState.vx * dt;
      posState.y += posState.vy * dt;

      if (posState.x > boundX) {
        posState.x = boundX;
        posState.vx = -Math.abs(posState.vx) * 0.8;
      } else if (posState.x < -boundX) {
        posState.x = -boundX;
        posState.vx = Math.abs(posState.vx) * 0.8;
      }
      if (posState.y > boundY) {
        posState.y = boundY;
        posState.vy = -Math.abs(posState.vy) * 0.8;
      } else if (posState.y < -boundY) {
        posState.y = -boundY;
        posState.vy = Math.abs(posState.vy) * 0.8;
      }

      orbGroup.position.set(posState.x, posState.y, 0);

      orbGroup.rotation.y += dt * (0.3 * motionScale + sectionPulseRef.current * 0.6) + posState.vx * dt * 0.22;
      orbGroup.rotation.x += dt * 0.14 * motionScale - posState.vy * dt * 0.22;

      innerRingMesh.rotation.z += dt * 0.48 * motionScale;
      innerRingMesh.rotation.x += dt * 0.22 * motionScale;

      // Swim glowing color particles inside the sphere
      const tWisp = posState.colorPhase * 1.4;
      const orbitR = ORB_RADIUS * 0.46;
      wispA.position.set(Math.cos(tWisp) * orbitR, Math.sin(tWisp * 1.3) * orbitR * 0.65, Math.sin(tWisp) * orbitR);
      wispB.position.set(
        Math.sin(tWisp * 0.85 + 2.1) * orbitR * 0.85,
        Math.cos(tWisp * 1.1 + 1.0) * orbitR,
        Math.cos(tWisp * 0.85 + 2.1) * orbitR * 0.6,
      );
      wispC.position.set(
        Math.cos(tWisp * 1.15 + 4.2) * orbitR * 0.7,
        Math.sin(tWisp * 0.9 + 3.1) * orbitR * 0.9,
        Math.sin(tWisp * 1.15 + 4.2) * orbitR,
      );

      // 2. Raycast Dent Physics & Spring Recovery
      let hasHit = false;
      const pointerStillMoving = pointerActive && now - lastPointerMoveAt < 280;

      if (shellMesh && deform && pointerStillMoving) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObject(shellMesh, false);
        if (hits.length > 0) {
          hasHit = true;
          localHit.copy(hits[0].point);
          shellMesh.worldToLocal(localHit);
        }
      }

      if (deform) {
        const { geometry, restPos, restNorm, disp, vel } = deform;
        const posAttr = geometry.attributes.position as THREE.BufferAttribute;
        const dentRadius = ORB_RADIUS * 0.64;
        const dentDepth = ORB_RADIUS * 0.28;
        const springK = 120.0;
        const springDamp = 10.5;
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
