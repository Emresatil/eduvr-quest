"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Box, Move3d, RotateCcw } from "lucide-react";
import { createStudioEnvironment } from "@/components/modules/labs/three/pbrAssets";

export interface ThreeSceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
}

export interface ThreeSceneInstance<TState> {
  update: (state: TState, elapsed: number, delta: number) => void;
  onClick?: (
    raycaster: THREE.Raycaster,
    state: TState
  ) => void;
  dispose?: () => void;
}

export interface ThreeStageCanvasProps<TState> {
  state: TState;
  sceneKey: string;
  cameraPosition?: [number, number, number];
  cameraTarget?: [number, number, number];
  backdropImage?: string;
  backdropClassName?: string;
  backdropStyle?: React.CSSProperties;
  buildScene: (
    ctx: ThreeSceneContext,
    initialState: TState
  ) => ThreeSceneInstance<TState>;
  children?: React.ReactNode;
}

function disposeMaterial(mat: THREE.Material) {
  const std = mat as THREE.MeshPhysicalMaterial;
  if (std.map) std.map.dispose();
  if (std.bumpMap) std.bumpMap.dispose();
  if (std.normalMap) std.normalMap.dispose();
  if (std.roughnessMap) std.roughnessMap.dispose();
  if (std.metalnessMap) std.metalnessMap.dispose();
  if (std.emissiveMap) std.emissiveMap.dispose();
  if (std.alphaMap) std.alphaMap.dispose();
  mat.dispose();
}

function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        for (const mat of mesh.material) {
          disposeMaterial(mat);
        }
      } else {
        disposeMaterial(mesh.material);
      }
    }
  });
}

