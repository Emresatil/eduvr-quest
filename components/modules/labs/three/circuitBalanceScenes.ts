import * as THREE from "three";
import type {
  ThreeSceneContext,
  ThreeSceneInstance,
} from "@/components/modules/labs/three/ThreeStageCanvas";
import {
  createAmbientSparkles,
  createBrushedGoldMaps,
  createCircuitPcbTexture,
  createHologramLabel,
  createLabFloorTexture,
  createSoftGlowTexture,
} from "@/components/modules/labs/three/pbrAssets";

export interface Circuit3DState {
  mode: "BASIC_SWITCH" | "BRIGHTNESS" | "CONDUCTIVITY";
  switchClosed: boolean;
  batteries: number;
  materialId: "plastic" | "wood" | "copper" | "aluminum";
  materialLabel: string;
  isConductive: boolean;
  currentFlowing: boolean;
  xrayMode: boolean;
}

export interface Balance3DState {
  visualStyle?: "LIQUID" | "RAIL" | "TOWER" | "BLOCKS" | "BARS";
  targetLabel: string;
  currentLabel: string;
  fillRatio: number; // 0..1.35
  tiltDeg: number; // -14..14
  isBalanced: boolean;
  isOverweight: boolean;
}

/* ============================================================================
 * 3. AAA 3D CIRCUIT BENCH (Bakır PCB Masa + Clearcoat Ampul + Plazma Elektronlar)
 * ========================================================================== */
