import * as THREE from "three";
import type { ClassifyVisualTheme } from "@/lib/module-challenges";
import type {
  ThreeSceneContext,
  ThreeSceneInstance,
} from "@/components/modules/labs/three/ThreeStageCanvas";
import { createClassifySpecimenModel } from "@/components/modules/labs/three/classifySpecimens";
import {
  alignCylinderBetween,
  createAmbientSparkles,
  createBrushedGoldMaps,
  createCliffRockMaps,
  createHologramLabel,
  createLabFloorTexture,
  createMossTerrainMaps,
  createRampSurfaceTextures,
  createSoftGlowTexture,
  createVolumetricBeamTexture,
  createWaterRippleBumpMap,
  type HologramLabelHandle,
} from "@/components/modules/labs/three/pbrAssets";

export interface Thermal3DState {
  visualMode:
    | "MOLECULES"
    | "PHOTON"
    | "SPRING"
    | "ECOSYSTEM"
    | "DRAG"
    | "ICE_ROAD";
  val: number;
  unit: string;
  stateLabel: string;
  ratio: number; // 0..1
  isInZone: boolean;
}

export interface ClassifyPedestalInfo {
  id: string;
  label: string;
  matchedLabel: string | null;
}

export interface Classify3DState {
  visualTheme: ClassifyVisualTheme;
  buckets: ClassifyPedestalInfo[];
  selectedSpecimenLabel: string | null;
  allDone: boolean;
  onSelectBucket?: (bucketId: string) => void;
}

/* ============================================================================
 * 5. AAA 3D THERMAL / PHOTON / SPRING / ECO-SANCTUARY / WIND TUNNEL / ICE ROAD
 * ========================================================================== */
