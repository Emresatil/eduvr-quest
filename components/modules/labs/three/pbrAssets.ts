import * as THREE from "three";

/**
 * Custom HDR-benzeri stüdyo yansıma haritası (PMREM).
 * Tüm metal (altın, bakır, krom), cam (clearcoat) ve su yüzeylerine
 * sıcak altın ana ışık + camgöbeği yan ışık + parlak tavan yansıması kazandırır.
 */
export function createStudioEnvironment(
  renderer: THREE.WebGLRenderer
): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b1126);

  // Tavan sıcak-beyaz softbox
  const topBox = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.35, 2.2), side: THREE.DoubleSide })
  );
  topBox.position.set(0, 8, 0);
  topBox.rotation.x = Math.PI / 2;
  envScene.add(topBox);

  // Sağ ön sıcak altın ana softbox
  const goldPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.2, 0.9), side: THREE.DoubleSide })
  );
  goldPanel.position.set(8, 3, 6);
  goldPanel.lookAt(0, 0, 0);
  envScene.add(goldPanel);

  // Sol arka camgöbeği/indigo neon şerit (VR atmosfer yansıması)
  const cyanPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 7),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.1, 3.2), side: THREE.DoubleSide })
  );
  cyanPanel.position.set(-8, 2.5, -5);
  cyanPanel.lookAt(0, 0, 0);
  envScene.add(cyanPanel);

  // Ön yumuşak dolgu şeridi (cam yüzeylerde şık keskin parıltı çizgisi)
  const frontStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 2.2),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.8, 2.6), side: THREE.DoubleSide })
  );
  frontStrip.position.set(0, 4.5, 9);
  frontStrip.lookAt(0, 0, 0);
  envScene.add(frontStrip);

  // Alt morumsu zemin yansıması
  const floorBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.28, 0.22, 0.55), side: THREE.DoubleSide })
  );
  floorBounce.position.set(0, -7, 0);
  floorBounce.rotation.x = -Math.PI / 2;
  envScene.add(floorBounce);

  const envRT = pmrem.fromScene(envScene, 0.035);
  envScene.traverse((obj) => {
    const m = obj as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
    if (m.material) (m.material as THREE.Material).dispose();
  });
  pmrem.dispose();

  return envRT.texture;
}

/**
 * Yumuşak çok katmanlı radyal parlama dokusu (Additive Sprite için:
 * ateşböceği, güneş tacı, lazer kıvılcımı, ampul halesi, elektron, alev).
 */
export function createSoftGlowTexture(
  coreColor = "#ffffff",
  midColor = "#38bdf8",
  outerColor = "rgba(56,189,248,0)"
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, coreColor);
    g.addColorStop(0.22, coreColor);
    g.addColorStop(0.5, midColor);
    g.addColorStop(1, outerColor);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Dikeyde yumuşak eriyen hacimsel ışık/hologram konisi dokusu.
 */
