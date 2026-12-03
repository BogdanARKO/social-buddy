import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { NavSection } from '../types';
import { MoodVibe } from '../mood';

interface Background3DProps {
  activeSection: NavSection;
  darkMode: boolean;
}

interface CameraPreset {
  pos: [number, number, number];
  lookAt: [number, number, number];
  groupRot: [number, number, number];
}

const CAMERA_PRESETS: Record<NavSection, CameraPreset> = {
  overview: { pos: [3.2, 1.0, 6.2], lookAt: [-0.8, 0.0, 0], groupRot: [0.15, 0.2, 0] },
  progress: { pos: [4.5, 2.0, 5.5], lookAt: [-0.6, 0.25, 0], groupRot: [0.35, 0.9, -0.1] },
  assistant: { pos: [2.4, -0.7, 5.7], lookAt: [-1.0, -0.15, 0], groupRot: [-0.2, 1.5, 0.15] },
  selfcheck: { pos: [3.8, 0.4, 5.2], lookAt: [-0.7, 0.1, 0], groupRot: [0.1, 2.2, 0.22] },
  learn: { pos: [2.0, 2.3, 6.0], lookAt: [-0.9, 0.35, 0], groupRot: [0.42, 2.9, -0.15] },
  help: { pos: [4.1, -1.1, 5.8], lookAt: [-0.7, -0.25, 0], groupRot: [-0.22, 3.6, 0.1] },
  eyecare: { pos: [2.8, 0.2, 6.6], lookAt: [-0.8, 0.0, 0], groupRot: [0.05, 4.3, -0.18] },
  about: { pos: [3.5, 1.4, 5.3], lookAt: [-0.6, 0.2, 0], groupRot: [0.25, 5.1, 0.08] },
};