export function createThermal3DScene(
  { scene }: ThreeSceneContext,
  initial: Thermal3DState
): ThreeSceneInstance<Thermal3DState> {
  const labelsToDispose: HologramLabelHandle[] = [];
  const trackLabel = (h: HologramLabelHandle) => {
    labelsToDispose.push(h);
    return h;
  };

  const goldMaps = createBrushedGoldMaps();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    map: goldMaps.map,
    bumpMap: goldMaps.bumpMap,
    bumpScale: 0.03,
    metalness: 0.9,
    roughness: 0.22,
  });

  const darkObsidian = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.55,
    roughness: 0.34,
  });

  const clearGlass = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.24,
    roughness: 0.06,
    metalness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    reflectivity: 0.95,
    depthWrite: false,
  });

  /* --------------------------------------------------------------------------
   * 5A. MOLECULES: Gerçek 3 Atomlu H2O Molekülleri + Borosilikat Cam Beher + Etiketler
   * ------------------------------------------------------------------------ */
  if (initial.visualMode === "MOLECULES") {
    const floorTex = createLabFloorTexture();
    const table = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.65, 0.24, 48),
      new THREE.MeshStandardMaterial({
        map: floorTex,
        metalness: 0.45,
        roughness: 0.36,
      })
    );
    table.position.y = -1.78;
    table.receiveShadow = true;
    scene.add(table);

    const tableRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.45, 0.055, 14, 64),
      goldMat
    );
    tableRing.rotation.x = Math.PI / 2;
    tableRing.position.y = -1.65;
    scene.add(tableRing);

    const burnerBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.72, 0.28, 28),
      goldMat
    );
    burnerBase.position.y = -1.52;
    const burnerNozzle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.2, 0.42, 20),
      goldMat
    );
    burnerNozzle.position.y = -1.24;
    scene.add(burnerBase, burnerNozzle);

    const tripodRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.42, 0.05, 12, 48),
      goldMat
    );
    tripodRing.rotation.x = Math.PI / 2;
    tripodRing.position.y = -0.78;
    scene.add(tripodRing);

    for (let leg = 0; leg < 3; leg += 1) {
      const a = (leg / 3) * Math.PI * 2 + 0.4;
      const topPt = new THREE.Vector3(Math.cos(a) * 1.38, -0.78, Math.sin(a) * 1.38);
      const botPt = new THREE.Vector3(Math.cos(a) * 1.75, -1.66, Math.sin(a) * 1.75);
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 1, 12),
        darkObsidian
      );
      alignCylinderBetween(rod, botPt, topPt);
      scene.add(rod);
    }

    const flameOuterTex = createSoftGlowTexture("#fef08a", "#f97316", "rgba(234,88,12,0)");
    const flameCoreTex = createSoftGlowTexture("#ffffff", "#38bdf8", "rgba(14,165,233,0)");

    const flameOuter = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flameOuterTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    flameOuter.position.set(0, -0.92, 0);

    const flameCore = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flameCoreTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    flameCore.position.set(0, -0.98, 0);
    scene.add(flameOuter, flameCore);

    const flameLight = new THREE.PointLight(0xf97316, 4, 8, 1.5);
    flameLight.position.set(0, -0.85, 0.6);
    scene.add(flameLight);

    const beakerBottom = new THREE.Mesh(
      new THREE.CylinderGeometry(1.36, 1.36, 0.08, 36),
      clearGlass
    );
    beakerBottom.position.y = -0.72;
    const beakerWall = new THREE.Mesh(
      new THREE.CylinderGeometry(1.42, 1.36, 2.48, 40, 1, true),
      clearGlass
    );
    beakerWall.position.y = 0.52;
    const beakerRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.42, 0.055, 14, 48),
      goldMat
    );
    beakerRim.rotation.x = Math.PI / 2;
    beakerRim.position.y = 1.76;
    scene.add(beakerBottom, beakerWall, beakerRim);

    const fluidMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.24,
      roughness: 0.12,
      clearcoat: 0.8,
      depthWrite: false,
    });
    const fluidBody = new THREE.Mesh(
      new THREE.CylinderGeometry(1.32, 1.28, 1.35, 32),
      fluidMat
    );
    fluidBody.position.y = -0.02;
    scene.add(fluidBody);

    const oxyGeo = new THREE.SphereGeometry(0.15, 20, 20);
    const hydGeo = new THREE.SphereGeometry(0.085, 14, 14);
    const oxyMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      roughness: 0.18,
      metalness: 0.15,
      clearcoat: 1,
    });
    const hydMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xbae6fd,
      emissiveIntensity: 0.3,
      roughness: 0.2,
      metalness: 0.1,
    });

    const molecules: { group: THREE.Group; base: THREE.Vector3; seed: number }[] = [];
    for (let i = 0; i < 18; i += 1) {
      const g = new THREE.Group();
      const oxy = new THREE.Mesh(oxyGeo, oxyMat);
      const h1 = new THREE.Mesh(hydGeo, hydMat);
      const h2 = new THREE.Mesh(hydGeo, hydMat);
      h1.position.set(0.14, 0.11, 0);
      h2.position.set(-0.14, 0.11, 0);
      g.add(oxy, h1, h2);

      const ix = (i % 3) - 1;
      const iy = Math.floor(i / 6);
      const iz = (Math.floor(i / 3) % 2) - 0.5;
      const base = new THREE.Vector3(ix * 0.58, -0.45 + iy * 0.48, iz * 0.58);
      g.position.copy(base);
      scene.add(g);
      molecules.push({ group: g, base, seed: i * 1.47 });
    }

    const steamTex = createSoftGlowTexture("rgba(224,242,254,0.8)", "rgba(186,230,253,0.3)", "rgba(186,230,253,0)");
    const steams: { sprite: THREE.Sprite; seed: number }[] = [];
    for (let i = 0; i < 12; i += 1) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: steamTex,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      scene.add(sp);
      steams.push({ sprite: sp, seed: i * 0.73 });
    }

    const thermGroup = new THREE.Group();
    thermGroup.position.set(2.45, 0.2, 0);
    const thermBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 20, 20),
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.7,
        clearcoat: 1,
        roughness: 0.1,
      })
    );
    thermBulb.position.y = -1.1;
    const thermCase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 2.5, 20),
      clearGlass
    );
    thermCase.position.y = 0.25;
    const thermCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.16, 20),
      goldMat
    );
    thermCap.position.y = 1.54;

    const mercGeo = new THREE.CylinderGeometry(0.085, 0.085, 2.25, 16);
    mercGeo.translate(0, 1.125, 0);
    const mercMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.9,
      roughness: 0.15,
    });
    const mercury = new THREE.Mesh(mercGeo, mercMat);
    mercury.position.y = -0.95;
    thermGroup.add(thermBulb, thermCase, thermCap, mercury);
    scene.add(thermGroup);

    // 3B Holografik Etiketler
    const beakerLabel = trackLabel(
      createHologramLabel("H₂O Su Molekülleri", {
        subtitle: initial.stateLabel,
        tone: "cyan",
        scale: 2.05,
      })
    );
    beakerLabel.sprite.position.set(0, 2.28, 0);
    scene.add(beakerLabel.sprite);

    const thermLabel = trackLabel(
      createHologramLabel("Termometre", {
        subtitle: `${initial.val}${initial.unit}`,
        tone: "gold",
        scale: 1.55,
      })
    );
    thermLabel.sprite.position.set(2.48, 2.08, 0);
    scene.add(thermLabel.sprite);

    const burnerLabel = trackLabel(
      createHologramLabel("Bunsen Isıtıcı", { tone: "gold", scale: 1.45 })
    );
    burnerLabel.sprite.position.set(-2.15, -1.05, 0.5);
    scene.add(burnerLabel.sprite);

    const sparkles = createAmbientSparkles(36, 6.5, 4.2, 5, "#38bdf8");
    scene.add(sparkles);

    return {
      update(state, elapsed, delta) {
        const r = state.ratio;
        sparkles.rotation.y += delta * 0.08;

        const hasFlame = r > 0.1;
        flameOuter.visible = hasFlame;
        flameCore.visible = hasFlame;
        const flick = Math.sin(elapsed * 22) * 0.12 + Math.cos(elapsed * 14) * 0.08;
        flameOuter.scale.set(0.85 + r * 1.1, 1.0 + r * 1.25 + flick, 1);
        flameCore.scale.set(0.45 + r * 0.55, 0.65 + r * 0.75 - flick * 0.5, 1);
        flameLight.intensity = hasFlame ? 3 + r * 12 : 0;

        const phaseHex = r < 0.22 ? 0x93c5fd : r > 0.76 ? 0xfb923c : 0x22d3ee;
        oxyMat.color.setHex(phaseHex);
        oxyMat.emissive.setHex(phaseHex);
        oxyMat.emissiveIntensity = 0.35 + r * 0.75;
        fluidMat.color.setHex(phaseHex);
        fluidMat.emissive.setHex(phaseHex);
        fluidMat.opacity = r > 0.8 ? 0.15 : 0.26;

        mercury.scale.y = Math.max(0.08, r);
        const tHex = r > 0.75 ? 0xf97316 : r < 0.22 ? 0x38bdf8 : 0x10b981;
        mercMat.color.setHex(tHex);
        mercMat.emissive.setHex(tHex);
        (thermBulb.material as THREE.MeshPhysicalMaterial).color.setHex(tHex);
        (thermBulb.material as THREE.MeshPhysicalMaterial).emissive.setHex(tHex);

        beakerLabel.updateText(
          "H₂O Su Molekülleri",
          state.stateLabel,
          state.isInZone ? "emerald" : r > 0.75 ? "gold" : "cyan"
        );
        thermLabel.updateText(
          "Termometre",
          `${state.val}${state.unit}`,
          state.isInZone ? "emerald" : "gold"
        );

        for (const item of molecules) {
          const speed = 1.1 + r * 7.8;
          const amp = 0.03 + r * 0.42;
          const boilLift =
            r > 0.74 ? ((elapsed * 1.45 + item.seed) % 1) * 1.75 * r : r * 0.35;
          item.group.position.set(
            item.base.x + Math.sin(elapsed * speed + item.seed) * amp,
            item.base.y + boilLift + Math.cos(elapsed * speed * 1.2 + item.seed) * (amp * 0.4),
            item.base.z + Math.cos(elapsed * speed + item.seed) * amp
          );
          item.group.rotation.y += delta * (0.4 + r * 3.8);
          item.group.rotation.x += delta * (0.2 + r * 2.5);
        }

        for (const s of steams) {
          const active = r > 0.65;
          const mat = s.sprite.material as THREE.SpriteMaterial;
          if (!active) {
            mat.opacity = 0;
          } else {
            const p = (elapsed * 0.75 + s.seed) % 1;
            const ang = s.seed * 4.2 + elapsed * 0.5;
            s.sprite.position.set(
              Math.cos(ang) * (0.35 + p * 0.7),
              1.45 + p * 1.65,
              Math.sin(ang) * (0.35 + p * 0.7)
            );
            const sz = 0.55 + p * 0.95;
            s.sprite.scale.set(sz, sz, 1);
            mat.opacity = Math.sin(p * Math.PI) * (r - 0.55) * 1.2;
          }
        }
      },
      dispose() {
        for (const l of labelsToDispose) l.dispose();
      },
    };
  }

  /* --------------------------------------------------------------------------
   * 5B. PHOTON: Foton Kaynağı + Optik Malzeme Filtresi + Güneş Sensörü + Etiketler
   * ------------------------------------------------------------------------ */
  if (initial.visualMode === "PHOTON") {
    const floorTex = createLabFloorTexture();
    const bench = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 0.24, 3.2),
      new THREE.MeshStandardMaterial({
        map: floorTex,
        metalness: 0.5,
        roughness: 0.32,
      })
    );
    bench.position.y = -1.52;
    bench.receiveShadow = true;
    scene.add(bench);

    const emitterGroup = new THREE.Group();
    emitterGroup.position.set(-3.2, 0, 0);
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.44, 1.05, 28),
      goldMat
    );
    barrel.rotation.z = Math.PI / 2;
    const nozzleRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.05, 12, 32),
      new THREE.MeshStandardMaterial({
        color: 0xfde047,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.2,
      })
    );
    nozzleRing.rotation.y = Math.PI / 2;
    nozzleRing.position.x = 0.52;
    const stand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.36, 1.35, 16),
      darkObsidian
    );
    stand.position.set(-0.1, -0.78, 0);
    emitterGroup.add(barrel, nozzleRing, stand);
    scene.add(emitterGroup);

    const slabMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.35,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
    });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.4, 2.15), slabMat);
    slab.castShadow = true;
    scene.add(slab);

    for (const [fy, fz] of [
      [1.26, 0],
      [-1.26, 0],
    ]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 2.34), goldMat);
      bar.position.set(0, fy, fz);
      scene.add(bar);
    }
    for (const fz of [-1.14, 1.14]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.56, 2.65, 0.14), goldMat);
      col.position.set(0, 0, fz);
      scene.add(col);
    }

    const receiverFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 2.45, 2.1),
      goldMat
    );
    receiverFrame.position.set(3.25, 0, 0);
    const receiverMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0xfde047,
      emissiveIntensity: 0.4,
      metalness: 0.65,
      roughness: 0.25,
    });
    const receiverFace = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 2.15, 1.8),
      receiverMat
    );
    receiverFace.position.set(3.08, 0, 0);
    scene.add(receiverFrame, receiverFace);

    const inBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.12, 2.75, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    inBeam.rotation.z = Math.PI / 2;
    inBeam.position.set(-1.35, 0, 0);
    scene.add(inBeam);

    const photonTex = createSoftGlowTexture("#ffffff", "#fde047", "rgba(245,158,11,0)");
    const orbs: { sprite: THREE.Sprite; laneY: number; laneZ: number; offset: number }[] = [];
    for (let i = 0; i < 24; i += 1) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: photonTex,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      sp.scale.set(0.42, 0.42, 1);
      scene.add(sp);
      orbs.push({
        sprite: sp,
        laneY: ((i % 6) - 2.5) * 0.34,
        laneZ: (Math.floor(i / 6) - 1.5) * 0.34,
        offset: i / 24,
      });
    }

    const impactFlare = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: photonTex,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    impactFlare.position.set(-0.24, 0, 0);
    scene.add(impactFlare);

    // 3B Holografik Etiketler
    const srcLabel = trackLabel(
      createHologramLabel("Foton Kaynağı", { subtitle: "Işık Demeti", tone: "gold", scale: 1.65 })
    );
    srcLabel.sprite.position.set(-3.15, 1.35, 0);
    const filterLabel = trackLabel(
      createHologramLabel("Test Malzemesi", {
        subtitle: initial.stateLabel,
        tone: "cyan",
        scale: 2.0,
      })
    );
    filterLabel.sprite.position.set(0, 1.92, 0);
    const recLabel = trackLabel(
      createHologramLabel("Işık Sensörü", {
        subtitle: `Geçen: %${initial.val}`,
        tone: "gold",
        scale: 1.65,
      })
    );
    recLabel.sprite.position.set(3.15, 1.65, 0);
    scene.add(srcLabel.sprite, filterLabel.sprite, recLabel.sprite);

    return {
      update(state, elapsed) {
        const r = state.ratio;
        slabMat.opacity = Math.max(0.2, 1 - r * 0.78);
        slabMat.roughness = r > 0.7 ? 0.05 : r >= 0.3 ? 0.52 : 0.9;
        slabMat.color.setHex(r > 0.7 ? 0xbae6fd : r >= 0.3 ? 0x94a3b8 : 0x78350f);
        receiverMat.emissiveIntensity = 0.1 + r * 1.5;

        filterLabel.updateText(
          r > 0.7 ? "Saydam Cam" : r >= 0.3 ? "Yarı Saydam Filtre" : "Opak Blok",
          `Geçirgenlik: %${state.val}`,
          state.isInZone ? "emerald" : "cyan"
        );
        recLabel.updateText(
          "Işık Sensörü",
          r < 0.25 ? "Işık Geçmiyor!" : `Alınan: %${state.val}`,
          state.isInZone ? "emerald" : r < 0.25 ? "rose" : "gold"
        );

        const flareScale = r < 0.28 ? 1.5 + Math.sin(elapsed * 10) * 0.2 : 0.75;
        impactFlare.scale.set(flareScale, flareScale, 1);

        for (const o of orbs) {
          const t = (elapsed * 0.92 + o.offset) % 1;
          const x = -2.65 + t * 5.75;
          if (x > -0.18 && r < 0.25) {
            const back = x + 0.18;
            o.sprite.position.set(-0.18 - back * 0.55, o.laneY * (1 + back * 0.25), o.laneZ);
          } else if (x > 0.22 && r <= 0.7) {
            const spread = (x - 0.22) * 0.38;
            o.sprite.position.set(x, o.laneY * (1 + spread), o.laneZ * (1 + spread));
          } else {
            o.sprite.position.set(x, o.laneY, o.laneZ);
          }
        }
      },
      dispose() {
        for (const l of labelsToDispose) l.dispose();
      },
    };
  }

  /* --------------------------------------------------------------------------
   * 5C. SPRING: Krom Sarmal Yay + Dereceli Cam Tüp + Pirinç Kütle + Etiketler
   * ------------------------------------------------------------------------ */
  if (initial.visualMode === "SPRING") {
    const topMount = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.0, 0.28, 32),
      goldMat
    );
    topMount.position.y = 2.12;
    scene.add(topMount);

    const glassTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.92, 3.45, 36, 1, true),
      clearGlass
    );
    glassTube.position.y = 0.35;
    scene.add(glassTube);

    for (let k = 0; k < 6; k += 1) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.93, 0.018, 10, 40),
        goldMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 1.65 - k * 0.52;
      scene.add(ring);
    }

    const helixPts: THREE.Vector3[] = [];
    const turns = 10;
    const totalPts = 200;
    for (let i = 0; i <= totalPts; i += 1) {
      const t = i / totalPts;
      const ang = t * turns * Math.PI * 2;
      helixPts.push(new THREE.Vector3(Math.cos(ang) * 0.4, -t * 1.45, Math.sin(ang) * 0.4));
    }
    const springCurve = new THREE.CatmullRomCurve3(helixPts);
    const springMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.4,
      metalness: 0.95,
      roughness: 0.14,
    });
    const springMesh = new THREE.Mesh(
      new THREE.TubeGeometry(springCurve, 200, 0.058, 12, false),
      springMat
    );
    springMesh.position.y = 1.98;
    springMesh.castShadow = true;
    scene.add(springMesh);

    const weightGroup = new THREE.Group();
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 10, 20), goldMat);
    hook.position.y = 0.44;
    const weightMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      map: goldMaps.map,
      bumpMap: goldMaps.bumpMap,
      bumpScale: 0.025,
      metalness: 0.92,
      roughness: 0.2,
    });
    const weightBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.54, 0.72, 32),
      weightMat
    );
    const weightRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.51, 0.045, 12, 32),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.9,
      })
    );
    weightRim.rotation.x = Math.PI / 2;
    weightGroup.add(hook, weightBody, weightRim);
    scene.add(weightGroup);

    const glowTex = createSoftGlowTexture("#ffffff", "#38bdf8", "rgba(56,189,248,0)");
    const aura = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    aura.scale.set(2.1, 2.1, 1);
    weightGroup.add(aura);

    // 3B Holografik Etiketler
    const springLabel = trackLabel(
      createHologramLabel("Sarmal Yay (Hooke)", {
        subtitle: "Esneklik Ölçeği",
        tone: "cyan",
        scale: 1.8,
      })
    );
    springLabel.sprite.position.set(-2.15, 1.0, 0);
    const weightLabel = trackLabel(
      createHologramLabel(`Kütle: ${initial.val} N`, {
        subtitle: `Uzama: ${(initial.val * 0.2).toFixed(1)} cm`,
        tone: "gold",
        scale: 1.75,
      })
    );
    scene.add(springLabel.sprite, weightLabel.sprite);

    const sparkles = createAmbientSparkles(30, 5, 4.5, 4, "#fbbf24");
    scene.add(sparkles);

    return {
      update(state, elapsed, delta) {
        sparkles.rotation.y += delta * 0.07;
        const stretch = 0.52 + state.ratio * 1.48;
        const wobble = Math.sin(elapsed * 4.8) * 0.022;
        const finalScale = stretch + wobble;
        springMesh.scale.y = finalScale;
        const wy = 1.98 - 1.45 * finalScale - 0.44;
        weightGroup.position.y = wy;

        const danger = state.val > 34;
        const hex = danger ? 0xf43f5e : state.isInZone ? 0x34d399 : 0x38bdf8;
        springMat.color.setHex(hex);
        springMat.emissive.setHex(hex);
        weightMat.color.setHex(danger ? 0xe11d48 : 0xf59e0b);
        const rMat = weightRim.material as THREE.MeshStandardMaterial;
        rMat.color.setHex(hex);
        rMat.emissive.setHex(hex);
        (aura.material as THREE.SpriteMaterial).color.setHex(hex);

        weightLabel.sprite.position.set(1.95, Math.max(-1.35, wy), 0);
        weightLabel.updateText(
          `Asılı Kuvvet: ${state.val} N`,
          danger ? "⚠ Esneklik Sınırı Riski!" : `Uzama: ${(state.val * 0.2).toFixed(1)} cm`,
          danger ? "rose" : state.isInZone ? "emerald" : "gold"
        );
      },
      dispose() {
        for (const l of labelsToDispose) l.dispose();
      },
    };
  }

  /* --------------------------------------------------------------------------
   * 5D. ECOSYSTEM: AAA UÇAN EKO-KUTSAL ADA + 3B ETİKETLER
   * ------------------------------------------------------------------------ */
  if (initial.visualMode === "ECOSYSTEM") {
    const island = new THREE.Group();
    scene.add(island);

    const rockMaps = createCliffRockMaps();
    const mossMaps = createMossTerrainMaps();
    const waterBump = createWaterRippleBumpMap();

    const rockGeo = new THREE.CylinderGeometry(2.65, 0.48, 1.65, 32, 8);
    const rPos = rockGeo.attributes.position;
    for (let i = 0; i < rPos.count; i += 1) {
      const vx = rPos.getX(i);
      const vy = rPos.getY(i);
      const vz = rPos.getZ(i);
      const ang = Math.atan2(vz, vx);
      const dist = Math.hypot(vx, vz);
      const n =
        Math.sin(ang * 5 + vy * 2.4) * 0.16 +
        Math.cos(ang * 9 - vy * 3.1) * 0.09;
      if (dist > 0.15) {
        const factor = 1 + n * (vy < 0.6 ? 1 : 0.45);
        rPos.setX(i, vx * factor);
        rPos.setZ(i, vz * factor);
      }
      if (vy < -0.75) {
        rPos.setY(i, vy - Math.abs(Math.sin(ang * 3)) * 0.25);
      }
    }
    rockGeo.computeVertexNormals();

    const rockMesh = new THREE.Mesh(
      rockGeo,
      new THREE.MeshStandardMaterial({
        map: rockMaps.map,
        bumpMap: rockMaps.bumpMap,
        bumpScale: 0.14,
        roughness: 0.88,
        metalness: 0.08,
      })
    );
    rockMesh.position.y = -0.98;
    rockMesh.castShadow = true;
    rockMesh.receiveShadow = true;
    island.add(rockMesh);

    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.9,
      roughness: 0.12,
      metalness: 0.2,
      clearcoat: 1,
    });
    for (let c = 0; c < 6; c += 1) {
      const a = (c / 6) * Math.PI * 2 + 0.3;
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), crystalMat);
      shard.scale.set(0.65, 1.85, 0.65);
      shard.position.set(Math.cos(a) * 1.45, -1.32 - (c % 2) * 0.16, Math.sin(a) * 1.45);
      shard.rotation.set(Math.sin(a) * 0.45, a, -Math.cos(a) * 0.45);
      island.add(shard);
    }

    const islandHalo = new THREE.Mesh(
      new THREE.TorusGeometry(2.95, 0.026, 12, 80),
      new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.42,
      })
    );
    islandHalo.rotation.x = Math.PI / 2;
    islandHalo.position.y = -0.78;
    island.add(islandHalo);

    const terrainGeo = new THREE.CylinderGeometry(2.74, 2.58, 0.38, 40, 4);
    const tPos = terrainGeo.attributes.position;
    for (let i = 0; i < tPos.count; i += 1) {
      const vx = tPos.getX(i);
      const vy = tPos.getY(i);
      const vz = tPos.getZ(i);
      const ang = Math.atan2(vz, vx);
      const radialNoise = 1 + Math.sin(ang * 5) * 0.06 + Math.cos(ang * 8) * 0.035;
      tPos.setX(i, vx * radialNoise);
      tPos.setZ(i, vz * radialNoise);
      if (vy > 0.1) {
        const distToLake = Math.hypot(vx + 0.65, vz - 0.55);
        const ridge = Math.sin(vx * 1.1) * 0.12 + Math.cos(vz * 1.2) * 0.1;
        const basin = distToLake < 1.18 ? -0.18 * (1 - distToLake / 1.18) : 0;
        tPos.setY(i, vy + ridge + basin);
      }
    }
    terrainGeo.computeVertexNormals();

    const grassMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: mossMaps.map,
      bumpMap: mossMaps.bumpMap,
      bumpScale: 0.09,
      roughness: 0.78,
      metalness: 0.05,
    });
    const terrain = new THREE.Mesh(terrainGeo, grassMat);
    terrain.position.y = -0.18;
    terrain.receiveShadow = true;
    island.add(terrain);

    const lakeMat = new THREE.MeshPhysicalMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.35,
      bumpMap: waterBump,
      bumpScale: 0.04,
      roughness: 0.08,
      metalness: 0.25,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
    });
    const lake = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.12, 0.08, 36), lakeMat);
    lake.position.set(-0.68, -0.04, 0.56);
    lake.receiveShadow = true;
    island.add(lake);

    const shoreFoam = new THREE.Mesh(
      new THREE.TorusGeometry(1.16, 0.04, 10, 48),
      new THREE.MeshBasicMaterial({
        color: 0xa5f3fc,
        transparent: true,
        opacity: 0.55,
      })
    );
    shoreFoam.rotation.x = Math.PI / 2;
    shoreFoam.position.set(-0.68, 0.01, 0.56);
    island.add(shoreFoam);

    const waterfallTex = createVolumetricBeamTexture("103, 232, 249");
    const waterfallMat = new THREE.MeshBasicMaterial({
      map: waterfallTex,
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const waterfall = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 1.85), waterfallMat);
    waterfall.position.set(-1.38, -0.92, 1.48);
    waterfall.rotation.y = -0.75;
    island.add(waterfall);

    const mistTex = createSoftGlowTexture("rgba(207,250,254,0.85)", "rgba(56,189,248,0.35)", "rgba(56,189,248,0)");
    const mistSprites: THREE.Sprite[] = [];
    for (let m = 0; m < 4; m += 1) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: mistTex,
          transparent: true,
          opacity: 0.55,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      sp.position.set(-1.35 + (m - 1.5) * 0.14, -1.65, 1.46);
      sp.scale.set(0.75, 0.75, 1);
      island.add(sp);
      mistSprites.push(sp);
    }

    const domePos = new THREE.Vector3(0.86, 0.02, -0.34);
    const domeBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.98, 0.16, 24),
      goldMat
    );
    domeBase.position.set(domePos.x, domePos.y, domePos.z);

    const domeGlass = new THREE.Mesh(
      new THREE.SphereGeometry(0.86, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshPhysicalMaterial({
        color: 0xa5f3fc,
        emissive: 0x06b6d4,
        emissiveIntensity: 0.22,
        transparent: true,
        opacity: 0.36,
        roughness: 0.05,
        metalness: 0.1,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        depthWrite: false,
      })
    );
    domeGlass.position.set(domePos.x, domePos.y + 0.04, domePos.z);

    const ribGroup = new THREE.Group();
    ribGroup.position.copy(domeGlass.position);
    for (let r = 0; r < 6; r += 1) {
      const rib = new THREE.Mesh(
        new THREE.TorusGeometry(0.87, 0.022, 8, 28, Math.PI),
        goldMat
      );
      rib.rotation.y = (r / 6) * Math.PI;
      ribGroup.add(rib);
    }
    const domeFinial = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), goldMat);
    domeFinial.position.y = 0.93;
    ribGroup.add(domeFinial);

    const coreGlowTex = createSoftGlowTexture("#fef9c3", "#34d399", "rgba(16,185,129,0)");
    const domeCoreSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: coreGlowTex,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    domeCoreSprite.position.set(domePos.x, domePos.y + 0.42, domePos.z);
    domeCoreSprite.scale.set(1.15, 1.15, 1);

    const domeLight = new THREE.PointLight(0x34d399, 6, 7);
    domeLight.position.set(domePos.x, domePos.y + 0.55, domePos.z);

    const sunbeamTex = createVolumetricBeamTexture("253, 224, 71");
    const sunbeamMat = new THREE.MeshBasicMaterial({
      map: sunbeamTex,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const sunbeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.98, 2.9, 24, 1, true),
      sunbeamMat
    );
    sunbeam.position.set(domePos.x, domePos.y + 1.45, domePos.z);

    const domeHalo1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.04, 0.025, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.8 })
    );
    domeHalo1.rotation.x = Math.PI / 2;
    domeHalo1.position.set(domePos.x, domePos.y + 0.14, domePos.z);

    island.add(domeBase, domeGlass, ribGroup, domeCoreSprite, domeLight, sunbeam, domeHalo1);

    const turbineGroup = new THREE.Group();
    turbineGroup.position.set(-0.35, 0.05, -1.62);
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.065, 1.15, 12),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.25 })
    );
    mast.position.y = 0.58;
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 14), goldMat);
    hub.position.set(0, 1.16, 0.06);
    const rotor = new THREE.Group();
    rotor.position.set(0, 1.16, 0.09);
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.18,
      roughness: 0.2,
      metalness: 0.4,
    });
    for (let b = 0; b < 3; b += 1) {
      const pivot = new THREE.Group();
      pivot.rotation.z = (b / 3) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.54, 0.016), bladeMat);
      blade.position.y = 0.27;
      pivot.add(blade);
      rotor.add(pivot);
    }
    turbineGroup.add(mast, hub, rotor);
    island.add(turbineGroup);

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.92 });
    const foliageMats = [
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.72 }),
      new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.76 }),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.68 }),
    ];

    const treeLayout: [number, number, number, number][] = [
      [-1.72, -0.68, 1.15, 0],
      [-1.12, -1.35, 0.95, 1],
      [-2.02, 0.16, 0.85, 2],
      [0.32, -1.68, 1.12, 0],
      [1.76, 0.68, 1.05, 1],
      [1.22, 1.46, 0.92, 2],
      [-0.08, 1.78, 0.88, 0],
      [-1.45, -1.02, 0.72, 2],
      [1.58, -1.08, 0.96, 1],
      [2.05, -0.14, 0.82, 0],
      [0.58, 1.72, 0.76, 1],
      [-0.75, -1.82, 0.84, 2],
      [1.92, 0.24, 0.68, 2],
      [-1.88, -0.18, 0.78, 1],
    ];

    const trees: { group: THREE.Group; baseScale: number; phase: number }[] = [];
    for (let i = 0; i < treeLayout.length; i += 1) {
      const [tx, tz, sc, matIdx] = treeLayout[i];
      const t = new THREE.Group();
      const mat = foliageMats[matIdx];
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.075, 0.36, 10), trunkMat);
      trunk.position.y = 0.18;
      trunk.castShadow = true;

      const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.56, 12), mat);
      c1.position.y = 0.52;
      c1.castShadow = true;
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.48, 12), mat);
      c2.position.y = 0.82;
      c2.castShadow = true;
      const c3 = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.38, 12), mat);
      c3.position.y = 1.08;
      c3.castShadow = true;

      t.add(trunk, c1, c2, c3);
      t.position.set(tx, 0.0, tz);
      t.rotation.y = i * 1.1;
      island.add(t);
      trees.push({ group: t, baseScale: sc, phase: i * 0.9 });
    }

    const boulderMat = new THREE.MeshStandardMaterial({
      map: rockMaps.map,
      roughness: 0.85,
    });
    for (const [bx, bz, bs] of [
      [-0.25, 1.25, 0.22],
      [0.25, 0.75, 0.16],
      [-1.55, 0.98, 0.24],
      [0.12, -0.62, 0.18],
    ]) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(bs, 0), boulderMat);
      rock.position.set(bx, 0.06, bz);
      rock.scale.set(1.2, 0.75, 1);
      island.add(rock);
    }

    // Ada parçaları üzerine sabit 3B holografik etiketler
    const domeLbl = trackLabel(
      createHologramLabel("Eko-Koruma Kubbesi", { tone: "gold", scale: 1.55 })
    );
    domeLbl.sprite.position.set(domePos.x, domePos.y + 1.48, domePos.z);
    const lakeLbl = trackLabel(
      createHologramLabel("Göl & Şelale", { subtitle: "Su Kalitesi", tone: "cyan", scale: 1.45 })
    );
    lakeLbl.sprite.position.set(-0.72, 0.75, 0.62);
    const turbLbl = trackLabel(
      createHologramLabel("Temiz Enerji Türbini", { tone: "emerald", scale: 1.45 })
    );
    turbLbl.sprite.position.set(-0.35, 1.85, -1.62);
    island.add(domeLbl.sprite, lakeLbl.sprite, turbLbl.sprite);

    const fireflyTex = createSoftGlowTexture("#ffffff", "#fde047", "rgba(250,204,21,0)");
    const fireflies: { sprite: THREE.Sprite; seed: number }[] = [];
    for (let i = 0; i < 32; i += 1) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: fireflyTex,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const sz = 0.16 + (i % 4) * 0.045;
      sp.scale.set(sz, sz, 1);
      island.add(sp);
      fireflies.push({ sprite: sp, seed: i * 0.67 });
    }

    const smogTex = createSoftGlowTexture("rgba(68,64,60,0.75)", "rgba(87,83,78,0.4)", "rgba(28,25,23,0)");
    const smogClouds: { sprite: THREE.Sprite; seed: number }[] = [];
    for (let i = 0; i < 7; i += 1) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: smogTex,
          transparent: true,
          opacity: 0.4,
          depthWrite: false,
        })
      );
      sp.scale.set(2.2, 1.4, 1);
      island.add(sp);
      smogClouds.push({ sprite: sp, seed: i * 1.15 });
    }

    const dryTint = new THREE.Color(0x9a7b4f);
    const lushTint = new THREE.Color(0xffffff);
    const dryFoliage = [
      new THREE.Color(0x854d0e),
      new THREE.Color(0x713f12),
      new THREE.Color(0xa16207),
    ];
    const lushFoliage = [
      new THREE.Color(0x10b981),
      new THREE.Color(0x059669),
      new THREE.Color(0x34d399),
    ];
    const murkyLake = new THREE.Color(0x451a03);
    const clearLake = new THREE.Color(0x06b6d4);

    return {
      update(state, elapsed, delta) {
        const r = state.ratio;
        island.rotation.y += delta * 0.16;
        island.position.y = Math.sin(elapsed * 1.25) * 0.09;

        waterBump.offset.x = elapsed * 0.09;
        waterBump.offset.y = elapsed * 0.06;
        waterfallTex.offset.y = -elapsed * 1.35;
        waterfallMat.opacity = 0.25 + r * 0.6;

        grassMat.color.lerpColors(dryTint, lushTint, r);
        for (let f = 0; f < foliageMats.length; f += 1) {
          foliageMats[f].color.lerpColors(dryFoliage[f], lushFoliage[f], r);
        }
        lakeMat.color.lerpColors(murkyLake, clearLake, r);
        lakeMat.emissive.lerpColors(murkyLake, clearLake, r);
        lakeMat.emissiveIntensity = 0.1 + r * 0.45;

        lakeLbl.updateText(
          "Göl & Şelale",
          r > 0.72 ? "Berrak Su ✓" : r > 0.4 ? "Arıtılıyor..." : "Kirli / Bulanık!",
          r > 0.72 ? "emerald" : r > 0.4 ? "cyan" : "rose"
        );

        rotor.rotation.z -= delta * (1.2 + r * 5.2);

        for (const item of trees) {
          const s = item.baseScale * (0.58 + r * 0.54);
          item.group.scale.set(s, s, s);
          item.group.rotation.z = Math.sin(elapsed * 1.8 + item.phase) * 0.035;
        }

        domeHalo1.rotation.z = elapsed * 1.4;
        islandHalo.rotation.z = -elapsed * 0.35;
        sunbeamMat.opacity = Math.max(0.04, (r - 0.2) * 0.42);
        domeLight.intensity = 2 + r * 9;
        domeCoreSprite.scale.setScalar(0.95 + r * 0.45 + Math.sin(elapsed * 3) * 0.08);

        for (let m = 0; m < mistSprites.length; m += 1) {
          const p = (elapsed * 0.9 + m * 0.25) % 1;
          mistSprites[m].position.y = -1.72 + p * 0.38;
          (mistSprites[m].material as THREE.SpriteMaterial).opacity =
            Math.sin(p * Math.PI) * (0.2 + r * 0.5);
        }

        for (let i = 0; i < fireflies.length; i += 1) {
          const ff = fireflies[i];
          const visible = r > 0.35;
          ff.sprite.visible = visible;
          if (visible) {
            const ang = elapsed * 0.52 + ff.seed * 1.4;
            const rad = 0.95 + (i % 5) * 0.42;
            ff.sprite.position.set(
              Math.cos(ang) * rad,
              0.45 + Math.sin(elapsed * 1.8 + ff.seed * 3) * 0.52 + (i % 3) * 0.22,
              Math.sin(ang) * rad
            );
            (ff.sprite.material as THREE.SpriteMaterial).opacity =
              (0.45 + Math.sin(elapsed * 4.5 + ff.seed * 5) * 0.4) * Math.min(1, (r - 0.3) * 1.8);
          }
        }

        const smogAlpha = Math.max(0, 1 - r * 1.35);
        for (const sm of smogClouds) {
          sm.sprite.visible = smogAlpha > 0.02;
          if (smogAlpha > 0.02) {
            const a = elapsed * 0.3 + sm.seed;
            sm.sprite.position.set(
              Math.cos(a) * 1.35,
              1.15 + Math.sin(elapsed + sm.seed) * 0.25,
              Math.sin(a) * 1.35
            );
            (sm.sprite.material as THREE.SpriteMaterial).opacity = smogAlpha * 0.62;
          }
        }
      },
      dispose() {
        for (const l of labelsToDispose) l.dispose();
      },
    };
  }

  /* --------------------------------------------------------------------------
   * 5E. ICE_ROAD (Sürtünme Arenası — Buzlu Yol + Kış Lastiği & Kar Zincirli 3B Araç!)
   * ------------------------------------------------------------------------ */
  if (initial.visualMode === "ICE_ROAD") {
    const iceTex = createRampSurfaceTextures().ice;
    iceTex.repeat.set(4, 2);

    // Parlak Buzlu Otoyol Şeridi + Altın Yan Bariyerler
    const roadMat = new THREE.MeshPhysicalMaterial({
      map: iceTex,
      roughness: 0.08,
      metalness: 0.15,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    });
    const road = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.24, 3.2), roadMat);
    road.position.y = -1.1;
    road.receiveShadow = true;
    scene.add(road);

    for (const bz of [-1.58, 1.58]) {
      const barrier = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.18, 0.14), goldMat);
      barrier.position.set(0, -0.92, bz);
      scene.add(barrier);
    }

    // Akan Beyaz Şerit Çizgileri
    const dashes: THREE.Mesh[] = [];
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    for (let i = 0; i < 6; i += 1) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.02, 0.1), dashMat);
      dash.position.set(-3.8 + i * 1.55, -0.97, 0);
      scene.add(dash);
      dashes.push(dash);
    }

    // 3B Fütüristik Test Aracı + 4 Dönen Tekerlek + Kar Zinciri Halkaları!
    const carGroup = new THREE.Group();
    carGroup.position.set(0, -0.58, 0);
    scene.add(carGroup);

    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.44, 1.24),
      new THREE.MeshPhysicalMaterial({
        color: 0x4f46e5,
        metalness: 0.72,
        roughness: 0.2,
        clearcoat: 1,
      })
    );
    chassis.castShadow = true;
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.32, 0.42, 1.06),
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.35,
        roughness: 0.08,
        metalness: 0.2,
        clearcoat: 1,
      })
    );
    cabin.position.set(-0.15, 0.38, 0);

    // Ön Farlar & Arka Fren Lambaları
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    for (const lz of [-0.4, 0.4]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.22), headlightMat);
      hl.position.set(1.26, 0.02, lz);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.24), tailLightMat);
      tl.position.set(-1.26, 0.02, lz);
      carGroup.add(hl, tl);
    }

    carGroup.add(chassis, cabin);

    // 4 Tekerlek + Görünür Altın Kar Zincirleri (tutunma arttıkça zincirler belirir!)
    const wheelGroups: THREE.Group[] = [];
    const chainMeshes: THREE.Mesh[] = [];
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });

    for (const [wx, wz] of [
      [0.78, 0.64],
      [0.78, -0.64],
      [-0.78, 0.64],
      [-0.78, -0.64],
    ]) {
      const wg = new THREE.Group();
      wg.position.set(wx, -0.18, wz);
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 24), tireMat);
      tire.rotation.x = Math.PI / 2;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 16), goldMat);
      rim.rotation.x = Math.PI / 2;
      wg.add(tire, rim);

      // Tekerlek üstündeki altın kar zinciri dişleri
      for (let t = 0; t < 6; t += 1) {
        const a = (t / 6) * Math.PI * 2;
        const link = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.25), goldMat);
        link.position.set(Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0);
        link.rotation.z = a;
        wg.add(link);
        chainMeshes.push(link);
      }

      carGroup.add(wg);
      wheelGroups.push(wg);
    }

    // Buzda Kayma / Tutunma Kıvılcım Sprite'ları
    const sparkTex = createSoftGlowTexture("#ffffff", "#38bdf8", "rgba(56,189,248,0)");
    const slipSparks: THREE.Sprite[] = [];
    for (let i = 0; i < 8; i += 1) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: sparkTex,
          transparent: true,
          opacity: 0.7,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      sp.scale.set(0.32, 0.32, 1);
      scene.add(sp);
      slipSparks.push(sp);
    }

    // 3B Holografik Etiketler
    const carLbl = trackLabel(
      createHologramLabel("Kış Lastiği & Kar Zinciri", {
        subtitle: `Tutunma: %${initial.val}`,
        tone: "cyan",
        scale: 2.05,
      })
    );
    carLbl.sprite.position.set(0, 1.35, 0);
    const roadLbl = trackLabel(
      createHologramLabel("Buzlu Yol Zemini", {
        subtitle: "Düşük Sürtünme!",
        tone: "gold",
        scale: 1.65,
      })
    );
    roadLbl.sprite.position.set(-2.5, -0.32, 1.1);
    scene.add(carLbl.sprite, roadLbl.sprite);

    return {
      update(state, elapsed, delta) {
        const r = state.ratio;
        iceTex.offset.x = elapsed * 0.85;

        for (const d of dashes) {
          d.position.x -= delta * 3.8;
          if (d.position.x < -4.2) d.position.x = 4.2;
        }

        // Düşük tutunmada araç buzda savrulur; yüksek tutunmada düz ve sabit gider!
        const skid = Math.max(0, 1 - r * 1.2);
        carGroup.rotation.y = Math.sin(elapsed * 4.5) * 0.36 * skid;
        carGroup.position.z = Math.sin(elapsed * 3.2) * 0.42 * skid;

        for (const wg of wheelGroups) {
          wg.rotation.z -= delta * (4 + (1 - r) * 5);
        }
        // Kar zincirleri tutunma %40'ı geçince belirginleşir
        const showChains = r > 0.35;
        for (const link of chainMeshes) {
          link.visible = showChains;
        }

        for (let i = 0; i < slipSparks.length; i += 1) {
          const p = (elapsed * 1.8 + i * 0.14) % 1;
          slipSparks[i].position.set(
            -0.85 - p * 1.6,
            -0.88 + Math.sin(p * Math.PI) * 0.25,
            carGroup.position.z + (i % 2 === 0 ? 0.62 : -0.62)
          );
          (slipSparks[i].material as THREE.SpriteMaterial).color.setHex(
            state.isInZone ? 0x34d399 : 0x38bdf8
          );
        }

        carLbl.sprite.position.set(0, 1.25, carGroup.position.z);
        carLbl.updateText(
          showChains ? "Kar Zinciri & Kış Lastiği ✓" : "Düz Yaz Lastiği (Kayıyor!)",
          `Tutunma: %${state.val} · ${state.stateLabel}`,
          state.isInZone ? "emerald" : r < 0.35 ? "rose" : "cyan"
        );
      },
      dispose() {
        iceTex.dispose();
        for (const l of labelsToDispose) l.dispose();
      },
    };
  }

  /* --------------------------------------------------------------------------
   * 5F. DRAG: 12 Panelli Kaburgalı 3B Paraşüt + 8 İp + Rüzgâr Tüneli + Etiketler
   * ------------------------------------------------------------------------ */
  const tunnelGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(2.55, 2.55, 4.4, 36, 1, true),
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.1,
      roughness: 0.1,
      clearcoat: 1,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  scene.add(tunnelGlass);

  for (const ty of [-2.1, 2.1]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.06, 12, 56), goldMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ty;
    scene.add(ring);
  }

  const chuteGroup = new THREE.Group();
  scene.add(chuteGroup);

  const canopyMat = new THREE.MeshPhysicalMaterial({
    color: 0x6366f1,
    emissive: 0x3730a3,
    emissiveIntensity: 0.4,
    side: THREE.DoubleSide,
    roughness: 0.28,
    metalness: 0.18,
    clearcoat: 0.65,
  });
  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(1.18, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
    canopyMat
  );
  canopy.position.y = 0.62;
  canopy.castShadow = true;
  chuteGroup.add(canopy);

  const canopyTrim = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.032, 10, 32),
    goldMat
  );
  canopyTrim.rotation.x = Math.PI / 2;
  canopyTrim.position.y = 0.62;
  chuteGroup.add(canopyTrim);

  const pod = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 24), goldMat);
  pod.position.y = -1.05;
  pod.castShadow = true;
  chuteGroup.add(pod);

  const cordMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    metalness: 0.6,
    roughness: 0.3,
  });
  const cords: THREE.Mesh[] = [];
  for (let c = 0; c < 8; c += 1) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), cordMat);
    chuteGroup.add(cord);
    cords.push(cord);
  }

  function createForceArrow(colorHex: number, pointUp: boolean) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.75,
      roughness: 0.2,
      metalness: 0.35,
    });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.15, 14), mat);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 16), mat);
    head.position.y = pointUp ? 0.76 : -0.76;
    if (!pointUp) head.rotation.z = Math.PI;
    g.add(shaft, head);
    return g;
  }

  const dragArrow = createForceArrow(0x34d399, true);
  dragArrow.position.set(1.98, 0, 0);
  const weightArrow = createForceArrow(0xfb7185, false);
  weightArrow.position.set(-1.98, -0.25, 0);
  scene.add(dragArrow, weightArrow);

  // 3B Holografik Etiketler
  const canopyLbl = trackLabel(
    createHologramLabel("Paraşüt Kubbesi", {
      subtitle: `${initial.val}${initial.unit}`,
      tone: "indigo",
      scale: 1.8,
    })
  );
  canopyLbl.sprite.position.set(0, 2.15, 0);
  const dragLbl = trackLabel(
    createHologramLabel("↑ Hava Direnci", { subtitle: "Yukarı Kuvvet", tone: "emerald", scale: 1.55 })
  );
  dragLbl.sprite.position.set(2.3, 1.35, 0);
  const weightLbl = trackLabel(
    createHologramLabel("↓ Ağırlık (G)", { subtitle: "Yerçekimi", tone: "rose", scale: 1.55 })
  );
  weightLbl.sprite.position.set(-2.3, -1.45, 0);
  scene.add(canopyLbl.sprite, dragLbl.sprite, weightLbl.sprite);

  const streams: THREE.Mesh[] = [];
  const sGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.85, 6);
  const sMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.5,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  for (let i = 0; i < 28; i += 1) {
    const sm = new THREE.Mesh(sGeo, sMat);
    const ang = (i / 28) * Math.PI * 2;
    const rad = 1.35 + (i % 4) * 0.36;
    sm.position.set(Math.cos(ang) * rad, -2.1 + (i % 7) * 0.65, Math.sin(ang) * rad);
    scene.add(sm);
    streams.push(sm);
  }

  return {
    update(state, elapsed, delta) {
      const r = state.ratio;
      const radScale = 0.58 + r * 0.86;
      const hScale = 0.82 + r * 0.25;
      canopy.scale.set(radScale, hScale, radScale);
      canopyTrim.scale.set(radScale, radScale, 1);

      const podTop = new THREE.Vector3(0, -0.82, 0);
      for (let c = 0; c < cords.length; c += 1) {
        const a = (c / cords.length) * Math.PI * 2;
        const rimPt = new THREE.Vector3(
          Math.cos(a) * 1.18 * radScale,
          0.62,
          Math.sin(a) * 1.18 * radScale
        );
        alignCylinderBetween(cords[c], podTop, rimPt);
      }

      chuteGroup.position.y = Math.sin(elapsed * 2.1) * 0.14;
      chuteGroup.rotation.y += delta * 0.35;

      canopyMat.color.setHex(state.isInZone ? 0x10b981 : 0x6366f1);
      canopyMat.emissive.setHex(state.isInZone ? 0x059669 : 0x3730a3);

      canopyLbl.updateText(
        "Paraşüt Kubbesi",
        `${state.val}${state.unit} · ${state.stateLabel}`,
        state.isInZone ? "emerald" : "indigo"
      );

      dragArrow.scale.y = 0.38 + r * 1.05;
      dragArrow.position.y = -0.3 + dragArrow.scale.y * 0.48;

      const windSpeed = 2.6 + (1 - r) * 3.8;
      for (const sm of streams) {
        sm.position.y += delta * windSpeed;
        if (sm.position.y > 2.2) sm.position.y = -2.2;
      }
    },
    dispose() {
      for (const l of labelsToDispose) l.dispose();
    },
  };
}