export function ThreeStageCanvas<TState>({
  state,
  sceneKey,
  cameraPosition = [0, 2.4, 7.6],
  cameraTarget = [0, 0, 0],
  backdropImage,
  backdropClassName = "opacity-40",
  backdropStyle,
  buildScene,
  children,
}: ThreeStageCanvasProps<TState>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<TState>(state);
  const buildSceneRef = useRef(buildScene);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const defaultCamPosRef = useRef(cameraPosition);
  const defaultTargetRef = useRef(cameraTarget);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    buildSceneRef.current = buildScene;
  }, [buildScene]);

  useEffect(() => {
    defaultCamPosRef.current = cameraPosition;
    defaultTargetRef.current = cameraTarget;
  }, [cameraPosition, cameraTarget]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setWebglFailed(true));
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 260);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.touchAction = "pan-y";
    container.appendChild(canvas);

    const scene = new THREE.Scene();

    // HDR PMREM Stüdyo Ortam Yansıması (altın, krom, cam ve su materyalleri için)
    const studioEnv = createStudioEnvironment(renderer);
    scene.environment = studioEnv;
    scene.environmentIntensity = 1.15;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const [cx, cy, cz] = defaultCamPosRef.current;
    const [tx, ty, tz] = defaultTargetRef.current;
    camera.position.set(cx, cy, cz);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(tx, ty, tz);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.enableZoom = false; // Sayfa kaydırmasını bozmaz
    controls.enablePan = false;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.rotateSpeed = 0.72;
    controls.update();
    controlsRef.current = controls;

    // Sinematik 3 Noktalı Stüdyo Işıklandırması + Yumuşak Gölge
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.75);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4d6, 1.85);
    keyLight.position.set(6, 10, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 28;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0006;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.25);
    rimLight.position.set(-7, 5, -6);
    scene.add(rimLight);

    const warmFill = new THREE.PointLight(0xf59e0b, 4.5, 16, 1.5);
    warmFill.position.set(4.5, 1.2, 4.5);
    scene.add(warmFill);

    const instance = buildSceneRef.current(
      { scene, camera, renderer },
      stateRef.current
    );

    // 3B nesnelere doğrudan tıklama desteği (sürükleme ile tıklamayı ayırır)
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let pointerDownX = 0;
    let pointerDownY = 0;

    function handlePointerDown(ev: PointerEvent) {
      pointerDownX = ev.clientX;
      pointerDownY = ev.clientY;
    }

    function handlePointerUp(ev: PointerEvent) {
      if (!instance.onClick) return;
      const dist = Math.hypot(ev.clientX - pointerDownX, ev.clientY - pointerDownY);
      if (dist > 7) return; // Kamera döndürme sürüklemesi — tıklama değil
      const rect = canvas.getBoundingClientRect();
      ndc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      instance.onClick(raycaster, stateRef.current);
    }

    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointerup", handlePointerUp);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 200);
        const h = Math.max(entry.contentRect.height, 200);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // Görünüm dışındayken GPU'yu yormamak için otomatik duraklatma
    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    function animate(now: number) {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible) {
        lastTime = now;
        return;
      }
      const delta = Math.min(0.05, (now - lastTime) / 1000);
      const elapsed = (now - startTime) / 1000;
      lastTime = now;

      instance.update(stateRef.current, elapsed, delta);
      controls.update();
      renderer.render(scene, camera);
    }

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointerup", handlePointerUp);
      io.disconnect();
      resizeObserver.disconnect();
      controls.dispose();
      instance.dispose?.();
      disposeObject3D(scene);
      studioEnv.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
      controlsRef.current = null;
      cameraRef.current = null;
    };
  }, [sceneKey]);

  function handleResetCamera() {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const [cx, cy, cz] = defaultCamPosRef.current;
    const [tx, ty, tz] = defaultTargetRef.current;
    cam.position.set(cx, cy, cz);
    ctrl.target.set(tx, ty, tz);
    ctrl.update();
  }

  return (
    <div className="relative h-80 w-full overflow-hidden bg-[#040714] sm:h-96">
      {/* AAA Sinematik Ortam Arka Planı */}
      {backdropImage ? (
        <Image
          src={backdropImage}
          alt="3B Laboratuvar Ortam Derinliği"
          fill
          sizes="(max-width: 1024px) 100vw, 840px"
          style={backdropStyle}
          className={`pointer-events-none object-cover transition-all duration-500 ${backdropClassName}`}
        />
      ) : null}

      {/* Sinematik derinlik vinyeti & hafif atmosfer ışığı */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,rgba(56,189,248,0.1)_0%,rgba(4,7,20,0.45)_54%,rgba(4,7,20,0.86)_100%)]" />

      {/* Canlı Three.js WebGL PBR + HDR Canvas Container */}
      <div
        ref={containerRef}
        className="relative z-10 h-full w-full cursor-grab active:cursor-grabbing"
      />

      {webglFailed ? (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/90 p-6 text-center text-xs text-slate-300">
          <Box className="h-8 w-8 text-cyan-400" />
          <p className="mt-2 font-bold text-white">
            WebGL 3D motoru bu tarayıcı ortamında başlatılamadı.
          </p>
          <p className="mt-1 text-slate-400">
            Aşağıdaki sürgü ve kontrollerle deneyi sorunsuz tamamlayabilirsin.
          </p>
        </div>
      ) : null}

      {/* Alt Sağ: 360° Kamera Kontrol İpucu + Sıfırla */}
      <div className="pointer-events-none absolute right-3 bottom-3 z-20 flex items-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-slate-950/80 px-2.5 py-1 text-[10px] font-bold text-cyan-200 shadow-sm">
          <Move3d className="h-3 w-3 text-amber-300" />
          3D Sahneyi Fareyle Döndür
        </span>
        <button
          type="button"
          onClick={handleResetCamera}
          title="3D Kamerayı Sıfırla"
          aria-label="3D Kamerayı Sıfırla"
          className="pointer-events-auto inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/20 bg-slate-950/85 text-slate-300 transition hover:border-amber-300 hover:text-white"
        >
          <RotateCcw className="h-3 w-3" />
        </button>
      </div>

      {/* İsteğe bağlı HUD katmanları */}
      {children}
    </div>
  );
}
