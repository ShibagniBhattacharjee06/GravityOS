'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useHabitatStore } from '../../store/useHabitatStore';
import { Camera, Maximize2, RotateCcw, Activity, Download, Flame } from 'lucide-react';

export const HabitatViewport: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const { design, telemetry, analysis, themeMode } = useHabitatStore();

  const [cameraMode, setCameraMode] = useState<'ORBIT' | 'TOP' | 'SIDE' | 'FRONT'>('ORBIT');
  const [showFEAHeatmap, setShowFEAHeatmap] = useState(false);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const stationGroupRef = useRef<THREE.Group | null>(null);
  const torusMeshRef = useRef<THREE.Mesh | null>(null);
  const torusMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const rebuildRef = useRef<(() => void) | null>(null);
  const targetRadiusRef = useRef(design.radiusMeters);
  const targetRpmRef = useRef(design.rpm);

  const isDark = themeMode === 'DARK';

  useEffect(() => {
    targetRadiusRef.current = design.radiusMeters;
    targetRpmRef.current = design.rpm;
  }, [design.radiusMeters, design.rpm]);

  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(isDark ? 0x060810 : 0xf8fafc);
    scene.fog = new THREE.FogExp2(isDark ? 0x060810 : 0xf8fafc, 0.001);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 2000);
    camera.position.set(180, 120, 240);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    mountRef.current.innerHTML = '';
    mountRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 800;
    controls.minDistance = 30;
    controlsRef.current = controls;

    // Cinematic Lighting
    const sunLight = new THREE.DirectionalLight(0xfffaed, 2.8);
    sunLight.position.set(300, 200, 400);
    sunLight.castShadow = true;
    scene.add(sunLight);

    const ambientLight = new THREE.AmbientLight(0x1e293b, 0.6);
    scene.add(ambientLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
    rimLight.position.set(-300, -100, -200);
    scene.add(rimLight);

    // Starfield Background (Dark Mode)
    if (isDark) {
      const starGeometry = new THREE.BufferGeometry();
      const starCount = 1500;
      const starPositions = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount * 3; i += 3) {
        starPositions[i] = (Math.random() - 0.5) * 1600;
        starPositions[i + 1] = (Math.random() - 0.5) * 1600;
        starPositions[i + 2] = (Math.random() - 0.5) * 1600;
      }
      starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
      const starMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 1.2, transparent: true, opacity: 0.8 });
      const starField = new THREE.Points(starGeometry, starMaterial);
      scene.add(starField);
    }

    // Orbiting Background Planet (Mars)
    const planetGeometry = new THREE.SphereGeometry(180, 64, 64);
    const planetMaterial = new THREE.MeshStandardMaterial({ color: 0xcd5c5c, roughness: 0.8, metalness: 0.1 });
    const planet = new THREE.Mesh(planetGeometry, planetMaterial);
    planet.position.set(-450, -250, -500);
    scene.add(planet);

    // Station Group (rebuilt whenever the design changes; see rebuild effect below)
    const stationGroup = new THREE.Group();
    stationGroupRef.current = stationGroup;
    scene.add(stationGroup);

    const rebuild = () => {
      const d = useHabitatStore.getState().design;
      stationGroup.children.slice().forEach((c) => {
        stationGroup.remove(c);
        c.traverse((o) => {
          const m = o as THREE.Mesh;
          m.geometry?.dispose();
          (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []).forEach((x) => x.dispose());
        });
      });

      // Normalise: ring radius is always 100 scene units, so any design fits the camera.
      const k = 100 / d.radiusMeters;
      const R = 100;
      const decks = Math.max(1, d.deckCount || 1);
      const tubeR = Math.max(2.5, (decks * 3.5 * k) / 2); // 3.5 m per deck, min size for visibility
      const hubR = Math.max(6, 0.12 * R);

      const torusMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 });
      torusMaterialRef.current = torusMat;
      const torusMesh = new THREE.Mesh(new THREE.TorusGeometry(R, tubeR, 32, 128), torusMat);
      torusMesh.rotation.x = Math.PI / 2;
      torusMesh.castShadow = true;
      torusMeshRef.current = torusMesh;
      stationGroup.add(torusMesh);

      // Deck rings inside the tube
      for (let i = 1; i < decks; i++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(R, tubeR * 1.02, 8, 128),
          new THREE.MeshBasicMaterial({ color: 0x0f172a, wireframe: true, transparent: true, opacity: 0.35 })
        );
        ring.scale.set(1, 1, 1);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = ((i / decks) - 0.5) * tubeR * 2;
        stationGroup.add(ring);
      }

      // Hub
      const hubMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(hubR, hubR, hubR * 2.2, 32),
        new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.9, roughness: 0.2 })
      );
      stationGroup.add(hubMesh);

      // Solar wings sized from the real array area (5:1 aspect, split in two)
      const wingArea = (d.solarPanelAreaSqM || 0) / 2;
      if (wingArea > 0) {
        const L = Math.sqrt(5 * wingArea) * k;
        const W = L / 5;
        const wingMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.5, roughness: 0.1 });
        [1, -1].forEach((sgn) => {
          const wing = new THREE.Mesh(new THREE.BoxGeometry(L, 0.4, W), wingMat);
          wing.position.set(sgn * (hubR + L / 2), hubR * 1.4, 0);
          stationGroup.add(wing);
        });
      }

      // Spokes
      const spokeCount = d.spokeCount || 4;
      const spokeMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8 });
      for (let i = 0; i < spokeCount; i++) {
        const angle = (i * 2 * Math.PI) / spokeCount;
        const len = R - hubR;
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, len, 12), spokeMat);
        const mid = hubR + len / 2;
        spoke.position.set(mid * Math.cos(angle), 0, mid * Math.sin(angle));
        spoke.rotation.z = Math.PI / 2;
        spoke.rotation.y = -angle;
        stationGroup.add(spoke);
      }

      // Docked ship (visual only)
      const ship = new THREE.Group();
      const hull = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95 });
      ship.add(new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 14, 16), hull));
      const nose = new THREE.Mesh(new THREE.ConeGeometry(2, 5, 16), hull);
      nose.position.y = 9.5;
      ship.add(nose);
      ship.position.set(0, hubR * 1.1 + 8, 0);
      stationGroup.add(ship);
    };
    rebuildRef.current = rebuild;
    rebuild();

    let animId: number;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const rotSpeed = (targetRpmRef.current * 2 * Math.PI) / (60 * 60);
      if (stationGroupRef.current) stationGroupRef.current.rotation.y += rotSpeed;
      planet.rotation.y += 0.0002;

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
      renderer.dispose();
    };
  }, [themeMode]);

  // Rebuild geometry on any structural design change.
  useEffect(() => {
    rebuildRef.current?.();
  }, [design.radiusMeters, design.spokeCount, design.deckCount, design.solarPanelAreaSqM, themeMode]);

  // Colour: FEA heatmap if enabled, otherwise design-review status tint.
  useEffect(() => {
    const mat = torusMaterialRef.current;
    if (!mat) return;
    mat.emissive.setHex(0x000000);
    if (showFEAHeatmap) {
      const stress = analysis?.hoopStressMPa ?? 0;
      const allow = analysis ? analysis.hoopStressMPa * analysis.safetyMarginFactor : 1;
      const util = allow > 0 ? stress / allow : 0; // fraction of allowable stress used
      mat.color.setHex(util > 1 ? 0xef4444 : util > 0.6 ? 0xf59e0b : 0x10b981);
    } else {
      mat.color.setHex(0x94a3b8);
      if (analysis?.overall === 'FAIL') mat.emissive.setHex(0x5b1111);
      else if (analysis?.overall === 'WARN') mat.emissive.setHex(0x4a3508);
    }
  }, [showFEAHeatmap, analysis?.hoopStressMPa, analysis?.safetyMarginFactor, analysis?.overall, design.radiusMeters, design.spokeCount, design.deckCount, design.solarPanelAreaSqM, themeMode]);

  const setCameraPreset = (mode: 'ORBIT' | 'TOP' | 'SIDE' | 'FRONT') => {
    setCameraMode(mode);
    if (!cameraRef.current || !controlsRef.current) return;
    const camera = cameraRef.current;
    const controls = controlsRef.current;

    switch (mode) {
      case 'TOP': camera.position.set(0, 320, 0); break;
      case 'SIDE': camera.position.set(320, 0, 0); break;
      case 'FRONT': camera.position.set(0, 0, 320); break;
      case 'ORBIT': default: camera.position.set(180, 120, 240); break;
    }
    controls.target.set(0, 0, 0);
    controls.update();
  };

  // Export Viewport Screenshot PNG
  const handleTakeScreenshot = () => {
    if (!rendererRef.current) return;
    const dataUrl = rendererRef.current.domElement.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `gravityos_habitat_${design.radiusMeters}m_${design.rpm}rpm.png`;
    link.href = dataUrl;
    link.click();
  };

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden flex flex-col items-center justify-center p-2 border border-white/5 group bg-[#03050b]">
      {/* HUD Info Header */}
      <div className="hidden sm:block absolute top-3 left-3 z-10 space-y-1 backdrop-blur-md p-2.5 rounded-xl border font-sans text-xs bg-slate-950/70 border-white/10 max-w-[44%]">
        <div className="flex items-center gap-2 text-cyan-300 font-semibold tracking-wide">
          <span className="w-2 h-2 rounded-full bg-cyan-300 animate-pulse shadow-[0_0_10px_#22d3ee]"></span>
          ORBITAL VIEWPORT
        </div>
        <div className="text-slate-400 text-[11px] font-numeric">
          RADIUS: <span className={isDark ? 'text-white font-bold' : 'text-slate-900 font-bold'}>{design.radiusMeters}m</span> | ROTATION: <span className={isDark ? 'text-white font-bold' : 'text-slate-900 font-bold'}>{design.rpm} RPM</span>
        </div>
      </div>

      {/* Pinned Telemetry Labels */}
      <div className="absolute bottom-3 left-3 z-10 backdrop-blur-md p-3 rounded-xl border font-sans text-xs space-y-1 bg-slate-950/70 border-white/10">
        <div className="text-slate-400 text-[11px]">STATION TELEMETRY HUD</div>
        <div className="text-xl font-extrabold text-cyan-300 font-numeric">
          {(telemetry?.gravityG || 1.0).toFixed(2)} <span className="text-xs text-slate-400">g</span>
        </div>
        <div className="text-[11px] text-emerald-500 font-semibold">
          TANGENTIAL SPEED: <span className="font-numeric">{(telemetry?.tangentialVelocityMs || 42.0).toFixed(1)} m/s</span>
        </div>
      </div>

      {/* Viewport Toolbar Controls (FEA Heatmap + Camera Presets + Screenshot PNG) */}
      <div className="absolute top-3 right-3 left-3 sm:left-auto z-10 flex flex-wrap justify-end items-center gap-2 sm:max-w-[54%]">
        {/* FEA Stress Heatmap Toggle Button */}
        <button
          onClick={() => setShowFEAHeatmap(!showFEAHeatmap)}
          title="Toggle Structural FEA Stress Heatmap"
          className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
            showFEAHeatmap
              ? 'bg-amber-500 text-white border-amber-400 shadow-lg'
              : 'bg-slate-950/70 border-white/10 text-slate-300 hover:text-white hover:border-cyan-300/40 backdrop-blur-md'
          }`}
        >
          <Flame className={`w-3.5 h-3.5 ${showFEAHeatmap ? 'text-white' : 'text-amber-500'}`} />
          <span className="hidden md:inline-block">{showFEAHeatmap ? 'FEA Heatmap ON' : 'FEA Heatmap'}</span>
        </button>

        <button
          onClick={handleTakeScreenshot}
          title="Export Viewport Screenshot (PNG)"
          className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
            'bg-slate-950/70 border-white/10 text-slate-300 hover:text-white hover:border-cyan-300/40 backdrop-blur-md'
          }`}
        >
          <Camera className="w-3.5 h-3.5 text-blue-500" />
          <span className="hidden md:inline-block">Export PNG</span>
        </button>

        <div className="flex items-center gap-1 backdrop-blur-md p-1 rounded-xl border text-xs bg-slate-950/70 border-white/10">
          {['ORBIT', 'TOP', 'SIDE', 'FRONT'].map((m) => (
            <button
              key={m}
              onClick={() => setCameraPreset(m as any)}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                cameraMode === m ? 'bg-gradient-to-r from-blue-600/80 to-violet-600/80 text-white font-semibold shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div ref={mountRef} className="w-full h-full min-h-[460px] cursor-grab active:cursor-grabbing" />
    </div>
  );
};