export default function Background3D({ activeSection, darkMode }: Background3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const targetPresetRef = useRef<CameraPreset>(CAMERA_PRESETS[activeSection]);
  const darkModeRef = useRef(darkMode);
  const moodVibeRef = useRef<MoodVibe>('neutral');

  useEffect(() => {
    targetPresetRef.current = CAMERA_PRESETS[activeSection] ?? CAMERA_PRESETS.overview;
  }, [activeSection]);

  const themeUpdaterRef = useRef<((isDark: boolean) => void) | null>(null);
  useEffect(() => {
    darkModeRef.current = darkMode;
    themeUpdaterRef.current?.(darkMode);
  }, [darkMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isMobile = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: isMobile ? 'low-power' : 'high-performance',
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(darkModeRef.current ? 0x0e100f : 0xf6f5f0, 0.075);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      40,
    );
    const initial = targetPresetRef.current;
    camera.position.set(...initial.pos);
    const currentLookAt = new THREE.Vector3(...initial.lookAt);
    camera.lookAt(currentLookAt);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, darkModeRef.current ? 0.65 : 0.9);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, darkModeRef.current ? 1.15 : 1.25);
    keyLight.position.set(5, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe08b4f, 0.55);
    rimLight.position.set(-5, -3, -2);
    scene.add(rimLight);

    // Dynamic mood PointLight inside the star/crystal
    const coreLight = new THREE.PointLight(0x3fb37b, 0, 12);
    coreLight.position.set(0, 0, 0);

    const rootGroup = new THREE.Group();
    rootGroup.position.set(1.85, 0, -1.1);
    rootGroup.rotation.set(...initial.groupRot);
    rootGroup.add(coreLight);
    scene.add(rootGroup);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    // 1. Centerpiece faceted crystal sphere + edge wireframe
    const coreGeo = new THREE.IcosahedronGeometry(1.08, 1);
    geometries.push(coreGeo);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: darkModeRef.current ? 0x3fb37b : 0x1a6b48,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.28,
      metalness: 0.12,
      clearcoat: 0.7,
      clearcoatRoughness: 0.18,
      transparent: true,
      opacity: darkModeRef.current ? 0.26 : 0.18,
      flatShading: true,
    });
    materials.push(coreMat);
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreMesh);

    const wireGeo = new THREE.IcosahedronGeometry(1.095, 1);
    geometries.push(wireGeo);
    const wireMat = new THREE.MeshBasicMaterial({
      color: darkModeRef.current ? 0x3fb37b : 0x1a6b48,
      wireframe: true,
      transparent: true,
      opacity: darkModeRef.current ? 0.24 : 0.16,
    });
    materials.push(wireMat);
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    rootGroup.add(wireMesh);

    // Radiant glow halo sphere (visible when moodVibe === 'good')
    const haloGeo = new THREE.SphereGeometry(1.42, 24, 24);
    geometries.push(haloGeo);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x4ade80,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    materials.push(haloMat);
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    rootGroup.add(haloMesh);

    // 2. Explosion Shards (24 faceted shards that blast outward when moodVibe === 'bad')
    const shardGeo = new THREE.TetrahedronGeometry(0.28, 0);
    geometries.push(shardGeo);
    const shardMat = new THREE.MeshPhysicalMaterial({
      color: 0xe5484d,
      emissive: 0xd9383a,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.15,
      transparent: true,
      opacity: 0,
      flatShading: true,
    });
    materials.push(shardMat);

    const shards: Array<{
      mesh: THREE.Mesh;
      dir: THREE.Vector3;
      rotSpeed: THREE.Vector3;
      dist: number;
    }> = [];

    for (let i = 0; i < 24; i++) {
      const mesh = new THREE.Mesh(shardGeo, shardMat);
      // Fibonacci sphere direction for even 360-degree explosion
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 24);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const dir = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.sin(phi) * Math.sin(theta),
        Math.cos(phi),
      ).normalize();
      const rotSpeed = new THREE.Vector3(
        (Math.sin(i * 1.7) + 1.2) * 1.6,
        (Math.cos(i * 2.3) + 1.2) * 1.8,
        (Math.sin(i * 3.1) + 1.1) * 1.4,
      );
      mesh.visible = false;
      rootGroup.add(mesh);
      shards.push({ mesh, dir, rotSpeed, dist: 2.2 + (i % 5) * 0.45 });
    }

    // 3. Three orbital rings + satellite orbs
    const ringConfigs = [
      { radius: 1.85, tube: 0.02, tilt: [0.6, 0.2, 0.1], isAmber: false, opacity: 0.28 },
      { radius: 2.38, tube: 0.015, tilt: [-0.45, 0.5, 0.3], isAmber: true, opacity: 0.26 },
      { radius: 2.95, tube: 0.013, tilt: [0.2, -0.7, 0.4], isAmber: false, opacity: 0.18 },
    ];

    const ringSegs = isMobile ? 64 : 128;
    const rings: THREE.Mesh[] = [];
    const satGeo = new THREE.SphereGeometry(0.068, 16, 16);
    geometries.push(satGeo);

    ringConfigs.forEach((cfg) => {
      const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 14, ringSegs);
      geometries.push(geo);
      const colorHex = cfg.isAmber
        ? darkModeRef.current
          ? 0xe08b4f
          : 0xb8621b
        : darkModeRef.current
          ? 0x3fb37b
          : 0x1a6b48;

      const mat = new THREE.MeshPhysicalMaterial({
        color: colorHex,
        emissive: 0x000000,
        emissiveIntensity: 0,
        roughness: 0.28,
        metalness: 0.18,
        clearcoat: 0.5,
        transparent: true,
        opacity: cfg.opacity,
      });
      materials.push(mat);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(cfg.tilt[0], cfg.tilt[1], cfg.tilt[2]);

      const sat = new THREE.Mesh(satGeo, mat);
      sat.position.set(cfg.radius, 0, 0);
      mesh.add(sat);

      rootGroup.add(mesh);
      rings.push(mesh);
    });

    // 4. Floating diamond crystals
    const pebbleSpecs = [
      { pos: [-2.4, 1.5, 0.6], scale: 0.26, isAmber: false },
      { pos: [2.2, -1.3, 0.8], scale: 0.22, isAmber: true },
      { pos: [-1.4, -1.8, -1.0], scale: 0.32, isAmber: false },
      { pos: [1.6, 1.8, -0.8], scale: 0.2, isAmber: false },
      { pos: [0.2, -2.3, 1.2], scale: 0.18, isAmber: true },
      { pos: [-2.1, -0.2, 1.1], scale: 0.15, isAmber: true },
    ];

    const pebbles: Array<{ mesh: THREE.Mesh; baseY: number; speed: number; phase: number }> = [];
    pebbleSpecs.forEach((spec, idx) => {
      const geo = new THREE.OctahedronGeometry(spec.scale, 0);
      geometries.push(geo);
      const mat = new THREE.MeshPhysicalMaterial({
        color: spec.isAmber
          ? darkModeRef.current
            ? 0xe08b4f
            : 0xb8621b
          : darkModeRef.current
            ? 0x3fb37b
            : 0x1a6b48,
        emissive: 0x000000,
        emissiveIntensity: 0,
        roughness: 0.32,
        metalness: 0.12,
        clearcoat: 0.5,
        transparent: true,
        opacity: darkModeRef.current ? 0.3 : 0.2,
        flatShading: true,
      });
      materials.push(mat);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      rootGroup.add(mesh);
      pebbles.push({ mesh, baseY: spec.pos[1], speed: 0.55 + idx * 0.14, phase: idx * 1.2 });
    });

    // Theme updater
    themeUpdaterRef.current = (isDark: boolean) => {
      fog.color.setHex(isDark ? 0x0e100f : 0xf6f5f0);
      ambientLight.intensity = isDark ? 0.65 : 0.9;
      keyLight.intensity = isDark ? 1.15 : 1.25;

      const mossHex = isDark ? 0x3fb37b : 0x1a6b48;
      const amberHex = isDark ? 0xe08b4f : 0xb8621b;

      coreMat.color.setHex(mossHex);
      wireMat.color.setHex(mossHex);

      rings.forEach((r, i) => {
        const m = r.material as THREE.MeshPhysicalMaterial;
        m.color.setHex(ringConfigs[i].isAmber ? amberHex : mossHex);
      });
      pebbles.forEach((p, i) => {
        const m = p.mesh.material as THREE.MeshPhysicalMaterial;
        m.color.setHex(pebbleSpecs[i].isAmber ? amberHex : mossHex);
      });
    };

    // Mood listener
    let explosionProgress = 0; // 0 = intact, 1 = exploded
    let glowProgress = 0; // 0 = calm, 1 = radiant glow
    let shockwaveFlash = 0;

    const onMoodEvent = (e: Event) => {
      const vibe = (e as CustomEvent<MoodVibe>).detail;
      if (vibe === 'bad' && moodVibeRef.current !== 'bad') {
        shockwaveFlash = 1.0;
      }
      moodVibeRef.current = vibe;
    };
    window.addEventListener('social-buddy-mood', onMoodEvent);

    // Cursor, typing & scroll tracking
    const targetPointer = { x: 0, y: 0 };
    const smoothPointer = { x: 0, y: 0 };
    let scrollFactor = 0;
    let typingEnergy = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetPointer.x = (e.clientX / window.innerWidth - 0.5) * 1.4;
      targetPointer.y = (e.clientY / window.innerHeight - 0.5) * 1.0;
    };

    const onKeyDown = () => {
      typingEnergy = Math.min(1, typingEnergy + 0.45);
    };

    const onScroll = () => {
      scrollFactor = Math.min(1.2, window.scrollY / 650);
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    // Animation loop
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const desiredPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      elapsed += dt * (1 + typingEnergy * 2.2);
      typingEnergy = Math.max(0, typingEnergy - dt * 1.1);
      shockwaveFlash = Math.max(0, shockwaveFlash - dt * 1.4);

      const vibe = moodVibeRef.current;
      const targetExplosion = vibe === 'bad' ? 1 : 0;
      const targetGlow = vibe === 'good' ? 1 : 0;

      explosionProgress += (targetExplosion - explosionProgress) * (1 - Math.exp(-4.5 * dt));
      glowProgress += (targetGlow - glowProgress) * (1 - Math.exp(-3.0 * dt));

      const camDamp = 1 - Math.exp(-3.2 * dt);
      const ptrDamp = 1 - Math.exp(-5.0 * dt);

      smoothPointer.x += (targetPointer.x - smoothPointer.x) * ptrDamp;
      smoothPointer.y += (targetPointer.y - smoothPointer.y) * ptrDamp;

      const preset = targetPresetRef.current;
      desiredPos.set(
        preset.pos[0] + smoothPointer.x,
        preset.pos[1] - smoothPointer.y - scrollFactor * 0.45,
        preset.pos[2],
      );
      camera.position.lerp(desiredPos, camDamp);

      desiredLook.set(...preset.lookAt);
      currentLookAt.lerp(desiredLook, camDamp);
      camera.lookAt(currentLookAt);

      rootGroup.rotation.x +=
        (preset.groupRot[0] + smoothPointer.y * 0.75 + Math.sin(elapsed * 0.35) * 0.1 - rootGroup.rotation.x) *
        camDamp;
      rootGroup.rotation.y +=
        (preset.groupRot[1] + smoothPointer.x * 0.9 + elapsed * 0.12 - rootGroup.rotation.y) * camDamp;
      rootGroup.rotation.z += (preset.groupRot[2] - rootGroup.rotation.z) * camDamp;

      // Core intact state vs Exploded state vs Radiant Glow state
      const intactFactor = Math.max(0, 1 - explosionProgress * 1.35);
      const pulse = 1 + typingEnergy * 0.1 + glowProgress * Math.sin(elapsed * 2.6) * 0.06;
      const coreScale = Math.max(0.01, intactFactor * pulse);

      coreMesh.visible = intactFactor > 0.02;
      wireMesh.visible = intactFactor > 0.02;
      coreMesh.scale.setScalar(coreScale);
      wireMesh.scale.setScalar(coreScale);
      coreMesh.rotation.y = elapsed * (0.22 + glowProgress * 0.25);
      wireMesh.rotation.y = elapsed * (0.22 + glowProgress * 0.25);

      const baseOpacity = darkModeRef.current ? 0.26 : 0.18;
      coreMat.opacity = (baseOpacity + glowProgress * 0.38) * intactFactor;
      wireMat.opacity = ((darkModeRef.current ? 0.24 : 0.16) + glowProgress * 0.35) * intactFactor;
      coreMat.emissive.setHex(0x3fb37b);
      coreMat.emissiveIntensity = glowProgress * (0.9 + Math.sin(elapsed * 3.0) * 0.2);

      // Halo glow when mood is good
      haloMesh.visible = glowProgress > 0.02;
      haloMat.opacity = glowProgress * (0.14 + Math.sin(elapsed * 2.6) * 0.04);
      haloMesh.scale.setScalar(1 + glowProgress * 0.18 + Math.sin(elapsed * 2.6) * 0.05);

      // Core PointLight (radiant emerald on good mood, ember flash on bad explosion)
      if (explosionProgress > 0.15) {
        coreLight.color.setHex(0xe5484d);
        coreLight.intensity = explosionProgress * 1.6 + shockwaveFlash * 3.5;
      } else {
        coreLight.color.setHex(0x4ade80);
        coreLight.intensity = glowProgress * (2.6 + Math.sin(elapsed * 2.8) * 0.5);
      }

      // Explosion Shards
      const showShards = explosionProgress > 0.02;
      shardMat.opacity = Math.min(0.85, explosionProgress * 0.9);
      shards.forEach((s, idx) => {
        s.mesh.visible = showShards;
        if (!showShards) return;
        const spread = explosionProgress * s.dist;
        s.mesh.position.set(
          s.dir.x * spread,
          s.dir.y * spread + Math.sin(elapsed * 1.2 + idx) * 0.08 * explosionProgress,
          s.dir.z * spread,
        );
        s.mesh.rotation.x += dt * s.rotSpeed.x;
        s.mesh.rotation.y += dt * s.rotSpeed.y;
        s.mesh.rotation.z += dt * s.rotSpeed.z;
        s.mesh.scale.setScalar(0.4 + explosionProgress * 0.8);
      });

      // Orbital rings expand on explosion & glow on good mood
      rings.forEach((ring, i) => {
        const ringScale = 1 + explosionProgress * 0.32 + glowProgress * 0.06;
        ring.scale.setScalar(ringScale);
        ring.rotation.z +=
          dt * (0.16 + i * 0.08 + typingEnergy * 0.55 + glowProgress * 0.25) * (i % 2 === 0 ? 1 : -1);
        const rm = ring.material as THREE.MeshPhysicalMaterial;
        rm.emissive.setHex(explosionProgress > 0.2 ? 0xe5484d : 0x3fb37b);
        rm.emissiveIntensity = explosionProgress > 0.2 ? explosionProgress * 0.35 : glowProgress * 0.45;
      });

      pebbles.forEach((p) => {
        p.mesh.position.y = p.baseY + Math.sin(elapsed * p.speed + p.phase) * 0.22;
        p.mesh.rotation.x += dt * (0.35 + typingEnergy * 0.65);
        p.mesh.rotation.y += dt * (0.45 + typingEnergy * 0.65);
        const pm = p.mesh.material as THREE.MeshPhysicalMaterial;
        pm.emissive.setHex(glowProgress > 0.2 ? 0x4ade80 : 0x000000);
        pm.emissiveIntensity = glowProgress * 0.4;
      });

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else {
        lastTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('social-buddy-mood', onMoodEvent);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      themeUpdaterRef.current = null;

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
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