export function createVolumetricBeamTexture(
  rgb = "56, 189, 248"
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, `rgba(${rgb}, 0)`);
    g.addColorStop(0.22, `rgba(${rgb}, 0.42)`);
    g.addColorStop(0.7, `rgba(${rgb}, 0.25)`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 256);

    // İnce dikey ışık demeti çizgileri
    for (let x = 4; x < 64; x += 8) {
      const s = ctx.createLinearGradient(0, 0, 0, 256);
      s.addColorStop(0, "rgba(255,255,255,0)");
      s.addColorStop(0.45, "rgba(255,255,255,0.28)");
      s.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = s;
      ctx.fillRect(x, 0, 2, 256);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Fırçalanmış antik altın doku + bump haritası.
 */
export function createBrushedGoldMaps(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");

  const b = document.createElement("canvas");
  b.width = 256;
  b.height = 256;
  const bCtx = b.getContext("2d");

  if (ctx && bCtx) {
    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, "#f59e0b");
    grad.addColorStop(0.45, "#fbbf24");
    grad.addColorStop(0.75, "#d97706");
    grad.addColorStop(1, "#fcd34d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 256, 256);

    // İnce fırça çizgileri
    for (let y = 0; y < 256; y += 2) {
      const shade = 110 + ((y * 37) % 45);
      ctx.fillStyle = `rgba(255,248,220,${(shade % 20) / 160})`;
      ctx.fillRect(0, y, 256, 1);
      bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      bCtx.fillRect(0, y, 256, 1);
    }
    // Dekoratif oyma kenarlık çizgisi
    ctx.strokeStyle = "rgba(120, 53, 15, 0.35)";
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 236, 236);
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

/**
 * Koyu obsidyen laboratuvar masası / hologram zemin dokusu (altın + camgöbeği kalibrasyon halkaları).
 */
export function createLabFloorTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    const bg = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
    bg.addColorStop(0, "#172554");
    bg.addColorStop(0.55, "#0f172a");
    bg.addColorStop(1, "#050816");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 512);

    // İnce altıgen / radyal kalibrasyon halkaları
    for (const [r, color, lw] of [
      [230, "rgba(251,191,36,0.38)", 2.5],
      [188, "rgba(56,189,248,0.28)", 1.5],
      [130, "rgba(56,189,248,0.22)", 1.2],
      [70, "rgba(251,191,36,0.32)", 1.8],
    ] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(256, 256, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Derece çentikleri
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 36; i += 1) {
      const a = (i / 36) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(a) * 188, 256 + Math.sin(a) * 188);
      ctx.lineTo(256 + Math.cos(a) * 230, 256 + Math.sin(a) * 230);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Altın-bakır yol izli koyu PCB elektronik tezgâh dokusu.
 */
export function createCircuitPcbTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#091326";
    ctx.fillRect(0, 0, 512, 512);

    // Mikro ızgara
    ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 512; i += 24) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    // Bakır & altın devre hatları
    ctx.strokeStyle = "rgba(251, 191, 36, 0.28)";
    ctx.lineWidth = 2.5;
    for (let k = 0; k < 14; k += 1) {
      const y = 36 + k * 34;
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(140 + (k % 3) * 40, y);
      ctx.lineTo(170 + (k % 3) * 40, y + (k % 2 === 0 ? 18 : -18));
      ctx.lineTo(488, y + (k % 2 === 0 ? 18 : -18));
      ctx.stroke();

      // Lehim pedleri
      ctx.fillStyle = "rgba(56, 189, 248, 0.45)";
      ctx.beginPath();
      ctx.arc(140 + (k % 3) * 40, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Organik yosunlu orman zemini + kabartma dokusu (Ekosistem adası).
 */
export function createMossTerrainMaps(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");

  const b = document.createElement("canvas");
  b.width = 512;
  b.height = 512;
  const bCtx = b.getContext("2d");

  if (ctx && bCtx) {
    const baseGrad = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
    baseGrad.addColorStop(0, "#34d399");
    baseGrad.addColorStop(0.55, "#15803d");
    baseGrad.addColorStop(1, "#064e3b");
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, 512, 512);

    bCtx.fillStyle = "#707070";
    bCtx.fillRect(0, 0, 512, 512);

    // Deterministik yosun, çimen öbekleri ve toprak benekleri
    for (let i = 0; i < 650; i += 1) {
      const x = (i * 97.3) % 512;
      const y = (i * 151.7) % 512;
      const r = 4 + (i % 14);
      const colors = [
        "rgba(74, 222, 128, 0.25)",
        "rgba(22, 101, 52, 0.35)",
        "rgba(163, 230, 53, 0.18)",
        "rgba(6, 78, 59, 0.32)",
      ];
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      const gVal = 90 + (i % 90);
      bCtx.fillStyle = `rgba(${gVal},${gVal},${gVal},0.45)`;
      bCtx.beginPath();
      bCtx.arc(x, y, r * 0.85, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(b);
  return { map, bumpMap };
}

/**
 * Katmanlı uçurum kayası dokusu + bump haritası.
 */
export function createCliffRockMaps(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");

  const b = document.createElement("canvas");
  b.width = 256;
  b.height = 256;
  const bCtx = b.getContext("2d");

  if (ctx && bCtx) {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#78716c");
    g.addColorStop(0.4, "#57534e");
    g.addColorStop(0.8, "#3f3a36");
    g.addColorStop(1, "#292524");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    bCtx.fillStyle = "#666666";
    bCtx.fillRect(0, 0, 256, 256);

    // Yatay ve çapraz kaya çatlakları
    for (let i = 0; i < 42; i += 1) {
      const y = (i * 19.4) % 256;
      ctx.strokeStyle = i % 2 === 0 ? "rgba(28,25,23,0.55)" : "rgba(168,162,158,0.28)";
      ctx.lineWidth = 2 + (i % 4);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(128, y + ((i % 3) - 1) * 14, 256, y);
      ctx.stroke();

      bCtx.strokeStyle = i % 2 === 0 ? "#222222" : "#bbbbbb";
      bCtx.lineWidth = 3;
      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.quadraticCurveTo(128, y + ((i % 3) - 1) * 14, 256, y);
      bCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  return { map, bumpMap };
}

/**
 * Su dalgası bump haritası (scroll ettikçe göl yüzeyi canlı dalgalanır!).
 */
export function createWaterRippleBumpMap(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 95; i += 1) {
      const x = (i * 53) % 256;
      const y = (i * 89) % 256;
      const rx = 18 + (i % 24);
      const ry = 6 + (i % 9);
      const g = ctx.createRadialGradient(x, y, 1, x, y, rx);
      g.addColorStop(0, "rgba(235,235,235,0.45)");
      g.addColorStop(0.6, "rgba(65,65,65,0.35)");
      g.addColorStop(1, "rgba(128,128,128,0)");
      ctx.fillStyle = g;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, ry / rx);
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/**
 * Rampa yüzeyleri için gerçekçi 4 ayrı PBR doku (Buz, Ahşap, Halı, Zımpara).
 */
export function createRampSurfaceTextures(): Record<
  "ice" | "wood" | "carpet" | "sand",
  THREE.CanvasTexture
> {
  function build(draw: (ctx: CanvasRenderingContext2D) => void) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    if (ctx) draw(ctx);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 1);
    return t;
  }

  return {
    ice: build((ctx) => {
      const g = ctx.createLinearGradient(0, 0, 256, 256);
      g.addColorStop(0, "#7dd3fc");
      g.addColorStop(0.5, "#38bdf8");
      g.addColorStop(1, "#e0f2fe");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 18; i += 1) {
        ctx.beginPath();
        ctx.moveTo((i * 37) % 256, (i * 23) % 256);
        ctx.lineTo(((i * 37) % 256) + 54, ((i * 23) % 256) + 26);
        ctx.stroke();
      }
    }),
    wood: build((ctx) => {
      ctx.fillStyle = "#b45309";
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 4) {
        ctx.fillStyle = y % 8 === 0 ? "rgba(120,53,15,0.45)" : "rgba(251,191,36,0.16)";
        ctx.fillRect(0, y, 256, 2);
      }
      ctx.strokeStyle = "rgba(69,26,3,0.4)";
      ctx.lineWidth = 2;
      for (let k = 0; k < 5; k += 1) {
        ctx.beginPath();
        ctx.ellipse(60 + k * 45, 40 + k * 42, 36, 9, 0.1, 0, Math.PI * 2);
        ctx.stroke();
      }
    }),
    carpet: build((ctx) => {
      ctx.fillStyle = "#6d28d9";
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 6) {
        for (let x = 0; x < 256; x += 6) {
          ctx.fillStyle =
            (x + y) % 12 === 0
              ? "rgba(196,181,253,0.28)"
              : "rgba(46,16,101,0.35)";
          ctx.fillRect(x, y, 4, 4);
        }
      }
    }),
    sand: build((ctx) => {
      ctx.fillStyle = "#be123c";
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 1600; i += 1) {
        const x = (i * 73) % 256;
        const y = (i * 139) % 256;
        ctx.fillStyle =
          i % 3 === 0
            ? "rgba(254,205,211,0.42)"
            : i % 3 === 1
              ? "rgba(76,5,25,0.55)"
              : "rgba(251,146,60,0.3)";
        ctx.fillRect(x, y, 2, 2);
      }
    }),
  };
}

/**
 * Yumuşak parlayan 3B atmosferik toz/kıvılcım bulutu oluşturur (kare pikseller değil, yuvarlak parlama!).
 */
export function createAmbientSparkles(
  count: number,
  spreadX: number,
  spreadY: number,
  spreadZ: number,
  colorHex = "#fde047"
): THREE.Points {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    pos[i * 3] = (((i * 73.13) % 100) / 100 - 0.5) * spreadX;
    pos[i * 3 + 1] = (((i * 41.77) % 100) / 100 - 0.5) * spreadY;
    pos[i * 3 + 2] = (((i * 29.53) % 100) / 100 - 0.5) * spreadZ;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));

  const tex = createSoftGlowTexture("#ffffff", colorHex, "rgba(0,0,0,0)");
  const mat = new THREE.PointsMaterial({
    map: tex,
    size: 0.24,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return new THREE.Points(geo, mat);
}

/**
 * İki nokta arasına 3B silindir (kablo, lazer, yay desteği, ip) hizalar.
 */
export function alignCylinderBetween(
  mesh: THREE.Object3D,
  start: THREE.Vector3,
  end: THREE.Vector3
) {
  const dir = new THREE.Vector3().subVectors(end, start);
  const len = Math.max(0.005, dir.length());
  mesh.position.copy(start).addScaledVector(dir, 0.5);
  mesh.scale.set(1, len, 1);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.normalize()
  );
}