/* ============================================================================
 * 6. AAA 3D CLASSIFY PEDESTAL SCANNER (Konuya Özel 3D Modeller + 3D Etiket + Tıklama!)
 * ========================================================================== */
export function createClassify3DScene(
  { scene }: ThreeSceneContext,
  initial: Classify3DState
): ThreeSceneInstance<Classify3DState> {
  const labelsToDispose: HologramLabelHandle[] = [];
  const goldMaps = createBrushedGoldMaps();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    map: goldMaps.map,
    bumpMap: goldMaps.bumpMap,
    bumpScale: 0.03,
    metalness: 0.9,
    roughness: 0.22,
  });
  const baseDark = new THREE.MeshStandardMaterial({
    color: 0x131636,
    metalness: 0.65,
    roughness: 0.32,
  });

  const floorTex = createLabFloorTexture();
  const floorDisk = new THREE.Mesh(
    new THREE.CylinderGeometry(5.5, 5.8, 0.2, 56),
    new THREE.MeshStandardMaterial({
      map: floorTex,
      metalness: 0.5,
      roughness: 0.32,
    })
  );
  floorDisk.position.y = -1.6;
  floorDisk.receiveShadow = true;
  scene.add(floorDisk);

  const floorRim = new THREE.Mesh(
    new THREE.TorusGeometry(5.52, 0.055, 12, 72),
    goldMat
  );
  floorRim.rotation.x = Math.PI / 2;
  floorRim.position.y = -1.5;
  scene.add(floorRim);

  const beamTex = createVolumetricBeamTexture("56, 189, 248");
  const sparkTex = createSoftGlowTexture("#ffffff", "#38bdf8", "rgba(56,189,248,0)");

  const pedestals: {
    hitTarget: THREE.Mesh;
    specimen: ReturnType<typeof createClassifySpecimenModel>;
    ring1: THREE.Mesh;
    ring2: THREE.Mesh;
    scanRing: THREE.Mesh;
    beam: THREE.Mesh;
    glowSprite: THREE.Sprite;
    light: THREE.PointLight;
    label: HologramLabelHandle;
  }[] = [];

  const xOffsets = [-2.85, 0, 2.85];
  const baseColors = [0x38bdf8, 0x818cf8, 0xfbbf24];
  const baseTones: ("cyan" | "indigo" | "gold")[] = ["cyan", "indigo", "gold"];

  for (let i = 0; i < 3; i += 1) {
    const x = xOffsets[i];
    const bucketInfo = initial.buckets[i];
    const g = new THREE.Group();
    g.position.set(x, 0, 0);

    // Tıklama algılayıcı görünmez 3B hedef kapsülü
    const hitTarget = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.05, 3.4, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitTarget.position.y = 0.25;
    hitTarget.userData.bucketIndex = i;
    g.add(hitTarget);

    // Sekizgen Altın + Obsidyen Kaide
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.86, 1.04, 0.26, 8),
      goldMat
    );
    plinth.position.y = -1.36;
    plinth.receiveShadow = true;

    const stand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.66, 0.8, 0.84, 8),
      baseDark
    );
    stand.position.y = -0.86;
    stand.castShadow = true;

    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.78, 0.72, 0.14, 8),
      goldMat
    );
    collar.position.y = -0.4;

    const emitterLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.56, 0.05, 24),
      new THREE.MeshBasicMaterial({ color: baseColors[i] })
    );
    emitterLens.position.y = -0.31;

    // Yumuşak Hacimsel Hologram Konisi
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(0.88, 2.1, 28, 1, true),
      new THREE.MeshBasicMaterial({
        map: beamTex,
        color: baseColors[i],
        transparent: true,
        opacity: 0.3,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    beam.rotation.x = Math.PI;
    beam.position.y = 0.76;

    // KONUYA ÖZEL GERÇEK 3B MODEL! (Mantar / Öglena / Yarasa / Alev / Şehir Oku)
    const specimen = createClassifySpecimenModel(initial.visualTheme, i, goldMat);
    specimen.group.position.y = 0.68;

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.78, 0.02, 10, 44),
      goldMat
    );
    ring1.position.y = 0.68;

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.66, 0.016, 10, 44),
      new THREE.MeshBasicMaterial({ color: baseColors[i] })
    );
    ring2.position.y = 0.68;

    const scanRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.7, 0.018, 8, 36),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
      })
    );
    scanRing.rotation.x = Math.PI / 2;
    scanRing.position.y = 0.68;

    const glowSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: sparkTex,
        color: baseColors[i],
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    glowSprite.position.y = 0.68;
    glowSprite.scale.set(1.65, 1.65, 1);

    const light = new THREE.PointLight(baseColors[i], 3.8, 5.5);
    light.position.set(0, 0.65, 0.8);

    // Kaidenin hemen üstünde net, okunaklı 3B Holografik Etiket Levhası!
    const label = createHologramLabel(
      `${i + 1}. ${bucketInfo?.label ?? `Kaide ${i + 1}`}`,
      {
        subtitle: bucketInfo?.matchedLabel
          ? `✓ ${bucketInfo.matchedLabel}`
          : "Örnek Bekleniyor (Tıkla)",
        tone: bucketInfo?.matchedLabel ? "emerald" : baseTones[i],
        scale: 2.15,
      }
    );
    label.sprite.position.set(0, 1.92, 0);
    labelsToDispose.push(label);

    g.add(
      plinth,
      stand,
      collar,
      emitterLens,
      beam,
      specimen.group,
      ring1,
      ring2,
      scanRing,
      glowSprite,
      light,
      label.sprite
    );
    scene.add(g);
    pedestals.push({
      hitTarget,
      specimen,
      ring1,
      ring2,
      scanRing,
      beam,
      glowSprite,
      light,
      label,
    });
  }

  const sparkles = createAmbientSparkles(42, 8, 4.4, 4.5, "#38bdf8");
  scene.add(sparkles);

  const hitTargets = pedestals.map((p) => p.hitTarget);

  return {
    update(state, elapsed, delta) {
      sparkles.rotation.y += delta * 0.06;

      for (let i = 0; i < pedestals.length; i += 1) {
        const p = pedestals[i];
        const bucket = state.buckets[i];
        const locked = Boolean(bucket?.matchedLabel);
        const speed = locked ? 1.8 : 0.65;
        const bob = 0.68 + Math.sin(elapsed * 2.0 + i * 1.4) * 0.08;

        p.specimen.group.position.y = bob;
        p.specimen.animate(elapsed, delta, locked);

        p.ring1.rotation.x = elapsed * speed * 0.6 + i;
        p.ring1.rotation.y = elapsed * speed * 0.4;
        p.ring1.position.y = bob;

        p.ring2.rotation.y = -elapsed * speed * 0.8 + i;
        p.ring2.rotation.z = elapsed * speed * 0.45;
        p.ring2.position.y = bob;

        p.scanRing.position.y = 0.05 + ((elapsed * 0.65 + i * 0.33) % 1) * 1.3;
        p.glowSprite.position.y = bob;

        const hex = locked ? 0x34d399 : baseColors[i];
        const beamMat = p.beam.material as THREE.MeshBasicMaterial;
        const r2Mat = p.ring2.material as THREE.MeshBasicMaterial;
        const spMat = p.glowSprite.material as THREE.SpriteMaterial;

        beamMat.color.setHex(hex);
        beamMat.opacity = locked ? 0.5 : 0.28;
        r2Mat.color.setHex(hex);
        spMat.color.setHex(hex);
        spMat.opacity = locked ? 0.72 : 0.42;
        p.light.color.setHex(hex);
        p.light.intensity = locked ? 7.2 : 3.8;

        if (bucket) {
          p.label.updateText(
            locked ? `✓ ${i + 1}. ${bucket.label}` : `${i + 1}. ${bucket.label}`,
            bucket.matchedLabel
              ? `Kilitlendi: ${bucket.matchedLabel}`
              : state.selectedSpecimenLabel
                ? `Tıkla → ${state.selectedSpecimenLabel}`
                : "Örnek Bekleniyor",
            locked ? "emerald" : baseTones[i]
          );
        }
      }
    },
    onClick(raycaster, state) {
      if (!state.onSelectBucket) return;
      const hits = raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.bucketIndex as number | undefined;
        if (idx !== undefined && state.buckets[idx]) {
          state.onSelectBucket(state.buckets[idx].id);
        }
      }
    },
    dispose() {
      for (const l of labelsToDispose) l.dispose();
    },
  };
}
