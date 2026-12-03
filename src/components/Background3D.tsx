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

const ORB_STORAGE_KEY = 'social-buddy-orb-state-v2';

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
      return {
        normX: Math.max(-0.92, Math.min(0.92, parsed.normX)),
        normY: Math.max(-0.92, Math.min(0.92, parsed.normY)),
        vx: typeof parsed.vx === 'number' && Number.isFinite(parsed.vx) ? parsed.vx : 0.22,
        vy: typeof parsed.vy === 'number' && Number.isFinite(parsed.vy) ? parsed.vy : 0.14,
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

// Volumetric-looking internal color-shifting plasma/nebula shader inside the glass sphere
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
  uniform float uMood; // 0 = calm cobalt/teal, 1 = positive emerald/gold, -1 = alert amber/rose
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
    vec3 p = normalize(vPos) * 2.4;
    float swirl1 = noise3(p + vec3(uPhase * 0.45, -uPhase * 0.3, uPhase * 0.25));
    float swirl2 = noise3(p * 1.9 - vec3(uPhase * 0.35, uPhase * 0.5, -uPhase * 0.2));
    float blend = clamp(swirl1 * 0.62 + swirl2 * 0.38, 0.0, 1.0);

    // Theme palette colors with smooth iridescence
    vec3 colA = vec3(0.13, 0.33, 0.80); // cobalt blue
    vec3 colB = vec3(0.05, 0.65, 0.78); // arctic cyan
    vec3 colC = vec3(0.14, 0.72, 0.56); // aurora teal-emerald
    vec3 colD = vec3(0.88, 0.55, 0.16); // warm amber glint

    float shift = fract(blend + uPhase * 0.08);
    vec3 baseCol = mix(colA, colB, smoothstep(0.0, 0.4, shift));
    baseCol = mix(baseCol, colC, smoothstep(0.35, 0.7, shift));
    baseCol = mix(baseCol, colD, smoothstep(0.68, 0.95, shift) * 0.55);

    if (uMood > 0.2) {
      baseCol = mix(baseCol, vec3(0.10, 0.78, 0.54), clamp(uMood, 0.0, 1.0) * 0.55);
    } else if (uMood < -0.2) {
      baseCol = mix(baseCol, vec3(0.88, 0.24, 0.32), clamp(-uMood, 0.0, 1.0) * 0.55);
    }

    float fresnel = pow(1.0 - max(0.0, dot(vNormal, vViewDir)), 1.8);
    vec3 glow = baseCol * (0.72 + 0.45 * swirl2) + fresnel * mix(colB, colA, 0.5) * 0.55;
    float alpha = mix(0.68, 0.84, uIsDark) * (0.6 + 0.4 * (1.0 - fresnel * 0.4));

    gl_FragColor = vec4(glow, alpha);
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

    // 2. Scene Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, darkModeRef.current ? 0.72 : 1.05);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, darkModeRef.current ? 1.5 : 1.38);
    keyLight.position.set(5, 6, 6);
    scene.add(keyLight);

    const auroraLight = new THREE.DirectionalLight(0x38bdf8, 0.88);
    auroraLight.position.set(-4, 4, 3);
    scene.add(auroraLight);

    const warmRimLight = new THREE.DirectionalLight(0xf59e0b, 0.45);
    warmRimLight.position.set(4, -5, -2);
    scene.add(warmRimLight);

    // 3. Interactive Orb Group (restored from sessionStorage)
    const orbGroup = new THREE.Group();
    const initialBounds = getWorldBounds();
    const ORB_RADIUS = isMobile ? 0.62 : 0.88;
    const savedState = readPersistedOrb();

    const posState = {
      x: savedState ? savedState.normX * initialBounds.halfW : initialBounds.halfW * 0.42,
      y: savedState ? savedState.normY * initialBounds.halfH : 0.14,
      vx: savedState ? savedState.vx : 0.25,
      vy: savedState ? savedState.vy : 0.15,
      colorPhase: savedState ? savedState.colorPhase : 0,
    };
    orbGroup.position.set(posState.x, posState.y, 0);
    if (savedState) {
      orbGroup.rotation.set(savedState.rotX, savedState.rotY, savedState.rotZ);
    }
    scene.add(orbGroup);

    // Outer refractive crystal glass shell
    const shellMaterial = new THREE.MeshPhysicalMaterial({
      color: darkModeRef.current ? 0xe0f2fe : 0xf0f7ff,
      metalness: 0.02,
      roughness: 0.07,
      transmission: isMobile ? 0.75 : 0.9,
      thickness: isMobile ? 0.6 : 1.15,
      ior: 1.46,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      iridescence: 0.42,
      iridescenceIOR: 1.33,
      transparent: true,
      opacity: 0.9,
    });

    // Inner animated color-shifting nebula material
    const nebulaUniforms = {
      uPhase: { value: posState.colorPhase },
      uMood: { value: 0 },
      uIsDark: { value: darkModeRef.current ? 1.0 : 0.0 },
    };
    const nebulaMaterial = new THREE.ShaderMaterial({
      vertexShader: NEBULA_VERTEX_SHADER,
      fragmentShader: NEBULA_FRAGMENT_SHADER,
      uniforms: nebulaUniforms,
      transparent: true,
      depthWrite: false,
    });

    const ringMaterial = new THREE.MeshPhysicalMaterial({
      color: darkModeRef.current ? 0x6ea3ff : 0x2155cd,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.24,
      roughness: 0.22,
      metalness: 0.35,
      transparent: true,
      opacity: 0.5,
    });
    disposables.materials.push(shellMaterial, nebulaMaterial, ringMaterial);

    interface DeformBuffers {
      geometry: THREE.BufferGeometry;
      restPos: Float32Array;
      restNorm: Float32Array;
      disp: Float32Array;
      vel: Float32Array;
    }

    let deform: DeformBuffers | null = null;
    let shellMesh: THREE.Mesh | null = null;
    let nebulaMesh: THREE.Mesh | null = null;
    let innerRingMesh: THREE.Mesh | null = null;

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

    // Mobile uses lighter 642-vertex icosphere (subdivisions=3); desktop loads full 2,562-vertex .glb
    const fallbackShellGeo = new THREE.IcosahedronGeometry(ORB_RADIUS, isMobile ? 3 : 4);
    const nebulaGeo = new THREE.SphereGeometry(ORB_RADIUS * 0.74, isMobile ? 24 : 36, isMobile ? 18 : 28);
    const coreGeo = new THREE.IcosahedronGeometry(ORB_RADIUS * 0.36, 1);
    const fallbackRingGeo = new THREE.TorusGeometry(ORB_RADIUS * 0.62, ORB_RADIUS * 0.016, 10, isMobile ? 40 : 64);
    disposables.geometries.push(fallbackShellGeo, nebulaGeo, coreGeo, fallbackRingGeo);

    shellMesh = new THREE.Mesh(fallbackShellGeo, shellMaterial);
    nebulaMesh = new THREE.Mesh(nebulaGeo, nebulaMaterial);
    const prismCoreMesh: THREE.Mesh = new THREE.Mesh(coreGeo, ringMaterial);
    innerRingMesh = new THREE.Mesh(fallbackRingGeo, ringMaterial);
    innerRingMesh.rotation.set(0.65, 0.35, 0.1);
    orbGroup.add(prismCoreMesh, nebulaMesh, innerRingMesh, shellMesh);
    bindDeformableShell(shellMesh);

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

          if (glbShell?.geometry && shellMesh) {
            const g = glbShell.geometry.clone();
            g.scale(ORB_RADIUS, ORB_RADIUS, ORB_RADIUS);
            disposables.geometries.push(g);
            shellMesh.geometry = g;
            bindDeformableShell(shellMesh);
          }
          if (glbCore?.geometry) {
            const g = glbCore.geometry.clone();
            g.scale(ORB_RADIUS * 0.85, ORB_RADIUS * 0.85, ORB_RADIUS * 0.85);
            disposables.geometries.push(g);
            prismCoreMesh.geometry = g;
          }
          if (glbRing?.geometry && innerRingMesh) {
            const g = glbRing.geometry.clone();
            g.scale(ORB_RADIUS * 0.94, ORB_RADIUS * 0.94, ORB_RADIUS * 0.94);
            disposables.geometries.push(g);
            innerRingMesh.geometry = g;
          }
        },
        undefined,
        () => {
          // Keep procedural fallback if GLB load fails
        },
      );
    }

    themeUpdaterRef.current = (isDark: boolean) => {
      auroraUniforms.uIsDark.value = isDark ? 1.0 : 0.0;
      nebulaUniforms.uIsDark.value = isDark ? 1.0 : 0.0;
      ambientLight.intensity = isDark ? 0.72 : 1.05;
      keyLight.intensity = isDark ? 1.5 : 1.38;
      shellMaterial.color.setHex(isDark ? 0xe0f2fe : 0xf0f7ff);
      ringMaterial.color.setHex(isDark ? 0x6ea3ff : 0x2155cd);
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
      const margin = ORB_RADIUS * 1.15;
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
      // Do NOT zero velocity: release pointer so the orb coasts smoothly on accumulated inertia!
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
      // Coast smoothly on inertia after finger lift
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

      if (!prefersReduced) {
        elapsed += dt;
        auroraUniforms.uTime.value = elapsed;
        posState.colorPhase += dt * 0.75;
        nebulaUniforms.uPhase.value = posState.colorPhase;
      }

      const targetMoodVal = moodVibeRef.current === 'good' ? 1 : moodVibeRef.current === 'bad' ? -1 : 0;
      nebulaUniforms.uMood.value += (targetMoodVal - nebulaUniforms.uMood.value) * (1 - Math.exp(-3.5 * dt));

      sectionPulseRef.current = Math.max(0, sectionPulseRef.current - dt * 2.2);

      // 1. Flight Physics: follow cursor when actively moving; PURE inertia coast + edge bounce when lost!
      const { halfW, halfH } = getWorldBounds();
      const boundX = Math.max(0.2, halfW - ORB_RADIUS * 1.15);
      const boundY = Math.max(0.2, halfH - ORB_RADIUS * 1.15);
      const pointerRecentlyMoved = pointerActive && now - lastPointerMoveAt < 850;

      if (pointerRecentlyMoved && !prefersReduced) {
        const followStiffness = 7.8;
        const followDamping = 4.4;
        const ax = (targetWorld.x - posState.x) * followStiffness - posState.vx * followDamping;
        const ay = (targetWorld.y - posState.y) * followStiffness - posState.vy * followDamping;
        posState.vx += ax * dt;
        posState.vy += ay * dt;
      } else {
        // Pure inertial coasting after pointer leaves / stops, decaying smoothly to gentle free drift
        const drag = Math.exp(-0.55 * dt);
        posState.vx *= drag;
        posState.vy *= drag;

        if (!prefersReduced) {
          const speed = Math.hypot(posState.vx, posState.vy);
          if (speed < 0.22) {
            posState.vx += Math.cos(elapsed * 0.37) * 0.14 * dt;
            posState.vy += Math.sin(elapsed * 0.29) * 0.12 * dt;
          }
        }
      }

      posState.x += posState.vx * dt;
      posState.y += posState.vy * dt;

      // Soft elastic bounce off viewport edges
      if (posState.x > boundX) {
        posState.x = boundX;
        posState.vx = -Math.abs(posState.vx) * 0.72;
      } else if (posState.x < -boundX) {
        posState.x = -boundX;
        posState.vx = Math.abs(posState.vx) * 0.72;
      }
      if (posState.y > boundY) {
        posState.y = boundY;
        posState.vy = -Math.abs(posState.vy) * 0.72;
      } else if (posState.y < -boundY) {
        posState.y = -boundY;
        posState.vy = Math.abs(posState.vy) * 0.72;
      }

      orbGroup.position.set(posState.x, posState.y, 0);

      if (!prefersReduced) {
        orbGroup.rotation.y += dt * (0.24 + sectionPulseRef.current * 0.7) + posState.vx * dt * 0.22;
        orbGroup.rotation.x += dt * 0.1 - posState.vy * dt * 0.22;
        prismCoreMesh.rotation.y -= dt * 0.42;
        prismCoreMesh.rotation.x += dt * 0.24;
        if (innerRingMesh) {
          innerRingMesh.rotation.z += dt * 0.36;
        }
      }

      // 2. Raycast Dent Physics & Spring Recovery
      let hasHit = false;
      const pointerStillMoving = pointerActive && now - lastPointerMoveAt < 260;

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
        const dentRadius = ORB_RADIUS * 0.62;
        const dentDepth = ORB_RADIUS * 0.26;
        const springK = 115.0;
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