export function createCircuit3DScene(
  { scene }: ThreeSceneContext,
  initial: Circuit3DState
): ThreeSceneInstance<Circuit3DState> {
  const xrayMaterials: THREE.MeshStandardMaterial[] = [];

  const goldMaps = createBrushedGoldMaps();
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    map: goldMaps.map,
    bumpMap: goldMaps.bumpMap,
    bumpScale: 0.025,
    roughness: 0.2,
    metalness: 0.92,
  });
  xrayMaterials.push(goldTrimMat);

  // Bakır-Altın Devre İzli Koyu PCB Elektronik Masa
  const pcbTex = createCircuitPcbTexture();
  const tableMat = new THREE.MeshStandardMaterial({
    map: pcbTex,
    roughness: 0.34,
    metalness: 0.48,
  });
  xrayMaterials.push(tableMat);

  const table = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.3, 4.4), tableMat);
  table.position.set(0, -0.22, 0);
  table.receiveShadow = true;
  scene.add(table);

  const borderFrame = new THREE.Mesh(
    new THREE.BoxGeometry(7.28, 0.22, 4.68),
    goldTrimMat
  );
  borderFrame.position.set(0, -0.28, 0);
  scene.add(borderFrame);

  // Parlak 3B Bakır İletken Kablo Yolu
  const wireMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    metalness: 0.85,
    roughness: 0.18,
  });
  xrayMaterials.push(wireMat);

  const wireW = 4.7;
  const wireD = 2.6;
  const wireY = 0.08;

  const topWire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, wireW, 16),
    wireMat
  );
  topWire.rotation.z = Math.PI / 2;
  topWire.position.set(0, wireY, -wireD / 2);

  const bottomWire = topWire.clone();
  bottomWire.position.set(0, wireY, wireD / 2);

  const leftWire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, wireD, 16),
    wireMat
  );
  leftWire.rotation.x = Math.PI / 2;
  leftWire.position.set(-wireW / 2, wireY, 0);

  const rightWire = leftWire.clone();
  rightWire.position.set(wireW / 2, wireY, 0);

  scene.add(topWire, bottomWire, leftWire, rightWire);

  // 4 Pirinç Köşe Bağlantı Kulesi + Somun Halkaları
  const postGeo = new THREE.CylinderGeometry(0.15, 0.2, 0.28, 20);
  const nutGeo = new THREE.TorusGeometry(0.16, 0.03, 10, 20);
  for (const [px, pz] of [
    [-wireW / 2, -wireD / 2],
    [wireW / 2, -wireD / 2],
    [-wireW / 2, wireD / 2],
    [wireW / 2, wireD / 2],
  ]) {
    const post = new THREE.Mesh(postGeo, goldTrimMat);
    post.position.set(px, 0.1, pz);
    post.castShadow = true;
    const nut = new THREE.Mesh(nutGeo, goldTrimMat);
    nut.rotation.x = Math.PI / 2;
    nut.position.set(px, 0.2, pz);
    scene.add(post, nut);
  }

  // SOL KENAR: 1..3 Adet Detaylı Metalik 3B Enerji Hücresi (Pil Paketi)
  const batteryMeshes: THREE.Group[] = [];
  const batteryBodyMat = new THREE.MeshStandardMaterial({
    color: 0x3730a3,
    metalness: 0.72,
    roughness: 0.22,
  });
  xrayMaterials.push(batteryBodyMat);
  const batteryGlowRingMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.1,
  });

  for (let b = 0; b < 3; b += 1) {
    const bat = new THREE.Group();
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.25, 0.92, 28),
      batteryBodyMat
    );
    cyl.castShadow = true;
    const baseCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.265, 0.265, 0.12, 24),
      goldTrimMat
    );
    baseCollar.position.y = -0.4;
    const topCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.265, 0.265, 0.12, 24),
      goldTrimMat
    );
    topCollar.position.y = 0.4;
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.12, 18),
      goldTrimMat
    );
    cap.position.y = 0.5;
    const ledRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.26, 0.024, 10, 28),
      batteryGlowRingMat
    );
    ledRing.rotation.x = Math.PI / 2;
    ledRing.position.y = 0.14;

    bat.add(cyl, baseCollar, topCollar, cap, ledRing);
    bat.position.set(-wireW / 2, 0.46, (b - 1) * 0.64);
    scene.add(bat);
    batteryMeshes.push(bat);
  }

  // ÜST KENAR: Müze Kalitesinde Clearcoat Cam Edison Ampul + Çift Flaman + Additive Bloom
  const bulbSocket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.38, 0.36, 28),
    goldTrimMat
  );
  bulbSocket.position.set(0, 0.18, -wireD / 2);
  bulbSocket.castShadow = true;
  scene.add(bulbSocket);

  const filamentMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    emissive: 0xfde047,
    emissiveIntensity: 0,
  });
  const filament1 = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.026, 10, 28),
    filamentMat
  );
  filament1.position.set(0, 0.72, -wireD / 2);
  const filament2 = filament1.clone();
  filament2.rotation.y = Math.PI / 2;
  scene.add(filament1, filament2);

  const bulbGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    emissive: 0xfef08a,
    emissiveIntensity: 0,
    transparent: true,
    opacity: 0.34,
    roughness: 0.05,
    metalness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    depthWrite: false,
  });
  const bulbGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 36, 36),
    bulbGlassMat
  );
  bulbGlass.position.set(0, 0.78, -wireD / 2);
  scene.add(bulbGlass);

  // Yumuşak Dev Sıcak Altın Additive Işık Halesi (Ampul Yandığında Parlar!)
  const bulbBloomTex = createSoftGlowTexture("#ffffff", "#fde047", "rgba(245,158,11,0)");
  const bulbBloom = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: bulbBloomTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  bulbBloom.position.set(0, 0.78, -wireD / 2);
  scene.add(bulbBloom);

  const bulbLight = new THREE.PointLight(0xfef08a, 0, 14, 1.45);
  bulbLight.position.set(0, 1.25, -wireD / 2);
  scene.add(bulbLight);

  // ÖN KENAR: Detaylı Bakır Bıçak Anahtar + Yalıtımlı Tutamak + Kıvılcım
  const switchBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.16, 0.56),
    tableMat
  );
  switchBase.position.set(0, 0.05, wireD / 2);
  scene.add(switchBase);

  const switchPivot = new THREE.Group();
  switchPivot.position.set(-0.56, 0.18, wireD / 2);
  const switchBladeMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xbe123c,
    emissiveIntensity: 0.4,
    metalness: 0.85,
    roughness: 0.2,
  });
  const switchBlade = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.1, 0.14),
    switchBladeMat
  );
  switchBlade.position.set(0.56, 0, 0);
  const handleKnob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.28, 16),
    goldTrimMat
  );
  handleKnob.rotation.z = Math.PI / 2;
  handleKnob.position.set(1.18, 0.06, 0);
  switchPivot.add(switchBlade, handleKnob);
  scene.add(switchPivot);

  // SAĞ KENAR: İletkenlik Test Bloğu (CONDUCTIVITY modunda görünür)
  const testBarMat = new THREE.MeshPhysicalMaterial({
    color: 0xec4899,
    metalness: 0.2,
    roughness: 0.45,
    clearcoat: 0.4,
  });
  xrayMaterials.push(testBarMat);
  const testBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.4, 1.45),
    testBarMat
  );
  testBar.position.set(wireW / 2, 0.24, 0);
  testBar.castShadow = true;
  testBar.visible = initial.mode === "CONDUCTIVITY";
  scene.add(testBar);

  // 24 Parlayan Additive Plazma Elektron Sprite'ı
  const electronTex = createSoftGlowTexture("#ffffff", "#fde047", "rgba(56,189,248,0)");
  const electrons: THREE.Sprite[] = [];
  for (let i = 0; i < 24; i += 1) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: electronTex,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sp.scale.set(0.36, 0.36, 1);
    scene.add(sp);
    electrons.push(sp);
  }

  const matColors = {
    plastic: { hex: 0xec4899, metal: 0.05, rough: 0.38 },
    wood: { hex: 0xb45309, metal: 0.04, rough: 0.85 },
    copper: { hex: 0xf97316, metal: 0.95, rough: 0.16 },
    aluminum: { hex: 0xe2e8f0, metal: 0.98, rough: 0.12 },
  } as const;

  const perim = 2 * (wireW + wireD);
  function pointOnLoop(u: number): [number, number] {
    const d = (((u % 1) + 1) % 1) * perim;
    if (d < wireW) return [-wireW / 2 + d, -wireD / 2];
    if (d < wireW + wireD) return [wireW / 2, -wireD / 2 + (d - wireW)];
    if (d < 2 * wireW + wireD) return [wireW / 2 - (d - wireW - wireD), wireD / 2];
    return [-wireW / 2, wireD / 2 - (d - 2 * wireW - wireD)];
  }

  // 3B Holografik Devre Elemanı Etiketleri
  const batLbl = createHologramLabel(`Pil Paketi (${initial.batteries}x)`, {
    subtitle: `${(initial.batteries * 1.5).toFixed(1)} Volt`,
    tone: "indigo",
    scale: 1.7,
  });
  batLbl.sprite.position.set(-wireW / 2 - 0.15, 1.55, 0);

  const bulbLbl = createHologramLabel("Cam Ampul", {
    subtitle: "Sönük (0 LUX)",
    tone: "gold",
    scale: 1.7,
  });
  bulbLbl.sprite.position.set(0, 1.82, -wireD / 2);

  const switchLbl = createHologramLabel("Anahtar: AÇIK", {
    subtitle: "Akım Geçmiyor",
    tone: "rose",
    scale: 1.7,
  });
  switchLbl.sprite.position.set(0, 0.98, wireD / 2 + 0.25);

  const probeLbl = createHologramLabel(initial.materialLabel, {
    subtitle: initial.isConductive ? "İletken ✓" : "Yalıtkan",
    tone: initial.isConductive ? "emerald" : "rose",
    scale: 1.7,
  });
  probeLbl.sprite.position.set(wireW / 2 + 0.15, 1.25, 0);
  probeLbl.sprite.visible = initial.mode === "CONDUCTIVITY";

  scene.add(batLbl.sprite, bulbLbl.sprite, switchLbl.sprite, probeLbl.sprite);

  return {
    update(state, elapsed) {
      batteryMeshes.forEach((bm, idx) => {
        bm.visible = idx < state.batteries;
      });

      const targetAngle = state.switchClosed ? 0 : 0.72;
      switchPivot.rotation.z += (targetAngle - switchPivot.rotation.z) * 0.18;
      switchBladeMat.color.setHex(state.switchClosed ? 0x34d399 : 0xf43f5e);
      switchBladeMat.emissive.setHex(state.switchClosed ? 0x10b981 : 0xbe123c);

      testBar.visible = state.mode === "CONDUCTIVITY";
      probeLbl.sprite.visible = state.mode === "CONDUCTIVITY";
      const m = matColors[state.materialId];
      testBarMat.color.setHex(m.hex);
      testBarMat.metalness = m.metal;
      testBarMat.roughness = m.rough;

      for (const mat of xrayMaterials) {
        mat.wireframe = state.xrayMode;
      }
      wireMat.emissiveIntensity = state.currentFlowing
        ? 1.15
        : state.xrayMode
          ? 0.65
          : 0.2;

      const power = state.currentFlowing ? state.batteries : 0;
      filamentMat.emissiveIntensity = power * 2.1;
      bulbGlassMat.emissiveIntensity = power * 0.6;
      bulbGlassMat.opacity = power > 0 ? 0.52 : 0.3;
      bulbLight.intensity = power * 14;

      batLbl.updateText(
        `Pil Paketi (${state.batteries}x)`,
        `${(state.batteries * 1.5).toFixed(1)}V Güç Kaynağı`,
        "indigo"
      );
      bulbLbl.updateText(
        power > 0 ? "Ampul: YANIYOR!" : "Ampul: SÖNÜK",
        power > 0 ? `${power * 340} LUX Parlaklık` : "Akım Bekleniyor",
        power > 0 ? "gold" : "cyan"
      );
      switchLbl.updateText(
        state.switchClosed ? "Anahtar: KAPALI ✓" : "Anahtar: AÇIK",
        state.switchClosed ? "Devre Kapandı" : "Devreyi Kapat",
        state.switchClosed ? "emerald" : "rose"
      );
      if (state.mode === "CONDUCTIVITY") {
        probeLbl.updateText(
          state.materialLabel,
          state.isConductive ? "✓ İletken (Akım Geçer)" : "✗ Yalıtkan (Akım Durur)",
          state.isConductive ? "emerald" : "rose"
        );
      }

      const bloomMat = bulbBloom.material as THREE.SpriteMaterial;
      bloomMat.opacity = power > 0 ? Math.min(1, 0.45 + power * 0.18) : 0;
      const bScale = 1.6 + power * 0.85 + Math.sin(elapsed * 4.5) * (power > 0 ? 0.14 : 0);
      bulbBloom.scale.set(bScale, bScale, 1);

      const flowSpeed = 0.16 + state.batteries * 0.1;
      for (let i = 0; i < electrons.length; i += 1) {
        electrons[i].visible = state.currentFlowing;
        if (state.currentFlowing) {
          const [ex, ez] = pointOnLoop(elapsed * flowSpeed + i / electrons.length);
          electrons[i].position.set(ex, wireY + 0.1, ez);
        }
      }
    },
    dispose() {
      batLbl.dispose();
      bulbLbl.dispose();
      switchLbl.dispose();
      probeLbl.dispose();
    },
  };
}

