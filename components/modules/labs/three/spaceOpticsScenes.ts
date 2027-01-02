import * as THREE from "three";
import type {
  ThreeSceneContext,
  ThreeSceneInstance,
} from "@/components/modules/labs/three/ThreeStageCanvas";
import {
  alignCylinderBetween,
  createAmbientSparkles,
  createBrushedGoldMaps,
  createHologramLabel,
  createLabFloorTexture,
  createRampSurfaceTextures,
  createSoftGlowTexture,
  type HologramLabelHandle,
} from "@/components/modules/labs/three/pbrAssets";

export interface Orbit3DState {
  angle: number;
  targetAngle: number;
  targetPhaseName: string;
  phaseName: string;
  isInZone: boolean;
}

export interface Angle3DState {
  mode: "LASER" | "BRIDGE" | "RAMP";
  angle: number;
  targetAngle: number;
  isInZone: boolean;
  surfaceId: "ice" | "wood" | "carpet" | "sand";
  surfaceLabel: string;
}

function createEarthPbrMaps(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  cloudsMap: THREE.CanvasTexture;
} {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d");

  const b = document.createElement("canvas");
  b.width = 1024;
  b.height = 512;
  const bCtx = b.getContext("2d");

  const cl = document.createElement("canvas");
  cl.width = 512;
  cl.height = 256;
  const clCtx = cl.getContext("2d");

  if (ctx && bCtx && clCtx) {
    // Derin okyanus gradyanı
    const ocean = ctx.createLinearGradient(0, 0, 0, 512);
    ocean.addColorStop(0, "#e0f2fe");
    ocean.addColorStop(0.08, "#38bdf8");
    ocean.addColorStop(0.24, "#0369a1");
    ocean.addColorStop(0.5, "#1e3a8a");
    ocean.addColorStop(0.78, "#0369a1");
    ocean.addColorStop(0.93, "#bae6fd");
    ocean.addColorStop(1, "#f8fafc");
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, 1024, 512);

    bCtx.fillStyle = "#303030";
    bCtx.fillRect(0, 0, 1024, 512);

    // Kıtalar (organik çoklu küme + çöl/dağ tonları)
    const continents: [number, number, number, number, string][] = [
      [200, 185, 92, 58, "#15803d"],
      [255, 220, 64, 42, "#22c55e"],
      [278, 325, 58, 78, "#16a34a"],
      [515, 168, 108, 52, "#15803d"],
      [555, 290, 74, 88, "#ca8a04"],
      [560, 325, 58, 52, "#15803d"],
      [740, 188, 128, 66, "#166534"],
      [780, 232, 74, 44, "#a16207"],
      [845, 345, 62, 42, "#d97706"],
      [420, 110, 48, 28, "#cbd5e1"],
    ];

    for (const [x, y, rx, ry, col] of continents) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0.22, 0, Math.PI * 2);
      ctx.fill();

      // Kıyı şeridi detayı
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 6;
      ctx.stroke();

      // Kabartma (dağ yükseltileri)
      bCtx.fillStyle = "#b8b8b8";
      bCtx.beginPath();
      bCtx.ellipse(x, y, rx * 0.92, ry * 0.92, 0.22, 0, Math.PI * 2);
      bCtx.fill();

      bCtx.fillStyle = "#ffffff";
      bCtx.beginPath();
      bCtx.ellipse(x + rx * 0.1, y - ry * 0.1, rx * 0.45, ry * 0.35, 0.3, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Kıta içi yeşil/sarı benek dokusu
    for (let i = 0; i < 240; i += 1) {
      const cx = (i * 113) % 1024;
      const cy = 70 + ((i * 67) % 370);
      ctx.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.08)";
      ctx.beginPath();
      ctx.arc(cx, cy, 8 + (i % 14), 0, Math.PI * 2);
      ctx.fill();
    }

    // Ayrı dönen bulut katmanı (alfa kanallı)
    clCtx.clearRect(0, 0, 512, 256);
    for (let i = 0; i < 42; i += 1) {
      const x = (i * 57) % 512;
      const y = 30 + ((i * 39) % 196);
      const rx = 26 + (i % 24);
      const ry = 7 + (i % 9);
      const g = clCtx.createRadialGradient(x, y, 2, x, y, rx);
      g.addColorStop(0, "rgba(255,255,255,0.85)");
      g.addColorStop(0.6, "rgba(224,242,254,0.42)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      clCtx.fillStyle = g;
      clCtx.save();
      clCtx.translate(x, y);
      clCtx.scale(1, ry / rx);
      clCtx.beginPath();
      clCtx.arc(0, 0, rx, 0, Math.PI * 2);
      clCtx.fill();
      clCtx.restore();
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(b);
  const cloudsMap = new THREE.CanvasTexture(cl);
  cloudsMap.colorSpace = THREE.SRGBColorSpace;

  return { map, bumpMap, cloudsMap };
}

function createMoonPbrMaps(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d");

  const b = document.createElement("canvas");
  b.width = 512;
  b.height = 256;
  const bCtx = b.getContext("2d");

  if (ctx && bCtx) {
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(0, 0, 512, 256);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 512, 256);

    // Geniş bazalt denizleri (Maria)
    for (const [x, y, rx, ry] of [
      [140, 105, 72, 46],
      [295, 130, 88, 52],
      [410, 95, 58, 42],
    ]) {
      ctx.fillStyle = "rgba(100,116,139,0.42)";
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 48 Katmanlı Gerçekçi 3B Krater (çukur koyu, kenar halka yüksek!)
    for (let i = 0; i < 48; i += 1) {
      const x = (i * 89.3 + 22) % 490 + 10;
      const y = (i * 47.7 + 18) % 220 + 18;
      const r = 4 + (i % 15) * 1.4;

      ctx.fillStyle = "rgba(148,163,184,0.75)";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(241,245,249,0.75)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      bCtx.fillStyle = "#353535";
      bCtx.beginPath();
      bCtx.arc(x, y, r * 0.85, 0, Math.PI * 2);
      bCtx.fill();
      bCtx.strokeStyle = "#e8e8e8";
      bCtx.lineWidth = 2.5;
      bCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(b);
  return { map, bumpMap };
}

function createSunPlasmaTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 512, 256);
    g.addColorStop(0, "#fef08a");
    g.addColorStop(0.5, "#f59e0b");
    g.addColorStop(1, "#ea580c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);

    for (let i = 0; i < 160; i += 1) {
      const x = (i * 67) % 512;
      const y = (i * 43) % 256;
      const r = 8 + (i % 18);
      const rg = ctx.createRadialGradient(x, y, 1, x, y, r);
      rg.addColorStop(0, i % 2 === 0 ? "rgba(255,251,235,0.65)" : "rgba(194,65,12,0.45)");
      rg.addColorStop(1, "rgba(245,158,11,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/* ============================================================================
 * 1. AAA 3D ORBIT OBSERVATORY (Astrolabe + Bulutlu Dünya + Koronalı Güneş + Kraterli Ay)
 * ========================================================================== */
export function createOrbit3DScene(
  { scene }: ThreeSceneContext,
  initial: Orbit3DState
): ThreeSceneInstance<Orbit3DState> {
  const goldMaps = createBrushedGoldMaps();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    map: goldMaps.map,
    bumpMap: goldMaps.bumpMap,
    bumpScale: 0.025,
    metalness: 0.92,
    roughness: 0.2,
  });

  // Yumuşak Parlayan 3B Yıldız Alanı (additive yuvarlak yıldızlar)
  const stars = createAmbientSparkles(180, 26, 14, 24, "#bae6fd");
  scene.add(stars);

  // Altta İhtişamlı Altın Astrolabe / Planetaryum Tabanı
  const floorTex = createLabFloorTexture();
  const orreryDisk = new THREE.Mesh(
    new THREE.CylinderGeometry(3.85, 4.1, 0.14, 64),
    new THREE.MeshStandardMaterial({
      map: floorTex,
      metalness: 0.55,
      roughness: 0.34,
      transparent: true,
      opacity: 0.72,
    })
  );
  orreryDisk.position.y = -1.65;
  scene.add(orreryDisk);

  const orreryOuterRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.88, 0.055, 14, 80),
    goldMat
  );
  orreryOuterRing.rotation.x = Math.PI / 2;
  orreryOuterRing.position.y = -1.58;
  scene.add(orreryOuterRing);

  // Sol Tarafta Alevli 3B Güneş + Çift Katmanlı Additive Korona Parlaması
  const sunTex = createSunPlasmaTexture();
  const sunGroup = new THREE.Group();
  sunGroup.position.set(-6.15, 0.05, 0);

  const sunCore = new THREE.Mesh(
    new THREE.SphereGeometry(1.48, 40, 40),
    new THREE.MeshBasicMaterial({ map: sunTex })
  );
  const coronaTex = createSoftGlowTexture("#fffbeb", "#f59e0b", "rgba(234,88,12,0)");
  const sunCorona = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: coronaTex,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sunCorona.scale.set(6.2, 6.2, 1);

  const sunFlareTex = createSoftGlowTexture("#ffffff", "#fef08a", "rgba(250,204,21,0)");
  const sunFlare = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: sunFlareTex,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sunFlare.scale.set(9.5, 2.2, 1);

  sunGroup.add(sunCore, sunCorona, sunFlare);
  scene.add(sunGroup);

  const sunLight = new THREE.PointLight(0xfff4d6, 95, 36, 1.35);
  sunLight.position.set(-5.4, 0.15, 0);
  sunLight.castShadow = true;
  scene.add(sunLight);

  // Merkezde Fotogerçekçi 3B Dünya + Dönen Bulut Katmanı + Atmosfer Halesi
  const earthMaps = createEarthPbrMaps();
  const earthGroup = new THREE.Group();
  earthGroup.rotation.z = 0.34;
  scene.add(earthGroup);

  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(1.06, 48, 48),
    new THREE.MeshPhysicalMaterial({
      map: earthMaps.map,
      bumpMap: earthMaps.bumpMap,
      bumpScale: 0.055,
      roughness: 0.45,
      metalness: 0.08,
      clearcoat: 0.35,
      clearcoatRoughness: 0.25,
    })
  );
  earth.castShadow = true;
  earth.receiveShadow = true;
  earthGroup.add(earth);

  const clouds = new THREE.Mesh(
    new THREE.SphereGeometry(1.095, 40, 40),
    new THREE.MeshStandardMaterial({
      map: earthMaps.cloudsMap,
      transparent: true,
      opacity: 0.72,
      roughness: 0.9,
      depthWrite: false,
    })
  );
  earthGroup.add(clouds);

  const atmosGlowTex = createSoftGlowTexture("rgba(56,189,248,0)", "rgba(56,189,248,0.55)", "rgba(14,165,233,0)");
  const earthAtmos = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: atmosGlowTex,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  earthAtmos.scale.set(2.95, 2.95, 1);
  scene.add(earthAtmos);

  // Altın & Camgöbeği Çift Yörünge Halkası
  const orbitRadius = 3.05;
  const orbitRingMain = new THREE.Mesh(
    new THREE.TorusGeometry(orbitRadius, 0.028, 12, 96),
    goldMat
  );
  orbitRingMain.rotation.x = Math.PI / 2;
  const orbitRingGlow = new THREE.Mesh(
    new THREE.TorusGeometry(orbitRadius, 0.055, 10, 96),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
    })
  );
  orbitRingGlow.rotation.x = Math.PI / 2;
  scene.add(orbitRingMain, orbitRingGlow);

  // Hedef Evre 3B Kilit Nişangâhı
  const targetRad = (initial.targetAngle * Math.PI) / 180;
  const targetRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.042, 16, 48),
    new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.9,
    })
  );
  targetRing.rotation.x = Math.PI / 2;
  targetRing.position.set(
    -Math.cos(targetRad) * orbitRadius,
    0,
    -Math.sin(targetRad) * orbitRadius
  );
  scene.add(targetRing);

  // Kabartmalı 3B Kraterli Ay (Güneş ışığından gerçekçi evre gölgesi alır!)
  const moonMaps = createMoonPbrMaps();
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 40, 40),
    new THREE.MeshStandardMaterial({
      map: moonMaps.map,
      bumpMap: moonMaps.bumpMap,
      bumpScale: 0.06,
      roughness: 0.9,
      metalness: 0.03,
    })
  );
  moon.castShadow = true;
  moon.receiveShadow = true;
  scene.add(moon);

  const moonGlowTex = createSoftGlowTexture("#ffffff", "#38bdf8", "rgba(56,189,248,0)");
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: moonGlowTex,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  moonHalo.scale.set(1.55, 1.55, 1);
  scene.add(moonHalo);

  // 3B Holografik Gök Cismi Etiketleri
  const sunLbl = createHologramLabel("Güneş (Işık Kaynağı)", { tone: "gold", scale: 1.7 });
  sunLbl.sprite.position.set(-4.6, 1.95, 0);
  const earthLbl = createHologramLabel("Dünya", { subtitle: "Merkez", tone: "cyan", scale: 1.45 });
  earthLbl.sprite.position.set(0, 1.65, 0);
  const targetLbl = createHologramLabel(`Hedef: ${initial.targetPhaseName}`, {
    subtitle: `${initial.targetAngle}° Konumu`,
    tone: "gold",
    scale: 1.75,
  });
  targetLbl.sprite.position.set(
    -Math.cos(targetRad) * orbitRadius,
    -1.05,
    -Math.sin(targetRad) * orbitRadius
  );
  const moonLbl = createHologramLabel("Ay", {
    subtitle: `${initial.angle}° · ${initial.phaseName}`,
    tone: "cyan",
    scale: 1.7,
  });
  scene.add(sunLbl.sprite, earthLbl.sprite, targetLbl.sprite, moonLbl.sprite);

  return {
    update(state, elapsed, delta) {
      earth.rotation.y += delta * 0.28;
      clouds.rotation.y += delta * 0.36;
      sunCore.rotation.y += delta * 0.14;
      sunTex.offset.x = elapsed * 0.04;
      stars.rotation.y += delta * 0.015;
      orreryOuterRing.rotation.z += delta * 0.1;

      const coronaPulse = 6.1 + Math.sin(elapsed * 2.2) * 0.32;
      sunCorona.scale.set(coronaPulse, coronaPulse, 1);

      const rad = (state.angle * Math.PI) / 180;
      const mx = -Math.cos(rad) * orbitRadius;
      const mz = -Math.sin(rad) * orbitRadius;
      const my = Math.sin(elapsed * 1.5) * 0.06;
      moon.position.set(mx, my, mz);
      moon.rotation.y = -rad + Math.PI;

      moonHalo.position.set(mx, my, mz);
      (moonHalo.material as THREE.SpriteMaterial).color.setHex(
        state.isInZone ? 0x34d399 : 0x38bdf8
      );

      moonLbl.sprite.position.set(mx, my + 0.95, mz);
      moonLbl.updateText(
        `Ay (${state.angle}°)`,
        state.phaseName,
        state.isInZone ? "emerald" : "cyan"
      );

      targetLbl.updateText(
        state.isInZone ? `✓ ${state.targetPhaseName} Kilitli!` : `Hedef: ${state.targetPhaseName}`,
        `${state.targetAngle}° Konumu`,
        state.isInZone ? "emerald" : "gold"
      );

      const tMat = targetRing.material as THREE.MeshBasicMaterial;
      tMat.color.setHex(state.isInZone ? 0x34d399 : 0xfbbf24);
      targetRing.scale.setScalar(1 + Math.sin(elapsed * 3.8) * 0.09);
    },
    dispose() {
      sunLbl.dispose();
      earthLbl.dispose();
      targetLbl.dispose();
      moonLbl.dispose();
    },
  };
}