export type LabelTone = "cyan" | "gold" | "emerald" | "rose" | "indigo";

const LABEL_TONES: Record<
  LabelTone,
  { border: string; bg: string; title: string; sub: string; dot: string }
> = {
  cyan: {
    border: "rgba(56, 189, 248, 0.85)",
    bg: "rgba(5, 13, 32, 0.88)",
    title: "#f8fafc",
    sub: "#7dd3fc",
    dot: "#38bdf8",
  },
  gold: {
    border: "rgba(251, 191, 36, 0.9)",
    bg: "rgba(18, 12, 5, 0.88)",
    title: "#fefce8",
    sub: "#fcd34d",
    dot: "#fbbf24",
  },
  emerald: {
    border: "rgba(52, 211, 153, 0.92)",
    bg: "rgba(4, 28, 22, 0.9)",
    title: "#ecfdf5",
    sub: "#6ee7b7",
    dot: "#34d399",
  },
  rose: {
    border: "rgba(251, 113, 133, 0.9)",
    bg: "rgba(32, 8, 16, 0.9)",
    title: "#fff1f2",
    sub: "#fda4af",
    dot: "#fb7185",
  },
  indigo: {
    border: "rgba(129, 140, 248, 0.9)",
    bg: "rgba(12, 11, 38, 0.88)",
    title: "#eef2ff",
    sub: "#a5b4fc",
    dot: "#818cf8",
  },
};

