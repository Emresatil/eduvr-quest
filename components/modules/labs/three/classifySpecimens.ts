import * as THREE from "three";
import type { ClassifyVisualTheme } from "@/lib/module-challenges";
import { alignCylinderBetween } from "@/components/modules/labs/three/pbrAssets";

export interface SpecimenModelHandle {
  group: THREE.Group;
  animate: (elapsed: number, delta: number, locked: boolean) => void;
}

/**
 * Her Classify modülü ve kaidesi için konuya birebir uyan, ilk bakışta tanınan
 * gerçek 3D heykeller üretir (Mantarlar, Mikroplar, X-Ray Hayvanlar, Tiyatro, Şehir Yönleri).
 */
export function createClassifySpecimenModel(
  theme: ClassifyVisualTheme,
  slotIndex: number,
  goldMat: THREE.Material
): SpecimenModelHandle {
  const group = new THREE.Group();

  /* ==========================================================================
   * 1. FUNGI (Mikroskop ve Küf Dünyası)
   * Slot 0: Maya Mantarı (Tomurcuklanan hücreler + CO2 kabarcıkları)
   * Slot 1: Ekmek Küfü (Hif ağı + Spor başlıkları)
   * Slot 2: Şapkalı Mantar (Benekli kırmızı şapka + beyaz gövde)
   * ======================================================================== */
  if (theme === "FUNGI") {
    if (slotIndex === 0) {
      // Maya Mantarı: Altın tomurcuklanan hücre kümesi + yükselen CO2 kabarcıkları
      const yeastMat = new THREE.MeshPhysicalMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.35,
        roughness: 0.25,
        clearcoat: 0.9,
      });
      const cells: [number, number, number, number][] = [
        [0, 0, 0, 0.28],
        [0.24, 0.14, 0.08, 0.17],
        [-0.22, -0.06, 0.14, 0.19],
        [0.08, -0.2, -0.15, 0.16],
        [-0.14, 0.22, -0.1, 0.14],
        [0.26, -0.12, -0.08, 0.12],
      ];
      for (const [x, y, z, r] of cells) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 24), yeastMat);
        m.position.set(x, y, z);
        m.scale.set(1.12, 0.94, 1.0);
        group.add(m);
      }

      const co2Mat = new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.55,
        transparent: true,
        opacity: 0.85,
        roughness: 0.05,
        clearcoat: 1,
      });
      const bubbles: THREE.Mesh[] = [];
      for (let i = 0; i < 8; i += 1) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.055 + (i % 3) * 0.015, 14, 14), co2Mat);
        group.add(b);
        bubbles.push(b);
      }

      return {
        group,
        animate(elapsed, delta, locked) {
          group.rotation.y += delta * (locked ? 1.4 : 0.65);
          for (let i = 0; i < bubbles.length; i += 1) {
            const t = (elapsed * 0.7 + i * 0.16) % 1;
            const a = i * 1.45;
            bubbles[i].position.set(
              Math.cos(a) * (0.18 + t * 0.18),
              -0.12 + t * 0.72,
              Math.sin(a) * (0.18 + t * 0.18)
            );
            bubbles[i].scale.setScalar(Math.sin(t * Math.PI) * 1.2 + 0.15);
          }
        },
      };
    }

    if (slotIndex === 1) {
      // Ekmek Küfü: Taban + Dallanan İpliksi Hif Ağı + Parlayan Spor Başlıkları
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.46, 0.14, 20),
        new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.92 })
      );
      base.position.y = -0.34;
      group.add(base);

      const hyphaeMat = new THREE.MeshStandardMaterial({
        color: 0xa5b4fc,
        emissive: 0x6366f1,
        emissiveIntensity: 0.5,
        roughness: 0.35,
      });
      const sporeMat = new THREE.MeshPhysicalMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 0.7,
        roughness: 0.2,
        clearcoat: 0.8,
      });

      const stalks: [number, number, number, number][] = [
        [0, 0.36, 0, 0.11],
        [0.24, 0.24, 0.14, 0.095],
        [-0.25, 0.28, 0.1, 0.095],
        [0.14, 0.22, -0.24, 0.085],
        [-0.18, 0.2, -0.22, 0.09],
        [0.3, 0.12, -0.06, 0.075],
        [-0.3, 0.15, -0.04, 0.08],
      ];

      const heads: THREE.Mesh[] = [];
      for (let i = 0; i < stalks.length; i += 1) {
        const [tx, ty, tz, r] = stalks[i];
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(tx * 0.35, -0.28, tz * 0.35),
          new THREE.Vector3(tx * 0.8, ty * 0.2, tz * 0.8),
          new THREE.Vector3(tx, ty, tz),
        ]);
        const stem = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 16, 0.022, 8, false),
          hyphaeMat
        );
        const head = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), sporeMat);
        head.position.set(tx, ty, tz);
        group.add(stem, head);
        heads.push(head);
      }

      return {
        group,
        animate(elapsed, delta, locked) {
          group.rotation.y += delta * (locked ? 1.3 : 0.6);
          for (let i = 0; i < heads.length; i += 1) {
            heads[i].scale.setScalar(1 + Math.sin(elapsed * 3.5 + i) * 0.12);
          }
        },
      };
    }

    // Slot 2: Gerçekçi Benekli Şapkalı Mantar (Kırmızı-Kehribar Şapka + Beyaz Noktalar + Lameller)
    const stemMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      roughness: 0.55,
      metalness: 0.05,
    });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.56, 20), stemMat);
    stem.position.y = -0.14;

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 10, 24), stemMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.02;

    const capMat = new THREE.MeshPhysicalMaterial({
      color: 0xef4444,
      emissive: 0x991b1b,
      emissiveIntensity: 0.32,
      roughness: 0.24,
      clearcoat: 0.85,
    });
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.54),
      capMat
    );
    cap.position.y = 0.06;

    const gills = new THREE.Mesh(
      new THREE.CylinderGeometry(0.41, 0.11, 0.06, 24),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.7 })
    );
    gills.position.y = 0.06;

    const spotMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
    const spotCoords: [number, number, number][] = [
      [0.24, 0.34, 0.16],
      [-0.26, 0.31, 0.15],
      [0.02, 0.48, 0.14],
      [-0.14, 0.42, -0.22],
      [0.24, 0.32, -0.2],
      [-0.31, 0.24, -0.05],
      [0.05, 0.46, -0.18],
    ];
    for (const [sx, sy, sz] of spotCoords) {
      const spot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), spotMat);
      spot.position.set(sx, sy, sz);
      group.add(spot);
    }

    // Yanında minik yavru mantar
    const miniStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.26, 14), stemMat);
    miniStem.position.set(0.32, -0.26, 0.18);
    const miniCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      capMat
    );
    miniCap.position.set(0.32, -0.14, 0.18);

    group.add(stem, ring, cap, gills, miniStem, miniCap);

    return {
      group,
      animate(_elapsed, delta, locked) {
        group.rotation.y += delta * (locked ? 1.4 : 0.65);
      },
    };
  }

  /* ==========================================================================
   * 2. MICROBES (Canlılar Âlemi ve Nano-Kaşif)
   * Slot 0: Öglena (Kloroplastlı + Kamçılı)
   * Slot 1: Amip (Yalancı Ayaklı + Çekirdekli)
   * Slot 2: Bakteri (Çubuk Kapsül + DNA Halkası)
   * ======================================================================== */
  if (theme === "MICROBES") {
    if (slotIndex === 0) {
      // Öglena: Şeffaf yeşil iğ gövde + kloroplastlar + kırmızı göz lekesi + sallanan kamçı
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 28, 28),
        new THREE.MeshPhysicalMaterial({
          color: 0x10b981,
          emissive: 0x059669,
          emissiveIntensity: 0.4,
          transparent: true,
          opacity: 0.55,
          roughness: 0.1,
          clearcoat: 1,
        })
      );
      body.scale.set(0.85, 1.85, 0.85);
      group.add(body);

      const chloroMat = new THREE.MeshStandardMaterial({
        color: 0x4ade80,
        emissive: 0x22c55e,
        emissiveIntensity: 0.9,
      });
      for (const [cx, cy, cz] of [
        [0.06, 0.12, 0.04],
        [-0.07, -0.08, 0.05],
        [0.04, -0.2, -0.05],
        [-0.05, 0.04, -0.06],
      ]) {
        const ch = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), chloroMat);
        ch.scale.set(1.2, 0.7, 0.8);
        ch.position.set(cx, cy, cz);
        group.add(ch);
      }

      const eyeSpot = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e })
      );
      eyeSpot.position.set(0.06, 0.28, 0.08);
      group.add(eyeSpot);

      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.42, 0),
        new THREE.Vector3(0.14, 0.58, 0.05),
        new THREE.Vector3(-0.1, 0.74, -0.04),
        new THREE.Vector3(0.1, 0.88, 0.02),
      ]);
      const flagellum = new THREE.Mesh(
        new THREE.TubeGeometry(tailCurve, 20, 0.018, 8, false),
        new THREE.MeshStandardMaterial({ color: 0xa7f3d0, emissive: 0x34d399, emissiveIntensity: 0.8 })
      );
      group.add(flagellum);

      return {
        group,
        animate(elapsed, delta, locked) {
          group.rotation.y += delta * (locked ? 1.5 : 0.7);
          flagellum.rotation.z = Math.sin(elapsed * 8) * 0.25;
        },
      };
    }

    if (slotIndex === 1) {
      // Amip: Pulsating yalancı ayaklar + parlayan çekirdek
      const membraneMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.38,
        transparent: true,
        opacity: 0.58,
        roughness: 0.12,
        clearcoat: 1,
      });
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 24), membraneMat);
      group.add(core);

      const lobes: { mesh: THREE.Mesh; dir: THREE.Vector3; phase: number }[] = [];
      const dirs = [
        new THREE.Vector3(0.32, 0.1, 0.05),
        new THREE.Vector3(-0.3, 0.16, -0.08),
        new THREE.Vector3(0.12, -0.28, 0.18),
        new THREE.Vector3(-0.18, -0.22, -0.2),
        new THREE.Vector3(0.05, 0.28, 0.22),
        new THREE.Vector3(0.22, -0.08, -0.26),
      ];
      for (let i = 0; i < dirs.length; i += 1) {
        const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 18), membraneMat);
        lobe.position.copy(dirs[i]);
        group.add(lobe);
        lobes.push({ mesh: lobe, dir: dirs[i], phase: i * 1.1 });
      }

      const nucleus = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 18, 18),
        new THREE.MeshStandardMaterial({
          color: 0xa855f7,
          emissive: 0x7c3aed,
          emissiveIntensity: 1.1,
        })
      );
      group.add(nucleus);

      return {
        group,
        animate(elapsed, delta, locked) {
          group.rotation.y += delta * (locked ? 1.3 : 0.6);
          for (const l of lobes) {
            const stretch = 0.85 + Math.sin(elapsed * 2.8 + l.phase) * 0.24;
            l.mesh.position.copy(l.dir).multiplyScalar(stretch);
          }
        },
      };
    }

    // Slot 2: Bakteri (Prokaryot Çubuk Kapsül + İç DNA Halkası)
    const capsule = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.18, 0.44, 12, 24),
      new THREE.MeshPhysicalMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.72,
        roughness: 0.15,
        clearcoat: 1,
      })
    );
    capsule.rotation.z = Math.PI * 0.28;
    group.add(capsule);

    const dnaRing = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.1, 0.022, 48, 8, 2, 3),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 1.2 })
    );
    group.add(dnaRing);

    for (let f = -1; f <= 1; f += 1) {
      const c = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.26, -0.22 + f * 0.06, 0),
        new THREE.Vector3(-0.46, -0.34 + f * 0.1, 0.08 * f),
        new THREE.Vector3(-0.62, -0.4 + f * 0.08, -0.06 * f),
      ]);
      const tail = new THREE.Mesh(
        new THREE.TubeGeometry(c, 12, 0.012, 6, false),
        new THREE.MeshBasicMaterial({ color: 0xfde68a })
      );
      group.add(tail);
    }

    return {
      group,
      animate(_elapsed, delta, locked) {
        group.rotation.y += delta * (locked ? 1.5 : 0.75);
        dnaRing.rotation.x += delta * 1.4;
      },
    };
  }

  /* ==========================================================================
   * 3. ANIMALS (Omurgalı ve Omurgasızlar Safarisi — X-Ray İskelet Tarayıcısı!)
   * Slot 0: Memeliler (X-Ray Yarasa — Kanat & Neon Omurga)
   * Slot 1: Kuşlar (Penguen + İç Omurga)
   * Slot 2: Omurgasızlar (Kanat Çırpan Altın Kelebek — Omurgasız!)
   * ======================================================================== */
  if (theme === "ANIMALS") {
    const xrayBoneMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });

    if (slotIndex === 0) {
      // X-Ray Yarasa (Kanatlı Memeli + Parlayan Omurga & Kaburga!)
      const body = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.12, 0.26, 8, 16),
        new THREE.MeshPhysicalMaterial({
          color: 0x312e81,
          transparent: true,
          opacity: 0.72,
          clearcoat: 0.8,
        })
      );
      group.add(body);

      // Parlayan X-Ray Omurga + 4 Kaburga Halkası
      const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.36, 8), xrayBoneMat);
      group.add(spine);
      for (const ry of [-0.08, 0, 0.08]) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.014, 8, 16), xrayBoneMat);
        rib.rotation.x = Math.PI / 2;
        rib.position.y = ry;
        group.add(rib);
      }

      // Kulaklar
      for (const ex of [-0.07, 0.07]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 8), goldMat);
        ear.position.set(ex, 0.28, 0);
        group.add(ear);
      }

      // İki Kanat + X-Ray Kanat Kemikleri
      const wingMat = new THREE.MeshPhysicalMaterial({
        color: 0x4f46e5,
        emissive: 0x3730a3,
        emissiveIntensity: 0.45,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
      });

      function buildBatWing(sign: number) {
        const pivot = new THREE.Group();
        pivot.position.set(sign * 0.1, 0.06, 0);
        const shape = new THREE.Shape();
        shape.moveTo(0, 0);
        shape.lineTo(sign * 0.56, 0.2);
        shape.lineTo(sign * 0.48, -0.22);
        shape.quadraticCurveTo(sign * 0.28, -0.06, sign * 0.2, -0.2);
        shape.quadraticCurveTo(sign * 0.08, -0.08, 0, -0.16);
        shape.closePath();
        const wingMesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), wingMat);
        const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1, 8), xrayBoneMat);
        alignCylinderBetween(bone, new THREE.Vector3(0, 0, 0.01), new THREE.Vector3(sign * 0.54, 0.19, 0.01));
        pivot.add(wingMesh, bone);
        return pivot;
      }

      const leftWing = buildBatWing(-1);
      const rightWing = buildBatWing(1);
      group.add(leftWing, rightWing);

      return {
        group,
        animate(elapsed, delta, locked) {
          group.rotation.y += delta * (locked ? 1.2 : 0.55);
          const flap = Math.sin(elapsed * 4.5) * 0.34;
          leftWing.rotation.y = flap;
          rightWing.rotation.y = -flap;
        },
      };
    }

    if (slotIndex === 1) {
      // Kuşlar: Penguen + X-Ray Omurga
      const penguinBody = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.22, 0.36, 10, 22),
        new THREE.MeshPhysicalMaterial({
          color: 0x0f172a,
          roughness: 0.25,
          clearcoat: 0.85,
          transparent: true,
          opacity: 0.86,
        })
      );
      const belly = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
      );
      belly.scale.set(0.88, 1.35, 0.6);
      belly.position.set(0, -0.05, 0.13);

      const beak = new THREE.Mesh(
        new THREE.ConeGeometry(0.065, 0.18, 12),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3 })
      );
      beak.rotation.x = Math.PI / 2;
      beak.position.set(0, 0.24, 0.24);

      const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), xrayBoneMat);
      spine.position.set(0, 0, -0.02);

      const flipperGeo = new THREE.BoxGeometry(0.06, 0.32, 0.14);
      const flipperMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 });
      const lf = new THREE.Mesh(flipperGeo, flipperMat);
      lf.position.set(-0.25, -0.02, 0);
      lf.rotation.z = 0.28;
      const rf = new THREE.Mesh(flipperGeo, flipperMat);
      rf.position.set(0.25, -0.02, 0);
      rf.rotation.z = -0.28;

      group.add(penguinBody, belly, beak, spine, lf, rf);
      return {
        group,
        animate(elapsed, delta, locked) {
          group.rotation.y += delta * (locked ? 1.3 : 0.6);
          group.rotation.z = Math.sin(elapsed * 3) * 0.08;
        },
      };
    }

    // Slot 2: Omurgasızlar — Kanat Çırpan Altın-Turuncu Kelebek!
    const thorax = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.045, 0.34, 8, 14),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 })
    );
    group.add(thorax);

    const wingMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.55,
      roughness: 0.18,
      metalness: 0.35,
      clearcoat: 1,
      side: THREE.DoubleSide,
    });

    function buildButterflyWing(sign: number) {
      const pivot = new THREE.Group();
      pivot.position.set(sign * 0.03, 0.02, 0);
      const upper = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20), wingMat);
      upper.scale.set(1.25, 0.92, 1);
      upper.position.set(sign * 0.3, 0.16, 0);
      const lower = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), wingMat);
      lower.scale.set(1.05, 0.95, 1);
      lower.position.set(sign * 0.22, -0.14, 0);
      const spot = new THREE.Mesh(
        new THREE.CircleGeometry(0.075, 14),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide })
      );
      spot.position.set(sign * 0.32, 0.18, 0.01);
      pivot.add(upper, lower, spot);
      return pivot;
    }

    const bLeft = buildButterflyWing(-1);
    const bRight = buildButterflyWing(1);
    group.add(bLeft, bRight);

    return {
      group,
      animate(elapsed, delta, locked) {
        group.rotation.y += delta * (locked ? 1.2 : 0.55);
        const flap = Math.sin(elapsed * 6.5) * 0.55;
        bLeft.rotation.y = flap;
        bRight.rotation.y = -flap;
      },
    };
  }

  /* ==========================================================================
   * 4. THEATER (Deyimler ve Mecaz Sahnesi)
   * Slot 0: Telaş & Heyecan (Alev Heykeli — Etekleri tutuşmak)
   * Slot 1: Gizlice Dinleme (Altın Akustik Borazan & Ses Dalgaları — Kulak kabartmak)
   * Slot 2: İçtenlik & Değer (3B Kalp & Altın Taç — Gözüne girmek)
   * ======================================================================== */
  if (theme === "THEATER") {
    if (slotIndex === 0) {
      // Alev Heykeli (Telaş & Heyecan)
      const outerFlame = new THREE.Mesh(
        new THREE.ConeGeometry(0.32, 0.78, 16),
        new THREE.MeshPhysicalMaterial({
          color: 0xf97316,
          emissive: 0xea580c,
          emissiveIntensity: 0.95,
          transparent: true,
          opacity: 0.85,
          clearcoat: 0.8,
        })
      );
      const innerFlame = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.52, 16),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      innerFlame.position.y = -0.08;
      const side1 = new THREE.Mesh(
        new THREE.ConeGeometry(0.16, 0.45, 12),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.9 })
      );
      side1.position.set(0.2, -0.12, 0);
      side1.rotation.z = -0.35;
      const side2 = side1.clone();
      side2.position.set(-0.2, -0.12, 0);
      side2.rotation.z = 0.35;
      group.add(outerFlame, innerFlame, side1, side2);

      return {
        group,
        animate(elapsed, delta, locked) {
          group.rotation.y += delta * (locked ? 1.8 : 0.8);
          outerFlame.scale.set(1, 1 + Math.sin(elapsed * 9) * 0.14, 1);
        },
      };
    }

    if (slotIndex === 1) {
      // Ses Dalgaları & Altın Dinleme Borazanı
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.52, 24, 1, true), goldMat);
      horn.rotation.z = -Math.PI / 2;
      horn.position.x = -0.14;
      group.add(horn);

      const waveMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.85,
      });
      const waves: THREE.Mesh[] = [];
      for (let w = 0; w < 3; w += 1) {
        const arc = new THREE.Mesh(
          new THREE.TorusGeometry(0.22 + w * 0.14, 0.024, 10, 28, Math.PI * 0.85),
          waveMat
        );
        arc.rotation.z = -Math.PI * 0.42;
        arc.position.x = 0.08 + w * 0.06;
        group.add(arc);
        waves.push(arc);
      }

      return {
        group,
        animate(elapsed, delta, locked) {
          group.rotation.y += delta * (locked ? 1.3 : 0.6);
          for (let i = 0; i < waves.length; i += 1) {
            const p = (elapsed * 1.4 + i * 0.33) % 1;
            waves[i].scale.setScalar(0.85 + p * 0.45);
          }
        },
      };
    }

    // Slot 2: 3B Yakut-Altın Kalp Heykeli
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, -0.28);
    heartShape.bezierCurveTo(0.42, 0.02, 0.42, 0.38, 0.16, 0.38);
    heartShape.bezierCurveTo(0.04, 0.38, 0, 0.25, 0, 0.22);
    heartShape.bezierCurveTo(0, 0.25, -0.04, 0.38, -0.16, 0.38);
    heartShape.bezierCurveTo(-0.42, 0.38, -0.42, 0.02, 0, -0.28);

    const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 4,
    });
    heartGeo.center();

    const heart = new THREE.Mesh(
      heartGeo,
      new THREE.MeshPhysicalMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.65,
        roughness: 0.12,
        metalness: 0.2,
        clearcoat: 1,
      })
    );
    const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.026, 10, 36), goldMat);
    group.add(heart, crownRing);

    return {
      group,
      animate(elapsed, delta, locked) {
        group.rotation.y += delta * (locked ? 1.5 : 0.7);
        const beat = 1 + Math.sin(elapsed * 4.5) * 0.08;
        heart.scale.set(beat, beat, beat);
      },
    };
  }

  /* ==========================================================================
   * 5. CITY_MAP (Yön Bulma Kuryesi — İngilizce Yönler)
   * Slot 0: Sola Dönüş (3B Neon Sol Dönüş Oku)
   * Slot 1: Dümdüz İleri (3B İleri Navigasyon Oku)
   * Slot 2: İki Bina Arası (İki Işıklı Şehir Binası + Arasında Altın GPS Pini!)
   * ======================================================================== */
  if (slotIndex === 0) {
    // 90° Sola Dönüş 3B Oku
    const arrowMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.85,
      roughness: 0.15,
      clearcoat: 1,
    });
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.12), arrowMat);
    stem.position.set(0.16, -0.1, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.12), arrowMat);
    arm.position.set(0.04, 0.12, 0);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.28, 4), goldMat);
    head.rotation.z = Math.PI / 2;
    head.position.set(-0.24, 0.12, 0);
    group.add(stem, arm, head);

    return {
      group,
      animate(elapsed, delta, locked) {
        group.rotation.y += delta * (locked ? 1.2 : 0.45);
        group.position.y += Math.sin(elapsed * 3) * 0.001;
      },
    };
  }

  if (slotIndex === 1) {
    // Dümdüz İleri 3B Navigasyon Oku
    const arrowMat = new THREE.MeshPhysicalMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: 0.9,
      roughness: 0.15,
      clearcoat: 1,
    });
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.48, 0.12), arrowMat);
    shaft.position.y = -0.14;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.36, 4), goldMat);
    tip.position.y = 0.24;
    group.add(shaft, tip);

    return {
      group,
      animate(_elapsed, delta, locked) {
        group.rotation.y += delta * (locked ? 1.4 : 0.6);
      },
    };
  }

  // Slot 2: İki Şehir Binası + Arasında Zıplayan Altın GPS Konum Pini!
  const bldgMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.55,
    roughness: 0.35,
  });
  const winMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  function buildMiniTower(x: number, h: number) {
    const t = new THREE.Group();
    t.position.set(x, -0.35 + h / 2, 0);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.26, h, 0.26), bldgMat);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.28), goldMat);
    roof.position.y = h / 2 + 0.02;
    t.add(body, roof);
    for (let wy = -h * 0.3; wy <= h * 0.3; wy += 0.18) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.27), winMat);
      w.position.y = wy;
      t.add(w);
    }
    return t;
  }

  const leftBldg = buildMiniTower(-0.32, 0.66);
  const rightBldg = buildMiniTower(0.32, 0.58);

  const pinGroup = new THREE.Group();
  const pinHead = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), goldMat);
  pinHead.position.y = 0.14;
  const pinTip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 14), goldMat);
  pinTip.rotation.x = Math.PI;
  pinTip.position.y = -0.02;
  pinGroup.add(pinHead, pinTip);
  pinGroup.position.set(0, 0.05, 0);

  group.add(leftBldg, rightBldg, pinGroup);

  return {
    group,
    animate(elapsed, delta, locked) {
      group.rotation.y += delta * (locked ? 1.2 : 0.5);
      pinGroup.position.y = 0.08 + Math.sin(elapsed * 4.2) * 0.09;
    },
  };
}