/* ============================================================================
 * 2. AAA 3D ANGLE LAB (LASER OPTICS / TRUSS BRIDGE / PBR FRICTION RAMP)
 * ========================================================================== */
export function createAngle3DScene(
  { scene }: ThreeSceneContext,
  initial: Angle3DState
): ThreeSceneInstance<Angle3DState> {
  const goldMaps = createBrushedGoldMaps();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    map: goldMaps.map,
    bumpMap: goldMaps.bumpMap,
    bumpScale: 0.03,
    metalness: 0.92,
    roughness: 0.2,
  });

  const floorTex = createLabFloorTexture();
  const baseStage = new THREE.Mesh(
    new THREE.CylinderGeometry(5.1, 5.4, 0.2, 56),
    new THREE.MeshStandardMaterial({
      map: floorTex,
      metalness: 0.5,
      roughness: 0.34,
    })
  );
  baseStage.position.y = -1.68;
  baseStage.receiveShadow = true;
  scene.add(baseStage);

  const stageRim = new THREE.Mesh(
    new THREE.TorusGeometry(5.12, 0.055, 12, 72),
    goldMat
  );
  stageRim.rotation.x = Math.PI / 2;
  stageRim.position.y = -1.58;
  scene.add(stageRim);

  /* --------------------------------------------------------------------------
   * 2A. LASER OPTICS BENCH
   * ------------------------------------------------------------------------ */
  if (initial.mode === "LASER") {
    const mirrorBase = new THREE.Mesh(
      new THREE.BoxGeometry(5.4, 0.2, 1.7),
      goldMat
    );
    mirrorBase.position.set(0, -1.44, 0);
    mirrorBase.receiveShadow = true;
    scene.add(mirrorBase);

    // Ultra-Yansıtıcı Clearcoat Optik Ayna Yüzeyi
    const mirrorGlass = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 0.06, 1.38),
      new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        emissive: 0x0284c7,
        emissiveIntensity: 0.28,
        roughness: 0.03,
        metalness: 0.96,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
      })
    );
    mirrorGlass.position.set(0, -1.32, 0);
    scene.add(mirrorGlass);

    // Dikey Normal Ekseni + Altın Açıölçer Yarım Çemberi
    const normalBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 3.8, 10),
      new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.5 })
    );
    normalBar.position.set(0, 0.62, 0);
    scene.add(normalBar);

    const protractor = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.028, 12, 64, Math.PI),
      goldMat
    );
    protractor.position.set(0, -1.28, 0);
    scene.add(protractor);

    // Çok Parçalı Bilim-Kurgu Pirinç Lazer Topu
    const cannonGroup = new THREE.Group();
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.26, 0.84, 24),
      goldMat
    );
    const coolingRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.038, 10, 24),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.2,
      })
    );
    coolingRing1.rotation.x = Math.PI / 2;
    coolingRing1.position.y = 0.14;
    const coolingRing2 = coolingRing1.clone();
    coolingRing2.position.y = -0.14;
    cannonGroup.add(barrel, coolingRing1, coolingRing2);
    scene.add(cannonGroup);

    // Üç Katmanlı Hacimsel Lazer Demetleri (Beyaz Çekirdek + İç Glow + Dış Additive Hale)
    const incCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 1, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    const incGlow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 1, 12),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const refCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 1, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    const refGlow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 1, 12),
      new THREE.MeshBasicMaterial({
        color: 0xf43f5e,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(incCore, incGlow, refCore, refGlow);

    // Aynada Lazer Yansıma Patlama Parıltısı (Additive Lens Flare!)
    const hitPoint = new THREE.Vector3(0, -1.28, 0);
    const flareTex = createSoftGlowTexture("#ffffff", "#38bdf8", "rgba(56,189,248,0)");
    const impactFlare = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flareTex,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    impactFlare.position.copy(hitPoint);
    impactFlare.scale.set(1.45, 1.45, 1);
    scene.add(impactFlare);

    const impactLight = new THREE.PointLight(0x38bdf8, 12, 8);
    impactLight.position.set(0, -0.95, 0.35);
    scene.add(impactLight);

    // Hedef Kristal Fotodedektör Sensörü + Çift Dönen Altın İris Halkası
    const targetRad = (initial.targetAngle * Math.PI) / 180;
    const sensorDist = 3.4;
    const sensorPos = new THREE.Vector3(
      Math.sin(targetRad) * sensorDist,
      -1.28 + Math.cos(targetRad) * sensorDist,
      0
    );
    const sensorGroup = new THREE.Group();
    sensorGroup.position.copy(sensorPos);

    const sensorLens = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.3, 1),
      new THREE.MeshPhysicalMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 0.75,
        roughness: 0.1,
        metalness: 0.4,
        clearcoat: 1,
      })
    );
    const sensorRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.032, 12, 40),
      goldMat
    );
    const sensorRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.58, 0.02, 10, 40),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    const sensorGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flareTex,
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sensorGlow.scale.set(1.5, 1.5, 1);
    sensorGroup.add(sensorLens, sensorRing1, sensorRing2, sensorGlow);
    scene.add(sensorGroup);

    // 14 Additive Parlayan Foton Kıvılcımı
    const photons: THREE.Sprite[] = [];
    for (let i = 0; i < 14; i += 1) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: flareTex,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      sp.scale.set(0.32, 0.32, 1);
      scene.add(sp);
      photons.push(sp);
    }

    // 3B Holografik Optik Etiketler
    const laserLabels: HologramLabelHandle[] = [];
    const srcLbl = createHologramLabel("Lazer Kaynağı", {
      subtitle: `Gelme: ${initial.angle}°`,
      tone: "cyan",
      scale: 1.65,
    });
    const normLbl = createHologramLabel("Yüzey Normali (0°)", {
      tone: "indigo",
      scale: 1.55,
    });
    normLbl.sprite.position.set(0, 2.35, 0);
    const mirrorLbl = createHologramLabel("Düz Optik Ayna", {
      tone: "gold",
      scale: 1.55,
    });
    mirrorLbl.sprite.position.set(0, -1.78, 0.95);
    const sensorLbl = createHologramLabel(`Hedef Sensör (${initial.targetAngle}°)`, {
      subtitle: "Fotodedektör",
      tone: "gold",
      scale: 1.75,
    });
    sensorLbl.sprite.position.set(sensorPos.x + 0.35, sensorPos.y + 0.88, 0);
    laserLabels.push(srcLbl, normLbl, mirrorLbl, sensorLbl);
    scene.add(srcLbl.sprite, normLbl.sprite, mirrorLbl.sprite, sensorLbl.sprite);

    return {
      update(state, elapsed) {
        const rad = (state.angle * Math.PI) / 180;
        const beamLen = 3.65;
        const srcPos = new THREE.Vector3(
          -Math.sin(rad) * beamLen,
          -1.28 + Math.cos(rad) * beamLen,
          0
        );
        const refPos = new THREE.Vector3(
          Math.sin(rad) * beamLen,
          -1.28 + Math.cos(rad) * beamLen,
          0
        );

        alignCylinderBetween(incCore, srcPos, hitPoint);
        alignCylinderBetween(incGlow, srcPos, hitPoint);
        alignCylinderBetween(refCore, hitPoint, refPos);
        alignCylinderBetween(refGlow, hitPoint, refPos);

        cannonGroup.position.copy(srcPos);
        const aimDir = new THREE.Vector3().subVectors(hitPoint, srcPos).normalize();
        cannonGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), aimDir);

        srcLbl.sprite.position.set(srcPos.x - 0.15, srcPos.y + 0.72, 0);
        srcLbl.updateText("Lazer Kaynağı", `Gelme = Yansıma: ${state.angle}°`, "cyan");
        sensorLbl.updateText(
          state.isInZone ? "✓ Sensör Kilitli!" : `Hedef Sensör (${state.targetAngle}°)`,
          state.isInZone ? "Tam İsabet" : "Yansıyan ışını hizala",
          state.isInZone ? "emerald" : "gold"
        );

        const activeHex = state.isInZone ? 0x34d399 : 0xf43f5e;
        (refGlow.material as THREE.MeshBasicMaterial).color.setHex(activeHex);
        impactLight.color.setHex(state.isInZone ? 0x34d399 : 0x38bdf8);
        const fPulse = 1.35 + Math.sin(elapsed * 8) * 0.2;
        impactFlare.scale.set(fPulse, fPulse, 1);

        const lMat = sensorLens.material as THREE.MeshPhysicalMaterial;
        lMat.color.setHex(state.isInZone ? 0x10b981 : 0xf59e0b);
        lMat.emissive.setHex(state.isInZone ? 0x34d399 : 0xd97706);
        lMat.emissiveIntensity = state.isInZone ? 1.5 : 0.65;
        (sensorRing2.material as THREE.MeshBasicMaterial).color.setHex(
          state.isInZone ? 0x34d399 : 0xfbbf24
        );
        (sensorGlow.material as THREE.SpriteMaterial).color.setHex(
          state.isInZone ? 0x34d399 : 0xfbbf24
        );
        sensorRing1.rotation.x = elapsed * 1.4;
        sensorRing2.rotation.y = -elapsed * 1.8;
        sensorGlow.scale.setScalar(state.isInZone ? 2.1 + Math.sin(elapsed * 6) * 0.25 : 1.3);

        for (let i = 0; i < photons.length; i += 1) {
          const t = (elapsed * 1.5 + i / photons.length) % 1;
          if (t < 0.5) {
            photons[i].position.lerpVectors(srcPos, hitPoint, t * 2);
            (photons[i].material as THREE.SpriteMaterial).color.setHex(0x38bdf8);
          } else {
            photons[i].position.lerpVectors(hitPoint, refPos, (t - 0.5) * 2);
            (photons[i].material as THREE.SpriteMaterial).color.setHex(activeHex);
          }
        }
      },
      dispose() {
        for (const l of laserLabels) l.dispose();
      },
    };
  }

  /* --------------------------------------------------------------------------
   * 2B. STEEL TRUSS BRIDGE GIRDER (Çapraz Kafes Kiriş + Hidrolik Mafsal)
   * ------------------------------------------------------------------------ */
  if (initial.mode === "BRIDGE") {
    const steelDark = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.78,
      roughness: 0.3,
    });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.34, 1.9), steelDark);
    deck.position.set(0, -1.42, 0);
    deck.receiveShadow = true;
    scene.add(deck);

    // Altın Köprü Korkulukları
    for (const rz of [-0.88, 0.88]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.08, 0.08), goldMat);
      rail.position.set(0, -1.16, rz);
      scene.add(rail);
    }

    const protractor = new THREE.Mesh(
      new THREE.TorusGeometry(2.35, 0.03, 12, 60, Math.PI),
      goldMat
    );
    protractor.position.set(0, -1.24, 0);
    scene.add(protractor);

    // Hidrolik Altın Mafsal Göbeği
    const pivotHub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.95, 28),
      goldMat
    );
    pivotHub.rotation.x = Math.PI / 2;
    pivotHub.position.set(0, -1.24, 0);
    scene.add(pivotHub);

    // Açık Kafes Çelik Kiriş Grubu (2 Ana Flanj + Çapraz X-Destekleri + Parlayan Gerilim Çekirdeği!)
    const girderGroup = new THREE.Group();
    girderGroup.position.set(0, -1.24, 0);

    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xbe123c,
      emissiveIntensity: 0.65,
      metalness: 0.72,
      roughness: 0.24,
    });

    for (const fx of [-0.22, 0.22]) {
      const flange = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.25, 0.42), steelDark);
      flange.position.set(fx, 1.62, 0);
      flange.castShadow = true;
      girderGroup.add(flange);
    }

    // 6 Adet Çapraz Kafes Çubuğu (X-Bracing)
    for (let s = 0; s < 5; s += 1) {
      const y0 = 0.25 + s * 0.58;
      const y1 = y0 + 0.58;
      const d1 = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1, 8), goldMat);
      alignCylinderBetween(d1, new THREE.Vector3(-0.2, y0, 0.18), new THREE.Vector3(0.2, y1, 0.18));
      const d2 = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1, 8), goldMat);
      alignCylinderBetween(d2, new THREE.Vector3(0.2, y0, 0.18), new THREE.Vector3(-0.2, y1, 0.18));
      girderGroup.add(d1, d2);
    }

    // Gerilim Durumunu Gösteren Işıklı İç Çekirdek + Üst Altın Başlık
    const energyCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 3.1, 14),
      coreMat
    );
    energyCore.position.set(0, 1.58, 0);
    const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 1), goldMat);
    cap.position.set(0, 3.3, 0);
    girderGroup.add(energyCore, cap);
    scene.add(girderGroup);

    // 90° Hedef Hologram Çerçevesi
    const ghost = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 3.28, 0.5),
      new THREE.MeshBasicMaterial({
        color: 0x34d399,
        wireframe: true,
        transparent: true,
        opacity: 0.32,
      })
    );
    ghost.position.set(0, 0.38, 0);
    scene.add(ghost);

    const girderLbl = createHologramLabel("Taşıyıcı Kiriş", {
      subtitle: `Açı: ${initial.angle}°`,
      tone: "rose",
      scale: 1.85,
    });
    const targetGuideLbl = createHologramLabel("Hedef: 90° Dik Açı", {
      tone: "emerald",
      scale: 1.65,
    });
    targetGuideLbl.sprite.position.set(1.95, 1.95, 0);
    const pivotLbl = createHologramLabel("Hidrolik Mafsal & Tabliye", {
      tone: "gold",
      scale: 1.75,
    });
    pivotLbl.sprite.position.set(0, -1.78, 0.9);
    scene.add(girderLbl.sprite, targetGuideLbl.sprite, pivotLbl.sprite);

    return {
      update(state, elapsed) {
        const targetRot = ((90 - state.angle) * Math.PI) / 180;
        girderGroup.rotation.z += (targetRot - girderGroup.rotation.z) * 0.14;

        coreMat.color.setHex(state.isInZone ? 0x10b981 : 0xf43f5e);
        coreMat.emissive.setHex(state.isInZone ? 0x34d399 : 0xe11d48);
        coreMat.emissiveIntensity = state.isInZone
          ? 0.95 + Math.sin(elapsed * 5) * 0.25
          : 0.55;

        const tipX = -Math.sin(girderGroup.rotation.z) * 3.55;
        const tipY = -1.24 + Math.cos(girderGroup.rotation.z) * 3.55;
        girderLbl.sprite.position.set(tipX, tipY + 0.45, 0);
        girderLbl.updateText(
          `Çelik Kiriş: ${state.angle}°`,
          state.isInZone ? "✓ 90° Yapısal Denge!" : "Gerilim Yüksek — 90°'ye Getir",
          state.isInZone ? "emerald" : "rose"
        );
      },
      dispose() {
        girderLbl.dispose();
        targetGuideLbl.dispose();
        pivotLbl.dispose();
      },
    };
  }

  /* --------------------------------------------------------------------------
   * 2C. PBR TEXTURED FRICTION RAMP + CHROME-BRONZE SPHERE + SPEED TRAIL
   * ------------------------------------------------------------------------ */
  const rampTextures = createRampSurfaceTextures();
  const surfaceMeta = {
    ice: { roughness: 0.06, clearcoat: 1.0, speed: 1.55 },
    wood: { roughness: 0.48, clearcoat: 0.35, speed: 1.05 },
    carpet: { roughness: 0.92, clearcoat: 0.0, speed: 0.65 },
    sand: { roughness: 0.98, clearcoat: 0.0, speed: 0.4 },
  } as const;

  const rampPivot = new THREE.Group();
  rampPivot.position.set(2.65, -1.45, 0);

  const rampMat = new THREE.MeshPhysicalMaterial({
    map: rampTextures.ice,
    roughness: 0.06,
    metalness: 0.12,
    clearcoat: 1,
  });
  const rampBoard = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.24, 1.7), rampMat);
  rampBoard.position.set(-2.9, 0, 0);
  rampBoard.receiveShadow = true;
  rampPivot.add(rampBoard);

  // Altın kenar korkuluk rayları
  for (const rz of [-0.82, 0.82]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.16, 0.1), goldMat);
    rail.position.set(-2.9, 0.16, rz);
    rampPivot.add(rail);
  }

  // Parlak Ayna-Krom Altın Küre (HDR Stüdyoyu yansıtır!)
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 36, 36),
    new THREE.MeshPhysicalMaterial({
      color: 0xfbbf24,
      map: goldMaps.map,
      metalness: 0.96,
      roughness: 0.12,
      clearcoat: 1,
    })
  );
  ball.position.set(-5.3, 0.46, 0);
  ball.castShadow = true;
  rampPivot.add(ball);

  // Hız İzi Additive Parıltı Sprite'ları
  const trailTex = createSoftGlowTexture("#ffffff", "#38bdf8", "rgba(56,189,248,0)");
  const trailSprites: THREE.Sprite[] = [];
  for (let i = 0; i < 6; i += 1) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: trailTex,
        transparent: true,
        opacity: 0.55 - i * 0.08,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const sz = 0.58 - i * 0.07;
    sp.scale.set(sz, sz, 1);
    rampPivot.add(sp);
    trailSprites.push(sp);
  }

  // Rampa altında hidrolik destek pistonu
  const piston = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.16, 1, 16),
    goldMat
  );
  scene.add(piston);
  scene.add(rampPivot);

  const rampLbl = createHologramLabel("Deney Rampası", {
    subtitle: `${initial.angle}° · ${initial.surfaceLabel}`,
    tone: "cyan",
    scale: 1.9,
  });
  rampLbl.sprite.position.set(-0.2, 1.55, 0);
  const ballLbl = createHologramLabel("Taş Top", { tone: "gold", scale: 1.3 });
  ballLbl.sprite.position.set(-5.3, 1.15, 0);
  rampPivot.add(ballLbl.sprite);
  scene.add(rampLbl.sprite);

  let rollProgress = 0;
  let lastSurfaceId: Angle3DState["surfaceId"] = "ice";

  return {
    update(state, _elapsed, delta) {
      const rad = (state.angle * Math.PI) / 180;
      const targetRot = -rad;
      rampPivot.rotation.z += (targetRot - rampPivot.rotation.z) * 0.14;

      if (state.surfaceId !== lastSurfaceId) {
        lastSurfaceId = state.surfaceId;
        rampMat.map = rampTextures[state.surfaceId];
        rampMat.needsUpdate = true;
      }
      const s = surfaceMeta[state.surfaceId];
      rampMat.roughness = s.roughness;
      rampMat.clearcoat = s.clearcoat;

      rampLbl.updateText(
        `Yüzey: ${state.surfaceLabel} · Eğim: ${state.angle}°`,
        state.isInZone ? "✓ 30° Hedef Eğim Kilitli!" : `Hedef Eğim: ${state.targetAngle}°`,
        state.isInZone ? "emerald" : "cyan"
      );

      const curRot = -rampPivot.rotation.z;
      const tipX = 2.65 - Math.cos(curRot) * 4.4;
      const tipY = -1.45 + Math.sin(curRot) * 4.4;
      alignCylinderBetween(
        piston,
        new THREE.Vector3(tipX, -1.58, 0),
        new THREE.Vector3(tipX, Math.max(-1.42, tipY), 0)
      );

      const speed = Math.max(0.25, Math.sin(rad)) * s.speed * 1.15;
      rollProgress = (rollProgress + delta * speed) % 1.25;
      const clamped = Math.min(1, rollProgress);
      const bx = -5.3 + clamped * 4.95;
      ball.position.x = bx;
      ball.rotation.z = -clamped * 15;
      ballLbl.sprite.position.set(bx, 1.08, 0);

      for (let i = 0; i < trailSprites.length; i += 1) {
        trailSprites[i].position.set(
          Math.max(-5.45, bx - (i + 1) * 0.22 * s.speed),
          0.44,
          0
        );
      }
    },
    dispose() {
      rampTextures.ice.dispose();
      rampTextures.wood.dispose();
      rampTextures.carpet.dispose();
      rampTextures.sand.dispose();
      rampLbl.dispose();
      ballLbl.dispose();
    },
  };
}
