/**
 * Modül yıldız derecelendirmesi ve Yıldırım Arenası (Blitz) rütbe yardımcıları.
 * Sunucu ve istemci bileşenlerinde ortak kullanılır.
 */

export type StarCount = 0 | 1 | 2 | 3;

export function getModuleStars(scorePercent: number | null | undefined): StarCount {
  if (scorePercent === null || scorePercent === undefined || scorePercent < 60) {
    return 0;
  }
  if (scorePercent >= 95) return 3;
  if (scorePercent >= 80) return 2;
  return 1;
}

export function getStarLabel(stars: StarCount): string {
  switch (stars) {
    case 3:
      return "3 Yıldız · Tam Ustalık";
    case 2:
      return "2 Yıldız · Çok İyi";
    case 1:
      return "1 Yıldız · Tamamlandı";
    default:
      return "Henüz Tamamlanmadı";
  }
}

export type ArenaRank = "S" | "A" | "B" | "C";

export function getArenaRank(correctCount: number, accuracyPercent: number): {
  rank: ArenaRank;
  title: string;
  accentClass: string;
} {
  if (correctCount >= 10 && accuracyPercent >= 80) {
    return {
      rank: "S",
      title: "Yıldırım Efsanesi",
      accentClass: "from-amber-400 via-yellow-500 to-orange-500",
    };
  }
  if (correctCount >= 7 && accuracyPercent >= 70) {
    return {
      rank: "A",
      title: "Hız Şampiyonu",
      accentClass: "from-indigo-500 via-violet-500 to-fuchsia-500",
    };
  }
  if (correctCount >= 4) {
    return {
      rank: "B",
      title: "Çevik Kâşif",
      accentClass: "from-cyan-500 to-blue-600",
    };
  }
  return {
    rank: "C",
    title: "Isınma Turu",
    accentClass: "from-slate-500 to-slate-600",
  };
}
