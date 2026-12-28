import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { ArtworkMood, FrameStyle } from '../../services/storage/types';

interface ArtworkViewer3DProps {
  imageUrl: string;
  title: string;
  frameStyle: FrameStyle;
  mood: ArtworkMood;
  accentColor?: string;
}

function createWoodCanvasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#5D4430';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 180; i++) {
    const y = (i / 180) * 512;
    const shade = (Math.sin(i * 0.45) + 1) * 0.5;
    ctx.strokeStyle = shade > 0.5 ? 'rgba(28, 18, 10, 0.28)' : 'rgba(140, 106, 74, 0.16)';
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + Math.sin(i) * 5, 340, y - Math.cos(i) * 5, 512, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createSilkCanvasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#E2DDD1';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(100, 96, 90, 0.11)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 256; i += 4) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  for (let j = 0; j < 256; j += 6) {
    ctx.beginPath();
    ctx.moveTo(j, 0);
    ctx.lineTo(j, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 5);
  return tex;
}

export function ArtworkViewer3D({
  imageUrl,
  title,
  frameStyle,
  mood,
}: ArtworkViewer3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const autoRotateRef = useRef(false);
  const pointerTiltRef = useRef({ x: 0, y: 0 });

  const [activeFrame, setActiveFrame] = useState<FrameStyle>(frameStyle);
  const [loading, setLoading] = useState(true);
  const [webglError, setWebglError] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      queueMicrotask(() => {
        if (!disposed) {
          setWebglError(true);
          setLoading(false);
        }
      });
      return () => {
        disposed = true;
      };
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 560;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#121212');

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 50);
    camera.position.set(0.32, 0.1, 3.35);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.65;
    controls.maxDistance = 5.4;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 1.05;
    controlsRef.current = controls;

    // Gallery lighting calibrated to mood temperature
    const ambient = new THREE.AmbientLight('#FAF6EE', 1.25);
    scene.add(ambient);

    const keyColor =
      mood === 'warm' ? '#FFE9CC' : mood === 'festive' ? '#FFF1D6' : '#F4F7FA';
    const keyLight = new THREE.DirectionalLight(keyColor, 1.55);
    keyLight.position.set(2.4, 3.5, 3.2);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#D8D4CC', 0.55);
    rimLight.position.set(-2.5, -1.2, -2.6);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const woodTex = createWoodCanvasTexture();
    const silkTex = createSilkCanvasTexture();
    const disposables: Array<{ dispose: () => void }> = [woodTex, silkTex];

    const buildFrameAssembly = (artTexture: THREE.Texture, aspect: number) => {
      while (rootGroup.children.length > 0) {
        rootGroup.remove(rootGroup.children[0]);
      }

      const maxH = 1.55;
      const maxW = 1.55;
      let artW = maxH * aspect;
      let artH = maxH;
      if (artW > maxW) {
        artW = maxW;
        artH = maxW / aspect;
      }

      const woodMat = new THREE.MeshStandardMaterial({
        map: woodTex,
        roughness: 0.54,
        metalness: 0.04,
      });
      const darkWoodMat = new THREE.MeshStandardMaterial({
        color: '#3D2B1D',
        roughness: 0.45,
        metalness: 0.08,
      });
      const matBoardMat = new THREE.MeshStandardMaterial({
        color: '#FAF8F3',
        roughness: 0.92,
      });
      const backBoardMat = new THREE.MeshStandardMaterial({
        color: '#2A2825',
        roughness: 0.88,
      });
      const artMat = new THREE.MeshStandardMaterial({
        map: artTexture,
        roughness: 0.85,
        metalness: 0.0,
      });

      disposables.push(woodMat, darkWoodMat, matBoardMat, backBoardMat, artMat);

      if (activeFrame === 'wood') {
        const matPad = 0.14;
        const innerW = artW + matPad * 2;
        const innerH = artH + matPad * 2;
        const barThickness = 0.062;
        const frameDepth = 0.098;

        const backGeo = new THREE.BoxGeometry(innerW + 0.02, innerH + 0.02, 0.025);
        const backMesh = new THREE.Mesh(backGeo, backBoardMat);
        backMesh.position.z = -0.025;
        rootGroup.add(backMesh);

        const matGeo = new THREE.BoxGeometry(innerW, innerH, 0.015);
        const matMesh = new THREE.Mesh(matGeo, matBoardMat);
        matMesh.position.z = -0.005;
        rootGroup.add(matMesh);

        const artGeo = new THREE.PlaneGeometry(artW, artH);
        const artMesh = new THREE.Mesh(artGeo, artMat);
        artMesh.position.z = 0.006;
        rootGroup.add(artMesh);

        const topBarGeo = new THREE.BoxGeometry(innerW + barThickness * 2, barThickness, frameDepth);
        const topBar = new THREE.Mesh(topBarGeo, woodMat);
        topBar.position.set(0, innerH / 2 + barThickness / 2, 0.018);

        const bottomBar = new THREE.Mesh(topBarGeo, woodMat);
        bottomBar.position.set(0, -(innerH / 2 + barThickness / 2), 0.018);

        const sideBarGeo = new THREE.BoxGeometry(barThickness, innerH, frameDepth);
        const leftBar = new THREE.Mesh(sideBarGeo, woodMat);
        leftBar.position.set(-(innerW / 2 + barThickness / 2), 0, 0.018);

        const rightBar = new THREE.Mesh(sideBarGeo, woodMat);
        rightBar.position.set(innerW / 2 + barThickness / 2, 0, 0.018);

        rootGroup.add(topBar, bottomBar, leftBar, rightBar);

        const brassMat = new THREE.MeshStandardMaterial({
          color: '#B6995C',
          roughness: 0.35,
          metalness: 0.78,
        });
        const bracketGeo = new THREE.BoxGeometry(0.18, 0.032, 0.012);
        const bracketMesh = new THREE.Mesh(bracketGeo, brassMat);
        bracketMesh.position.set(0, innerH * 0.28, -0.04);
        rootGroup.add(bracketMesh);

        disposables.push(backGeo, matGeo, artGeo, topBarGeo, sideBarGeo, brassMat, bracketGeo);
      } else {
        const silkMat = new THREE.MeshStandardMaterial({
          map: silkTex,
          roughness: 0.85,
          side: THREE.DoubleSide,
        });
        const scrollW = artW + 0.18;
        const scrollH = artH + 0.44;
        const scrollGeo = new THREE.BoxGeometry(scrollW, scrollH, 0.014);
        const scrollMesh = new THREE.Mesh(scrollGeo, silkMat);
        scrollMesh.position.z = -0.005;
        rootGroup.add(scrollMesh);

        const artGeo = new THREE.PlaneGeometry(artW, artH);
        const artMesh = new THREE.Mesh(artGeo, artMat);
        artMesh.position.set(0, -0.02, 0.005);
        rootGroup.add(artMesh);

        const topRollerGeo = new THREE.CylinderGeometry(0.022, 0.022, scrollW + 0.08, 24);
        topRollerGeo.rotateZ(Math.PI / 2);
        const topRoller = new THREE.Mesh(topRollerGeo, darkWoodMat);
        topRoller.position.set(0, scrollH / 2 + 0.01, 0.006);

        const botRollerGeo = new THREE.CylinderGeometry(0.034, 0.034, scrollW + 0.14, 24);
        botRollerGeo.rotateZ(Math.PI / 2);
        const botRoller = new THREE.Mesh(botRollerGeo, darkWoodMat);
        botRoller.position.set(0, -(scrollH / 2 + 0.015), 0.01);

        const cordGeo = new THREE.TorusGeometry(0.14, 0.005, 8, 32, Math.PI);
        const cordMat = new THREE.MeshStandardMaterial({ color: '#6B6965', roughness: 0.8 });
        const cord = new THREE.Mesh(cordGeo, cordMat);
        cord.position.set(0, scrollH / 2 + 0.02, 0.005);

        rootGroup.add(topRoller, botRoller, cord);
        disposables.push(
          silkMat,
          scrollGeo,
          artGeo,
          topRollerGeo,
          botRollerGeo,
          cordGeo,
          cordMat
        );
      }
    };

    const loader = new THREE.TextureLoader();
    loader.load(
      imageUrl,
      (tex) => {
        if (disposed) return;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        disposables.push(tex);
        const img = tex.image as { width?: number; height?: number } | undefined;
        const aspect = img && img.width && img.height ? img.width / img.height : 0.75;
        buildFrameAssembly(tex, aspect);
        setLoading(false);
      },
      undefined,
      () => {
        if (!disposed) {
          setWebglError(true);
          setLoading(false);
        }
      }
    );

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    const handlePointerMove = (e: globalThis.PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      pointerTiltRef.current = { x: -ny * 0.08, y: nx * 0.1 };
    };

    const handlePointerLeave = () => {
      pointerTiltRef.current = { x: 0, y: 0 };
    };

    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerleave', handlePointerLeave);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      rootGroup.rotation.x += (pointerTiltRef.current.x - rootGroup.rotation.x) * 0.06;
      rootGroup.rotation.y += (pointerTiltRef.current.y - rootGroup.rotation.y) * 0.06;
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [imageUrl, activeFrame, mood]);

  const handleResetCamera = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(0.32, 0.1, 3.35);
    controlsRef.current.target.set(0, 0, 0);
    controlsRef.current.update();
  };

  if (webglError) {
    return (
      <div className="p-8 text-center space-y-4">
        <img
          src={imageUrl}
          alt={title}
          className="mx-auto max-h-[480px] object-contain"
        />
        <p className="text-xs text-[#9C9A95]">
          3D WebGL을 사용할 수 없는 환경이어서 2D 원작 뷰로 표시합니다.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="relative h-[460px] sm:h-[600px] w-full overflow-hidden">
        <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#121212] p-6">
            <img
              src={imageUrl}
              alt={title}
              className="max-h-[340px] object-contain opacity-80"
            />
            <p className="mt-4 text-[11px] tracking-[0.2em] uppercase text-[#9C9A95]">
              Rendering 3D Museum Frame...
            </p>
          </div>
        )}

        <div className="absolute top-4 left-4 flex items-center gap-4 text-[10px] tracking-[0.2em] uppercase">
          <button
            type="button"
            onClick={() => setActiveFrame('wood')}
            className={`pb-1 transition-colors cursor-pointer ${
              activeFrame === 'wood'
                ? 'text-[#F5F5F2] border-b border-[#B22222]'
                : 'text-[#9C9A95] hover:text-[#F5F5F2]'
            }`}
          >
            원목 액자
          </button>
          <button
            type="button"
            onClick={() => setActiveFrame('scroll')}
            className={`pb-1 transition-colors cursor-pointer ${
              activeFrame === 'scroll'
                ? 'text-[#F5F5F2] border-b border-[#B22222]'
                : 'text-[#9C9A95] hover:text-[#F5F5F2]'
            }`}
          >
            족자 표구
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#262626] pt-4 text-[#9C9A95]">
        <p className="text-[11px]">
          드래그로 360° 회전 · 스크롤/핀치로 확대하여 프레임 두께감과 뒷면을 확인하세요.
        </p>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.18em] uppercase text-[#F5F5F2] hover:text-[#B22222] transition-colors cursor-pointer"
          >
            {autoRotate ? (
              <>
                <Pause className="h-3 w-3" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-3 w-3" />
                Auto Rotate
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleResetCamera}
            className="inline-flex items-center gap-1 text-[10px] tracking-[0.18em] uppercase text-[#9C9A95] hover:text-[#F5F5F2] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