export interface HologramLabelHandle {
  sprite: THREE.Sprite;
  updateText: (title: string, subtitle?: string, tone?: LabelTone) => void;
  dispose: () => void;
}

function drawRoundedPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * 3B uzayda kameraya dönük cam-altın holografik etiket levhası üretir.
 * Dinamik metin güncellemelerini yalnızca içerik değiştiğinde yeniden çizer (0 CPU israfı).
 */
export function createHologramLabel(
  initialTitle: string,
  options?: {
    subtitle?: string;
    tone?: LabelTone;
    scale?: number;
  }
): HologramLabelHandle {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 148;
  const ctx = canvas.getContext("2d");

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  let lastKey = "";

  function draw(title: string, subtitle = "", tone: LabelTone = "cyan") {
    const key = `${title}|${subtitle}|${tone}`;
    if (key === lastKey || !ctx) return;
    lastKey = key;

    const palette = LABEL_TONES[tone];
    ctx.clearRect(0, 0, 512, 148);

    const hasSub = subtitle.trim().length > 0;
    const boxH = hasSub ? 116 : 86;
    const boxY = hasSub ? 14 : 28;

    // Dış parlama ve cam gövde
    ctx.save();
    drawRoundedPill(ctx, 14, boxY, 484, boxH, 24);
    ctx.fillStyle = palette.bg;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = palette.border;
    ctx.stroke();

    // Üst ince parlak cam yansıması
    const shine = ctx.createLinearGradient(0, boxY, 0, boxY + boxH * 0.45);
    shine.addColorStop(0, "rgba(255,255,255,0.14)");
    shine.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = shine;
    ctx.fill();
    ctx.restore();

    // Durum nokta ışığı
    ctx.beginPath();
    ctx.arc(46, hasSub ? boxY + 42 : boxY + boxH / 2, 8.5, 0, Math.PI * 2);
    ctx.fillStyle = palette.dot;
    ctx.fill();

    // Ana başlık (Türkçe tam karakter destekli, otomatik sığdırma)
    ctx.fillStyle = palette.title;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const maxW = 412;
    let fontSize = title.length > 22 ? 27 : title.length > 16 ? 31 : 35;
    ctx.font = `800 ${fontSize}px "Segoe UI", system-ui, -apple-system, sans-serif`;
    while (ctx.measureText(title).width > maxW && fontSize > 19) {
      fontSize -= 2;
      ctx.font = `800 ${fontSize}px "Segoe UI", system-ui, -apple-system, sans-serif`;
    }
    ctx.fillText(title, 266, hasSub ? boxY + 42 : boxY + boxH / 2 + 1);

    if (hasSub) {
      ctx.fillStyle = palette.sub;
      let subSize = subtitle.length > 28 ? 20 : 23;
      ctx.font = `700 ${subSize}px "Segoe UI", system-ui, -apple-system, sans-serif`;
      while (ctx.measureText(subtitle).width > 438 && subSize > 15) {
        subSize -= 1;
        ctx.font = `700 ${subSize}px "Segoe UI", system-ui, -apple-system, sans-serif`;
      }
      ctx.fillText(subtitle, 256, boxY + 84);
    }

    // Alt ince işaret üçgeni
    ctx.beginPath();
    ctx.moveTo(244, boxY + boxH);
    ctx.lineTo(268, boxY + boxH);
    ctx.lineTo(256, boxY + boxH + 14);
    ctx.closePath();
    ctx.fillStyle = palette.border;
    ctx.fill();

    texture.needsUpdate = true;
  }

  draw(initialTitle, options?.subtitle ?? "", options?.tone ?? "cyan");

  const mat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.renderOrder = 999;
  const s = options?.scale ?? 1.9;
  sprite.scale.set(s, s * (148 / 512), 1);

  return {
    sprite,
    updateText: draw,
    dispose() {
      texture.dispose();
      mat.dispose();
    },
  };
}
