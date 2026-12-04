import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RotateCw, Eye, Sparkles, Layers, Sliders, Maximize2, Shield } from 'lucide-react';

export default function Dental3DViewer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [explodedView, setExplodedView] = useState(false);
  const [activeMaterial, setActiveMaterial] = useState<'ceramic' | 'gold' | 'titanium'>('ceramic');
  const [autoRotate, setAutoRotate] = useState(true);
  const [viewMode, setViewMode] = useState<'molar' | 'implant' | 'smile'>('molar');
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toothGroupRef = useRef<THREE.Group | null>(null);
  const crownMeshRef = useRef<THREE.Mesh | null>(null);
  const rootMeshRef = useRef<THREE.Mesh | null>(null);
  const screwMeshRef = useRef<THREE.Mesh | null>(null);
  const gumMeshRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // Software WebGL Guard
    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);
    scene.fog = new THREE.FogExp2(0xf8fafc, 0.035);

    // Camera setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 2, 6);

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Studio Environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 + 0.1;
    controls.minDistance = 3;
    controls.maxDistance = 12;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfffaed, 2.0);
    keyLight.position.set(4, 8, 5);
    keyLight.castShadow = !isSoftwareGl;
    if (keyLight.castShadow) {
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 1.2);
    fillLight.position.set(-5, 4, -3);
    scene.add(fillLight);

    const hemLight = new THREE.HemisphereLight(0xffffff, 0x93c5fd, 0.8);
    scene.add(hemLight);

    // Ground Contact Shadow
    const shadowGeo = new THREE.PlaneGeometry(5, 5);
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.35)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(canvas);
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -1.8;
    scene.add(shadowMesh);

    // Composite 3-12 Part Procedural Tooth / Implant Group
    const toothGroup = new THREE.Group();
    scene.add(toothGroup);
    toothGroupRef.current = toothGroup;

    // 1. Crown Mesh (Primary Molar Shape)
    const crownGeo = new THREE.CylinderGeometry(0.9, 1.1, 1.2, 32);
    const crownMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.15,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      transmission: 0.1,
      ior: 1.55
    });
    const crownMesh = new THREE.Mesh(crownGeo, crownMat);
    crownMesh.position.y = 0.6;
    crownMesh.castShadow = true;
    crownMesh.receiveShadow = true;
    toothGroup.add(crownMesh);
    crownMeshRef.current = crownMesh;

    // 2. Root Mesh (Secondary read)
    const rootGeo = new THREE.ConeGeometry(0.9, 1.8, 32);
    const rootMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      roughness: 0.4,
      metalness: 0.1
    });
    const rootMesh = new THREE.Mesh(rootGeo, rootMat);
    rootMesh.position.y = -0.6;
    rootMesh.scale.set(1, 1, 0.8);
    rootMesh.castShadow = true;
    toothGroup.add(rootMesh);
    rootMeshRef.current = rootMesh;

    // 3. Titanium Implant Screw (Accent detail)
    const screwGeo = new THREE.CylinderGeometry(0.3, 0.2, 2.0, 16);
    const screwMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.2,
      metalness: 0.95
    });
    const screwMesh = new THREE.Mesh(screwGeo, screwMat);
    screwMesh.position.y = -0.5;
    screwMesh.visible = false;
    toothGroup.add(screwMesh);
    screwMeshRef.current = screwMesh;

    // 4. Gumline Mesh (Base support)
    const gumGeo = new THREE.TorusGeometry(1.6, 0.5, 16, 48);
    const gumMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      roughness: 0.6,
      metalness: 0.05
    });
    const gumMesh = new THREE.Mesh(gumGeo, gumMat);
    gumMesh.rotation.x = Math.PI / 2;
    gumMesh.position.y = -0.2;
    gumMesh.receiveShadow = true;
    toothGroup.add(gumMesh);
    gumMeshRef.current = gumMesh;

    // Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      if (autoRotate && toothGroupRef.current) {
        toothGroupRef.current.rotation.y += delta * 0.4;
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    // Resize handler
    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [autoRotate]);

  // Handle Material Change
  useEffect(() => {
    if (!crownMeshRef.current) return;
    const mat = crownMeshRef.current.material as THREE.MeshPhysicalMaterial;
    if (activeMaterial === 'ceramic') {
      mat.color.setHex(0xffffff);
      mat.roughness = 0.15;
      mat.metalness = 0.05;
      mat.clearcoat = 1.0;
    } else if (activeMaterial === 'gold') {
      mat.color.setHex(0xfbbf24);
      mat.roughness = 0.2;
      mat.metalness = 0.85;
      mat.clearcoat = 0.5;
    } else if (activeMaterial === 'titanium') {
      mat.color.setHex(0xcfd8dc);
      mat.roughness = 0.25;
      mat.metalness = 0.9;
      mat.clearcoat = 0.3;
    }
  }, [activeMaterial]);

  // Handle Exploded View & Mode Change
  useEffect(() => {
    if (!crownMeshRef.current || !rootMeshRef.current || !screwMeshRef.current) return;

    if (viewMode === 'implant') {
      crownMeshRef.current.visible = false;
      rootMeshRef.current.visible = false;
      screwMeshRef.current.visible = true;
    } else {
      crownMeshRef.current.visible = true;
      rootMeshRef.current.visible = true;
      screwMeshRef.current.visible = false;
    }

    if (explodedView) {
      crownMeshRef.current.position.y = 1.2;
      rootMeshRef.current.position.y = -1.2;
    } else {
      crownMeshRef.current.position.y = 0.6;
      rootMeshRef.current.position.y = -0.6;
    }
  }, [explodedView, viewMode]);

  return (
    <div className="relative w-full h-[520px] rounded-3xl overflow-hidden shadow-2xl bg-slate-900 border border-slate-800">
      
      {/* 3D Canvas Mount */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top Floating Badge */}
      <div className="absolute top-4 left-4 z-10 bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-2xl border border-slate-700/60 text-white flex items-center gap-2.5 shadow-lg">
        <Sparkles className="w-4 h-4 text-sky-400 animate-pulse" />
        <span className="text-xs font-bold uppercase tracking-wider font-['Outfit']">Interactive 3D Dental Anatomy</span>
      </div>

      {/* Collapse/Expand Toggle Button */}
      <button 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute top-4 right-4 z-10 bg-slate-900/80 backdrop-blur-md text-white px-3.5 py-2 rounded-xl border border-slate-700/60 text-xs font-semibold hover:bg-slate-800 transition-all flex items-center gap-1.5 shadow-lg"
      >
        <Layers className="w-4 h-4 text-teal-400" />
        <span>{isCollapsed ? 'Show Controls' : 'Hide Controls'}</span>
      </button>

      {/* Collapsible Bottom Control Dock */}
      <div className={`absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20 w-[94%] max-w-2xl bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-2xl p-4 shadow-2xl transition-all duration-300 ${isCollapsed ? 'translate-y-28 opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'}`}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center text-white text-xs">
          
          {/* View Mode */}
          <div className="space-y-1">
            <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Anatomy Mode</span>
            <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700">
              <button 
                onClick={() => setViewMode('molar')}
                className={`flex-1 py-1.5 rounded-lg font-semibold transition-all ${viewMode === 'molar' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:text-white'}`}
              >
                Molar
              </button>
              <button 
                onClick={() => setViewMode('implant')}
                className={`flex-1 py-1.5 rounded-lg font-semibold transition-all ${viewMode === 'implant' ? 'bg-teal-600 text-white' : 'text-slate-300 hover:text-white'}`}
              >
                Implant
              </button>
            </div>
          </div>

          {/* Material Finish */}
          <div className="space-y-1">
            <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Crown Material</span>
            <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700">
              <button 
                onClick={() => setActiveMaterial('ceramic')}
                className={`flex-1 py-1.5 rounded-lg font-semibold transition-all ${activeMaterial === 'ceramic' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:text-white'}`}
              >
                Ceramic
              </button>
              <button 
                onClick={() => setActiveMaterial('gold')}
                className={`flex-1 py-1.5 rounded-lg font-semibold transition-all ${activeMaterial === 'gold' ? 'bg-amber-600 text-white' : 'text-slate-300 hover:text-white'}`}
              >
                Gold
              </button>
              <button 
                onClick={() => setActiveMaterial('titanium')}
                className={`flex-1 py-1.5 rounded-lg font-semibold transition-all ${activeMaterial === 'titanium' ? 'bg-slate-600 text-white' : 'text-slate-300 hover:text-white'}`}
              >
                Titanium
              </button>
            </div>
          </div>

          {/* Actions: Exploded & Rotation */}
          <div className="space-y-1">
            <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Inspection</span>
            <div className="flex gap-2">
              <button 
                onClick={() => setExplodedView(!explodedView)}
                className={`flex-1 py-2 px-3 rounded-xl font-semibold border transition-all ${explodedView ? 'bg-teal-600 border-teal-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'}`}
              >
                Exploded View
              </button>
              <button 
                onClick={() => setAutoRotate(!autoRotate)}
                className={`px-3 py-2 rounded-xl border transition-all ${autoRotate ? 'bg-sky-600 border-sky-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'}`}
                title="Toggle Auto Rotation"
              >
                <RotateCw className={`w-4 h-4 ${autoRotate ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
