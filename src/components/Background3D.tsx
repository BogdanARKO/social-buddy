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
  normX: number; // -1..1 viewport normalized
  normY: number;
  vx: number;
  vy: number;
  rotX: number;
  rotY: number;
  rotZ: number;
}

const ORB_STORAGE_KEY = 'social-buddy-orb-state-v1';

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
        vx: typeof parsed.vx === 'number' && Number.isFinite(parsed.vx) ? parsed.vx : 0,
        vy: typeof parsed.vy === 'number' && Number.isFinite(parsed.vy) ? parsed.vy : 0,
        rotX: typeof parsed.rotX === 'number' && Number.isFinite(parsed.rotX) ? parsed.rotX : 0.2,
        rotY: typeof parsed.rotY === 'number' && Number.isFinite(parsed.rotY) ? parsed.rotY : 0.4,
        rotZ: typeof parsed.rotZ === 'number' && Number.isFinite(parsed.rotZ) ? parsed.rotZ : 0,
      };
    }
  } catch {
    // ignore storage access issues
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
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  float auroraRibbon(vec2 uv, float offset, float speed, float width, float baseHeight) {
    float drift = uTime * speed + offset;
    float wave = sin(uv.x * 2.4 + drift) * 0.08 + sin(uv.x * 4.7 - drift * 0.7) * 0.04;
    float n = fbm(vec2(uv.x * 2.1 + drift * 0.35, offset + uTime * 0.06));
    float centerY = baseHeight + wave + (n - 0.5) * 0.22;
    float dist = uv.y - centerY;
    // Soft upward curtain fade + soft lower edge
    float lower = smoothstep(-width * 0.65, 0.02, dist);
    float upper = exp(-max(0.0, dist) * (3.8 / width));
    float curtainRays = 0.75 + 0.25 * noise(vec2(uv.x * 16.0 + drift * 0.6, uv.y * 2.5));
    return lower * upper * curtainRays;
  }

  void main() {
    vec2 uv = vUv;
    vec2 aspectUv = vec2((uv.x - 0.5) * (uResolution.x / max(1.0, uResolution.y)), uv.y - 0.5);

    // Subtle parallax from cursor without aggressive shifting
    vec2 parallaxUv = uv + (uPointer * 0.018);

    float r1 = auroraRibbon(parallaxUv, 0.4, 0.14, 0.34, 0.68);
    float r2 = auroraRibbon(parallaxUv, 2.1, -0.11, 0.28, 0.56);
    float r3 = auroraRibbon(parallaxUv, 4.3, 0.09, 0.24, 0.76);

    vec3 darkBg = vec3(0.047, 0.059, 0.082);   // #0c0f15
    vec3 lightBg = vec3(0.953, 0.961, 0.973); // #f3f5f8

    // Restrained, harmonious aurora colors matching cobalt/teal palette
    vec3 cCobalt = vec3(0.16, 0.39, 0.88);
    vec3 cTeal = vec3(0.08, 0.66, 0.62);
    vec3 cMint = vec3(0.22, 0.74, 0.58);

    vec3 auroraDark = r1 * cCobalt * 0.42 + r2 * cTeal * 0.36 + r3 * cMint * 0.22;
    vec3 auroraLight = r1 * vec3(0.42, 0.62, 0.95) * 0.18 + r2 * vec3(0.35, 0.78, 0.76) * 0.16 + r3 * vec3(0.55, 0.80, 0.92) * 0.12;

    float vignette = 1.0 - smoothstep(0.35, 1.15, length(aspectUv));
    vec3 colDark = darkBg + auroraDark * (0.65 + 0.35 * vignette);
    vec3 colLight = lightBg - (vec3(0.14, 0.10, 0.03) * (r1 * 0.35 + r2 * 0.35)) + auroraLight * 0.3;

    vec3 finalColor = mix(colLight, colDark, uIsDark);
    gl_FragColor = vec4(finalColor, 1.0);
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

    const isMobile = window.innerWidth < 768;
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

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.8);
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

    // Compute visible world bounds at z = 0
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

    // 2. Scene Lighting for Refractive Glass Orb
    const ambientLight = new THREE.AmbientLight(0xffffff, darkModeRef.current ? 0.7 : 1.05);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, darkModeRef.current ? 1.5 : 1.4);
    keyLight.position.set(5, 6, 6);
    scene.add(keyLight);

    const auroraLight = new THREE.DirectionalLight(0x4ea8de, 0.9);
    auroraLight.position.set(-4, 4, 3);
    scene.add(auroraLight);

    const warmRimLight = new THREE.DirectionalLight(0xf59e0b, 0.45);
    warmRimLight.position.set(4, -5, -2);
    scene.add(warmRimLight);

    // 3. Interactive Orb Group (restored from sessionStorage if available)
    const orbGroup = new THREE.Group();
    const initialBounds = getWorldBounds();
    const ORB_RADIUS = isMobile ? 0.68 : 0.88;
    const savedState = readPersistedOrb();

    const posState = {
      x: savedState ? savedState.normX * initialBounds.halfW : initialBounds.halfW * 0.45,
      y: savedState ? savedState.normY * initialBounds.halfH : 0.15,
      vx: savedState ? savedState.vx : 0,
      vy: savedState ? savedState.vy : 0,
    };
    orbGroup.position.set(posState.x, posState.y, 0);
    if (savedState) {
      orbGroup.rotation.set(savedState.rotX, savedState.rotY, savedState.rotZ);
    }
    scene.add(orbGroup);

    // Materials tuned to Social Buddy palette
    const shellMaterial = new THREE.MeshPhysicalMaterial({
      color: darkModeRef.current ? 0xdbeafe : 0xeff6ff,
      metalness: 0.02,
      roughness: 0.08,
      transmission: 0.9,
      thickness: 1.15,
      ior: 1.46,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      iridescence: 0.32,
      iridescenceIOR: 1.3,
      transparent: true,
      opacity: 0.94,
    });
    const coreMaterial = new THREE.MeshPhysicalMaterial({
      color: darkModeRef.current ? 0x6ea3ff : 0x2155cd,
      emissive: darkModeRef.current ? 0x2563eb : 0x1d4ed8,
      emissiveIntensity: 0.45,
      roughness: 0.22,
      metalness: 0.25,
      transparent: true,
      opacity: 0.85,
      flatShading: true,
    });
    const ringMaterial = new THREE.MeshPhysicalMaterial({
      color: darkModeRef.current ? 0x38bdf8 : 0x2155cd,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.2,
      roughness: 0.2,
      metalness: 0.4,
      transparent: true,
      opacity: 0.55,
    });
    disposables.materials.push(shellMaterial, coreMaterial, ringMaterial);

    // Vertex dent simulation buffers (bound to active outer shell geometry)
    interface DeformBuffers {
      geometry: THREE.BufferGeometry;
      restPos: Float32Array;
      restNorm: Float32Array;
      disp: Float32Array;
      vel: Float32Array;
      needsNormalUpdate: boolean;
    }

    let deform: DeformBuffers | null = null;
    let shellMesh: THREE.Mesh | null = null;
    let innerCoreMesh: THREE.Mesh | null = null;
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
        needsNormalUpdate: false,
      };
    };

    // Immediate procedural fallback until GLB finishes loading (prevents any blank frame)
    const fallbackShellGeo = new THREE.IcosahedronGeometry(ORB_RADIUS, 4);
    const fallbackCoreGeo = new THREE.IcosahedronGeometry(ORB_RADIUS * 0.42, 1);
    const fallbackRingGeo = new THREE.TorusGeometry(ORB_RADIUS * 0.66, ORB_RADIUS * 0.018, 12, 64);
    disposables.geometries.push(fallbackShellGeo, fallbackCoreGeo, fallbackRingGeo);

    shellMesh = new THREE.Mesh(fallbackShellGeo, shellMaterial);
    innerCoreMesh = new THREE.Mesh(fallbackCoreGeo, coreMaterial);
    innerRingMesh = new THREE.Mesh(fallbackRingGeo, ringMaterial);
    innerRingMesh.rotation.set(0.65, 0.35, 0.1);
    orbGroup.add(innerCoreMesh, innerRingMesh, shellMesh);
    bindDeformableShell(shellMesh);

    // Load the exported Blender-compatible .glb model and hot-swap geometries seamlessly
    let disposed = false;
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
        if (glbCore?.geometry && innerCoreMesh) {
          const g = glbCore.geometry.clone();
          g.scale(ORB_RADIUS, ORB_RADIUS, ORB_RADIUS);
          disposables.geometries.push(g);
          innerCoreMesh.geometry = g;
        }
        if (glbRing?.geometry && innerRingMesh) {
          const g = glbRing.geometry.clone();
          g.scale(ORB_RADIUS, ORB_RADIUS, ORB_RADIUS);
          disposables.geometries.push(g);
          innerRingMesh.geometry = g;
        }
      },
      undefined,
      () => {
        // Keep high-res procedural fallback if GLB fails to load
      },
    );

    // Theme updater
    themeUpdaterRef.current = (isDark: boolean) => {
      auroraUniforms.uIsDark.value = isDark ? 1.0 : 0.0;
      ambientLight.intensity = isDark ? 0.7 : 1.05;
      keyLight.intensity = isDark ? 1.5 : 1.4;
      shellMaterial.color.setHex(isDark ? 0xdbeafe : 0xeff6ff);
      coreMaterial.color.setHex(isDark ? 0x6ea3ff : 0x2155cd);
      coreMaterial.emissive.setHex(isDark ? 0x2563eb : 0x1d4ed8);
      ringMaterial.color.setHex(isDark ? 0x38bdf8 : 0x2155cd);
    };

    // Mood reactivity (calm glow vs alert amber/red pulse)
    let moodEnergy = 0;
    const onMoodEvent = (e: Event) => {
      moodVibeRef.current = (e as CustomEvent<MoodVibe>).detail;
      moodEnergy = 1.0;
    };
    window.addEventListener('social-buddy-mood', onMoodEvent);

    // Pointer tracking + raycasting for dents & cursor following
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
      });
    };
    syncOrbNowRef.current = saveCurrentOrbState;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointerNdc.set(nx, ny);
      auroraUniforms.uPointer.value.set(nx, ny);

      const { halfW, halfH } = getWorldBounds();
      const marginX = ORB_RADIUS * 1.15;
      const marginY = ORB_RADIUS * 1.15;
      targetWorld.set(
        THREE.MathUtils.clamp(nx * halfW, -halfW + marginX, halfW - marginX),
        THREE.MathUtils.clamp(ny * halfH, -halfH + marginY, halfH - marginY),
      );
      pointerActive = true;
      lastPointerMoveAt = performance.now();
    };

    const onPointerLeave = () => {
      pointerActive = false;
      pointerNdc.set(99, 99);
    };

    const onResize = () => {
      const mobileNow = window.innerWidth < 768;
      const nextDpr = Math.min(window.devicePixelRatio || 1, mobileNow ? 1.35 : 1.8);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      auroraUniforms.uResolution.value.set(window.innerWidth * nextDpr, window.innerHeight * nextDpr);

      const { halfW, halfH } = getWorldBounds();
      posState.x = THREE.MathUtils.clamp(posState.x, -halfW + ORB_RADIUS, halfW - ORB_RADIUS);
      posState.y = THREE.MathUtils.clamp(posState.y, -halfH + ORB_RADIUS, halfH - ORB_RADIUS);
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      prefersReduced = e.matches;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('resize', onResize);
    window.addEventListener('beforeunload', saveCurrentOrbState);
    window.addEventListener('pagehide', saveCurrentOrbState);
    reducedMotionQuery.addEventListener('change', onMotionChange);

    // Render & Physics loop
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
      }

      moodEnergy = Math.max(0, moodEnergy - dt * 0.6);
      sectionPulseRef.current = Math.max(0, sectionPulseRef.current - dt * 2.2);

      // 1. Flight Physics: follow cursor with inertia + stay strictly inside viewport
      const { halfW, halfH } = getWorldBounds();
      const boundX = Math.max(0.2, halfW - ORB_RADIUS * 1.15);
      const boundY = Math.max(0.2, halfH - ORB_RADIUS * 1.15);

      const driftX = prefersReduced ? 0 : Math.sin(elapsed * 0.55) * 0.14;
      const driftY = prefersReduced ? 0 : Math.cos(elapsed * 0.42) * 0.11;

      const destX = pointerActive ? targetWorld.x + driftX * 0.35 : Math.min(boundX, halfW * 0.42) + driftX;
      const destY = pointerActive ? targetWorld.y + driftY * 0.35 : 0.15 + driftY;

      // Soft attraction stiffness & damping (pauses tight following while denting directly)
      const followStiffness = prefersReduced ? 3.5 : 8.5;
      const followDamping = 4.6;
      const ax = (destX - posState.x) * followStiffness - posState.vx * followDamping;
      const ay = (destY - posState.y) * followStiffness - posState.vy * followDamping;

      posState.vx += ax * dt;
      posState.vy += ay * dt;
      posState.x += posState.vx * dt;
      posState.y += posState.vy * dt;

      // Soft viewport containment bounce
      if (posState.x > boundX) {
        posState.x = boundX;
        posState.vx *= -0.35;
      } else if (posState.x < -boundX) {
        posState.x = -boundX;
        posState.vx *= -0.35;
      }
      if (posState.y > boundY) {
        posState.y = boundY;
        posState.vy *= -0.35;
      } else if (posState.y < -boundY) {
        posState.y = -boundY;
        posState.vy *= -0.35;
      }

      orbGroup.position.set(posState.x, posState.y, 0);

      // Natural rotation driven by flight velocity + gentle spin
      if (!prefersReduced) {
        orbGroup.rotation.y += dt * (0.28 + sectionPulseRef.current * 0.8) + posState.vx * dt * 0.25;
        orbGroup.rotation.x += dt * 0.12 - posState.vy * dt * 0.25;
      }

      if (innerCoreMesh) {
        const vibe = moodVibeRef.current;
        if (vibe === 'bad') {
          coreMaterial.color.setHex(0xe11d48);
          coreMaterial.emissive.setHex(0xe11d48);
          coreMaterial.emissiveIntensity = 0.75 + moodEnergy * 0.45;
        } else if (vibe === 'good') {
          coreMaterial.color.setHex(0x10b981);
          coreMaterial.emissive.setHex(0x10b981);
          coreMaterial.emissiveIntensity = 0.65 + moodEnergy * 0.35;
        } else {
          coreMaterial.color.setHex(darkModeRef.current ? 0x6ea3ff : 0x2155cd);
          coreMaterial.emissive.setHex(darkModeRef.current ? 0x2563eb : 0x1d4ed8);
          coreMaterial.emissiveIntensity = 0.42;
        }
        if (!prefersReduced) {
          innerCoreMesh.rotation.y -= dt * 0.45;
          innerCoreMesh.rotation.x += dt * 0.22;
        }
      }
      if (innerRingMesh && !prefersReduced) {
        innerRingMesh.rotation.z += dt * 0.38;
      }

      // 2. Dent Raycasting & Vertex Spring Physics
      let hasHit = false;
      const pointerStillMoving = pointerActive && now - lastPointerMoveAt < 260;

      if (shellMesh && deform && pointerActive) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObject(shellMesh, false);
        if (hits.length > 0 && pointerStillMoving) {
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
              // Smooth bell-shaped dent inward along normal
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
          deform.needsNormalUpdate = true;
        }
      }

      // Throttled cross-page sessionStorage sync (~120ms)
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
