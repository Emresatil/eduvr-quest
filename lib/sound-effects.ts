"use client";

/**
 * Sıfır harici ses dosyası gerektiren, hafif Web Audio API sentezleyici.
 * Tüm fonksiyonlar tarayıcı kısıtlamalarına ve SSR ortamına karşı güvenlidir.
 */

type BrowserAudioWindow = Window & {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
};

let sharedContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const win = window as BrowserAudioWindow;
  const AudioCtx = win.AudioContext ?? win.webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedContext) {
    try {
      sharedContext = new AudioCtx();
    } catch {
      return null;
    }
  }

  if (sharedContext.state === "suspended") {
    sharedContext.resume().catch(() => {
      // Kullanıcı etkileşimi yoksa sessiz geçilir
    });
  }

  return sharedContext;
}

function playTone(params: {
  freq: number;
  endFreq?: number;
  duration: number;
  delay?: number;
  type?: OscillatorType;
  volume?: number;
}) {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const startAt = ctx.currentTime + (params.delay ?? 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = params.type ?? "sine";
    osc.frequency.setValueAtTime(params.freq, startAt);
    if (params.endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(40, params.endFreq),
        startAt + params.duration
      );
    }

    const peak = params.volume ?? 0.08;
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.linearRampToValueAtTime(peak, startAt + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + params.duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startAt);
    osc.stop(startAt + params.duration + 0.02);
  } catch {
    // Ses çalma engellenirse sessiz geçilir
  }
}

/** Yumuşak buton / kart geçiş "tık" sesi */
export function playUiClick(enabled: boolean) {
  if (!enabled) return;
  playTone({
    freq: 520,
    endFreq: 340,
    duration: 0.055,
    type: "triangle",
    volume: 0.07,
  });
}

/** Soru seçeneği işaretlendiğinde adım ilerledikçe yükselen tatmin edici "pop/ding" sesi */
export function playOptionSelect(enabled: boolean, stepIndex = 0) {
  if (!enabled) return;
  const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  const baseFreq = pentatonic[stepIndex % pentatonic.length];
  playTone({
    freq: baseFreq,
    endFreq: baseFreq * 1.06,
    duration: 0.11,
    type: "sine",
    volume: 0.08,
  });
  playTone({
    freq: baseFreq * 1.5,
    duration: 0.09,
    delay: 0.035,
    type: "triangle",
    volume: 0.045,
  });
}

/** Oturum başarıyla geçildiğinde neşeli 4 notalı zafer akoru */
export function playVictorySound(enabled: boolean) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone({
      freq,
      duration: idx === notes.length - 1 ? 0.34 : 0.14,
      delay: idx * 0.075,
      type: "triangle",
      volume: 0.085,
    });
  });
}

/** Seviye atlama, %100 tam puan veya yeni rozet açılışında parlak fanfar */
export function playLevelUpSound(enabled: boolean) {
  if (!enabled) return;
  const fanfare = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
  fanfare.forEach((freq, idx) => {
    playTone({
      freq,
      duration: idx >= fanfare.length - 2 ? 0.38 : 0.14,
      delay: idx * 0.07,
      type: idx % 2 === 0 ? "triangle" : "sine",
      volume: 0.09,
    });
  });
}

/** Geçme sınırının altında kalındığında yumuşak geri bildirim sesi */
export function playSoftRetrySound(enabled: boolean) {
  if (!enabled) return;
  playTone({ freq: 392, duration: 0.14, delay: 0, type: "sine", volume: 0.07 });
  playTone({
    freq: 311.13,
    duration: 0.24,
    delay: 0.13,
    type: "sine",
    volume: 0.07,
  });
}

/** Anlık doğru cevap sesi — kombo arttıkça perde yükselir */
export function playCorrectSound(enabled: boolean, combo = 1) {
  if (!enabled) return;
  const clampedCombo = Math.min(Math.max(1, combo), 6);
  const semitoneBoost = Math.pow(1.06, clampedCombo - 1);
  const base = 587.33 * semitoneBoost; // D5'ten yukarı doğru
  playTone({
    freq: base,
    duration: 0.11,
    delay: 0,
    type: "triangle",
    volume: 0.085,
  });
  playTone({
    freq: base * 1.25,
    duration: 0.16,
    delay: 0.065,
    type: "sine",
    volume: 0.09,
  });
  if (clampedCombo >= 3) {
    playTone({
      freq: base * 1.5,
      duration: 0.2,
      delay: 0.125,
      type: "triangle",
      volume: 0.075,
    });
  }
}

/** Yanlış cevap / kalp kaybı sesi */
export function playWrongSound(enabled: boolean) {
  if (!enabled) return;
  playTone({
    freq: 240,
    endFreq: 165,
    duration: 0.15,
    delay: 0,
    type: "sawtooth",
    volume: 0.045,
  });
  playTone({
    freq: 175,
    endFreq: 120,
    duration: 0.22,
    delay: 0.09,
    type: "triangle",
    volume: 0.06,
  });
}

/** 50/50 veya Bilimsel İpucu jokeri aktifleştirme parıltı sesi */
export function playLifelineSound(enabled: boolean) {
  if (!enabled) return;
  const sparkle = [659.25, 880, 1174.66];
  sparkle.forEach((freq, idx) => {
    playTone({
      freq,
      duration: 0.12,
      delay: idx * 0.05,
      type: "sine",
      volume: 0.065,
    });
  });
}

/** 2D İnteraktif Laboratuvar veya eşleştirme kilidi açıldığında bilim-kurgu akoru */
export function playLabSuccessSound(enabled: boolean) {
  if (!enabled) return;
  const chord = [440, 554.37, 659.25, 880];
  chord.forEach((freq, idx) => {
    playTone({
      freq,
      duration: 0.26,
      delay: idx * 0.055,
      type: "triangle",
      volume: 0.075,
    });
  });
}

/** 60 saniye Yıldırım Arenası geri sayım tik sesi */
export function playTickSound(enabled: boolean, urgent = false) {
  if (!enabled) return;
  playTone({
    freq: urgent ? 980 : 640,
    endFreq: urgent ? 740 : 520,
    duration: 0.045,
    type: urgent ? "square" : "triangle",
    volume: urgent ? 0.045 : 0.035,
  });
}