/* ============================================================================
 * 4. AAA 3D ROYAL HYDRAULIC BALANCE SCALE (Altın Kaide + Konuya Özel Dolgu + 3B Etiketler)
 * ========================================================================== */
export function createBalance3DScene(
  { scene }: ThreeSceneContext,
  initial: Balance3DState
): ThreeSceneInstance<Balance3DState> {
  const goldMaps = createBrushedGoldMaps();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    map: goldMaps.map,
    bumpMap: goldMaps.bumpMap,
    bumpScale: 0.03,
    metalness: 0.92,
    roughness: 0.18,
  });

  const floorTex = createLabFloorTexture();
  const basePlate = new THREE.Mesh(
    new THREE.CylinderGeometry(3.05, 3.35, 0.26, 8),
    new THREE.MeshStandardMaterial({
      map: floorTex,
      metalness: 0.55,
      roughness: 0.3,
    })
  );
  basePlate.position.set(0, -1.68, 0);
  basePlate.receiveShadow = true;
  scene.add(basePlate);

  const baseRim = new THREE.Mesh(
    new THREE.TorusGeometry(3.1, 0.08, 14, 8),
    goldMat
  );
  baseRim.rotation.x = Math.PI / 2;
  baseRim.position.set(0, -1.54, 0);
  scene.add(baseRim);

  // Kademeli Antik Altın Sütun
  const pillarBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.85, 0.34, 8),
    goldMat
  );
  pillarBase.position.set(0, -1.38, 0);
  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.48, 1.38, 8),
    goldMat
  );
  pillar.position.set(0, -0.62, 0);
  pillar.castShadow = true;
  scene.add(pillarBase, pillar);

  // Merkezde Dönen Altın Jiroskop Kafes + Parlayan Safir/Zümrüt Kristal Çekirdek
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 1.25,
    roughness: 0.08,
    metalness: 0.2,
    clearcoat: 1,
  });
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), crystalMat);
  crystal.position.set(0, -0.72, 0.62);
  const gyroRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.025, 10, 36), goldMat);
  gyroRing.position.copy(crystal.position);
  scene.add(crystal, gyroRing);

  const glowTex = createSoftGlowTexture("#ffffff", "#38bdf8", "rgba(56,189,248,0)");
  const crystalHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  crystalHalo.position.copy(crystal.position);
  crystalHalo.scale.set(1.65, 1.65, 1);
  scene.add(crystalHalo);

  const coreLight = new THREE.PointLight(0x38bdf8, 10, 9);
  coreLight.position.set(0, -0.6, 1.2);
  scene.add(coreLight);

  // 0° Denge Şok Halkası
  const balanceHalo = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.055, 12, 72),
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    })
  );
  balanceHalo.rotation.x = Math.PI / 2;
  balanceHalo.position.set(0, -0.05, 0);
  scene.add(balanceHalo);

  // Hareketli Filigree Altın Terazi Kolu
  const beamGroup = new THREE.Group();
  beamGroup.position.set(0, 0.08, 0);

  const beamBar = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.16, 0.24), goldMat);
  beamBar.castShadow = true;
  const beamOrnament = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.26, 0.16), goldMat);
  const pivotOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 1), crystalMat);
  beamGroup.add(beamBar, beamOrnament, pivotOrb);

  // Ultra-Parlak Clearcoat Kristal Cam Silindirler
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.24,
    roughness: 0.05,
    metalness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    depthWrite: false,
  });

  function createPanCylinder(xPos: number, liquidColor: number) {
    const group = new THREE.Group();
    group.position.set(xPos, 0.96, 0);

    const tray = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.72, 0.18, 32),
      goldMat
    );
    tray.position.y = -0.84;
    tray.castShadow = true;

    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.76, 1.62, 36, 1, true),
      glassMat
    );
    const topRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.77, 0.055, 14, 40),
      goldMat
    );
    topRim.rotation.x = Math.PI / 2;
    topRim.position.y = 0.81;

    // Dereceli ölçüm halkası
    const midTick = new THREE.Mesh(
      new THREE.TorusGeometry(0.77, 0.015, 8, 40),
      new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.45 })
    );
    midTick.rotation.x = Math.PI / 2;
    midTick.position.y = 0.28;

    const liquidMat = new THREE.MeshPhysicalMaterial({
      color: liquidColor,
      emissive: liquidColor,
      emissiveIntensity: 0.65,
      transparent: true,
      opacity: 0.86,
      roughness: 0.1,
      clearcoat: 1,
    });
    const liquidGeo = new THREE.CylinderGeometry(0.68, 0.68, 1.38, 32);
    liquidGeo.translate(0, 0.69, 0);
    const liquid = new THREE.Mesh(liquidGeo, liquidMat);
    liquid.position.y = -0.75;

    // Sıvı üst menisküs parıltısı
    const meniscus = new THREE.Mesh(
      new THREE.CircleGeometry(0.67, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
      })
    );
    meniscus.rotation.x = -Math.PI / 2;
    meniscus.position.y = -0.74;

    group.add(tray, glass, topRim, midTick, liquid, meniscus);
    return { group, liquid, liquidMat, meniscus };
  }

  const leftPan = createPanCylinder(-2.25, 0x6366f1);
  leftPan.liquid.scale.y = 0.78;
  leftPan.meniscus.position.y = -0.74 + 0.78 * 1.38;

  const rightPan = createPanCylinder(2.25, 0x22d3ee);
  rightPan.liquid.scale.y = 0.04;

  // Stil-özel 3B segment halkaları (Kule / Blok / Ray / Grafik görünümü)
  const styleKind = initial.visualStyle ?? "LIQUID";
  const rightSegments: THREE.Mesh[] = [];
  if (styleKind !== "LIQUID") {
    const segGeo =
      styleKind === "BLOCKS"
        ? new THREE.BoxGeometry(0.84, 0.18, 0.84)
        : styleKind === "RAIL"
          ? new THREE.BoxGeometry(0.96, 0.14, 0.42)
          : new THREE.CylinderGeometry(0.62, 0.62, 0.15, styleKind === "BARS" ? 6 : 24);
    for (let s = 0; s < 6; s += 1) {
      const seg = new THREE.Mesh(
        segGeo,
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xd97706,
          emissiveIntensity: 0.35,
          metalness: 0.82,
          roughness: 0.24,
        })
      );
      seg.position.y = -0.62 + s * 0.21;
      seg.visible = false;
      rightPan.group.add(seg);
      rightSegments.push(seg);
    }
  }

  // Sol, Sağ ve Merkez 3B Holografik Etiketler
  const leftPanLbl = createHologramLabel(`Hedef: ${initial.targetLabel}`, {
    subtitle: "Sol Kefe (Referans)",
    tone: "indigo",
    scale: 1.9,
  });
  leftPanLbl.sprite.position.set(0, 1.38, 0);
  leftPan.group.add(leftPanLbl.sprite);

  const rightPanLbl = createHologramLabel(`Senin: ${initial.currentLabel}`, {
    subtitle: "Sağ Kefe (Parça Ekle)",
    tone: "cyan",
    scale: 1.9,
  });
  rightPanLbl.sprite.position.set(0, 1.38, 0);
  rightPan.group.add(rightPanLbl.sprite);

  const centerLbl = createHologramLabel("Terazi Dengesi", {
    subtitle: "Sağ kefeye parça ekle",
    tone: "gold",
    scale: 1.65,
  });
  centerLbl.sprite.position.set(0, -1.68, 1.45);
  scene.add(centerLbl.sprite);

  beamGroup.add(leftPan.group, rightPan.group);
  scene.add(beamGroup);

  const bubbles: THREE.Sprite[] = [];
  for (let i = 0; i < 12; i += 1) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xffffff,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const sz = 0.16 + (i % 3) * 0.05;
    sp.scale.set(sz, sz, 1);
    rightPan.group.add(sp);
    bubbles.push(sp);
  }

  const sparkles = createAmbientSparkles(36, 7.2, 4.4, 4.5, "#fbbf24");
  scene.add(sparkles);

  return {
    update(state, elapsed, delta) {
      sparkles.rotation.y += delta * 0.07;
      crystal.rotation.y += delta * (state.isBalanced ? 2.6 : 0.95);
      crystal.rotation.x = Math.sin(elapsed * 1.8) * 0.25;
      gyroRing.rotation.x = elapsed * 1.2;
      gyroRing.rotation.y = elapsed * 0.85;

      const targetRad = (-state.tiltDeg * Math.PI) / 180;
      beamGroup.rotation.z += (targetRad - beamGroup.rotation.z) * 0.12;

      leftPan.group.rotation.z = -beamGroup.rotation.z;
      rightPan.group.rotation.z = -beamGroup.rotation.z;

      const targetLiquidScale = Math.max(0.03, Math.min(1.0, state.fillRatio * 0.78));
      rightPan.liquid.scale.y +=
        (targetLiquidScale - rightPan.liquid.scale.y) * 0.14;
      const liquidHeight = rightPan.liquid.scale.y * 1.38;
      rightPan.meniscus.position.y = -0.74 + liquidHeight;

      const liquidHex = state.isBalanced
        ? 0x10b981
        : state.isOverweight
          ? 0xf43f5e
          : 0x22d3ee;
      rightPan.liquidMat.color.setHex(liquidHex);
      rightPan.liquidMat.emissive.setHex(liquidHex);

      // Stil-özel yığılan 3B blok / ray / halka görünürlüğü
      const activeSegs = Math.min(
        rightSegments.length,
        Math.round(Math.min(1.1, state.fillRatio) * rightSegments.length)
      );
      for (let s = 0; s < rightSegments.length; s += 1) {
        rightSegments[s].visible = s < activeSegs;
      }

      rightPanLbl.updateText(
        `Senin: ${state.currentLabel}`,
        state.isBalanced
          ? "✓ 0° Eşitlik Sağlandı!"
          : state.isOverweight
            ? "Fazla Ağır — Sıfırla!"
            : "Hedefe Eşitle",
        state.isBalanced ? "emerald" : state.isOverweight ? "rose" : "cyan"
      );

      centerLbl.updateText(
        state.isBalanced
          ? "✓ 0° DENGE KİLİTLİ!"
          : state.isOverweight
            ? "Sağ Kefe Ağır!"
            : "Sağ Kefe Eksik",
        `Hedef: ${state.targetLabel} · Mevcut: ${state.currentLabel}`,
        state.isBalanced ? "emerald" : state.isOverweight ? "rose" : "gold"
      );

      const coreHex = state.isBalanced ? 0x34d399 : 0x38bdf8;
      crystalMat.color.setHex(coreHex);
      crystalMat.emissive.setHex(coreHex);
      coreLight.color.setHex(coreHex);
      (crystalHalo.material as THREE.SpriteMaterial).color.setHex(coreHex);
      crystalHalo.scale.setScalar(
        (state.isBalanced ? 2.15 : 1.55) + Math.sin(elapsed * 4) * 0.15
      );

      const haloMat = balanceHalo.material as THREE.MeshBasicMaterial;
      haloMat.opacity = state.isBalanced
        ? 0.65 + Math.sin(elapsed * 4.5) * 0.25
        : 0;
      balanceHalo.rotation.z = elapsed * 0.9;
      balanceHalo.scale.setScalar(
        state.isBalanced ? 1 + Math.sin(elapsed * 3.5) * 0.05 : 1
      );

      for (let i = 0; i < bubbles.length; i += 1) {
        const show = liquidHeight > 0.22;
        bubbles[i].visible = show;
        if (show) {
          const t = (elapsed * 0.58 + i * 0.13) % 1;
          const a = i * 1.25 + elapsed * 0.4;
          bubbles[i].position.set(
            Math.cos(a) * 0.36,
            -0.72 + t * (liquidHeight - 0.08),
            Math.sin(a) * 0.36
          );
        }
      }
    },
    dispose() {
      leftPanLbl.dispose();
      rightPanLbl.dispose();
      centerLbl.dispose();
    },
  };
}
