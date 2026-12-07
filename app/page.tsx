import {
  Award,
  CheckCircle2,
  Compass,
  Cpu,
  Flame,
  FlaskConical,
  Glasses,
  GraduationCap,
  Languages,
  Layers,
  Lock,
  MonitorPlay,
  Rocket,
  Server,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import {
  BADGE_DEFINITIONS,
  CATEGORIES,
  LEVELS,
  XP_RULES,
} from "@/lib/gamification-config";

const BADGE_ICON_MAP = {
  rocket: Rocket,
  target: Target,
  flask: FlaskConical,
  compass: Compass,
  languages: Languages,
  sparkles: Sparkles,
  flame: Flame,
} as const;

const CATEGORY_ICON_MAP = {
  SCIENCE: FlaskConical,
  MATH: Compass,
  LANGUAGE: Languages,
  ENGINEERING: Cpu,
} as const;

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Hesap Oluştur ve VR Kodunu Al",
    description:
      "K12 veya yükseköğretim öğrencisi portala kayıt olur; profilinde kendisine özel 6 haneli VR Eşleştirme Kodu (örn. EDU-4921) oluşturulur.",
    icon: GraduationCap,
  },
  {
    step: "02",
    title: "Unity VR veya Web Pratiğini Tamamla",
    description:
      "Öğrenci VR gözlüğündeki Unity simülasyonunu bitirdiğinde sonuç doğrudan API'ye iletilir. VR gözlüğü olmayanlar web portalı üzerinden etkileşimli pratik yapabilir.",
    icon: MonitorPlay,
  },
  {
    step: "03",
    title: "Sunucuda Otomatik XP, Seviye ve Rozet",
    description:
      "Sunucu başarı yüzdesi, zorluk, günlük seri ve aktif görevlere göre puanı güvenli biçimde hesaplar; profil ve liderlik tablosu anında güncellenir.",
    icon: Trophy,
  },
] as const;

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* Hero */}
      <section className="relative border-b border-slate-200/80 bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 dark:border-slate-800/80 dark:from-indigo-950/30 dark:via-slate-950 dark:to-slate-950">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-xs dark:border-indigo-500/30 dark:bg-slate-900/90 dark:text-indigo-300">
                <Glasses className="h-3.5 w-3.5" aria-hidden="true" />
                <span>K12 &amp; Yükseköğretim İçin Oyunlaştırılmış VR Portalı</span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-tight dark:text-white">
                Sanal Gerçeklik Eğitimini{" "}
                <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">
                  Ölçülebilir Başarıya
                </span>{" "}
                Dönüştürün
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                EduVR Quest, öğrencilerin Unity VR gözlüğüyle veya doğrudan web
                üzerinden tamamladığı eğitim simülasyonlarını kaydeder; sunucu
                taraflı XP, seviye, otomatik rozet, günlük seri ve liderlik
                tablosu ile öğrenmeyi sürdürülebilir hale getirir.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#nasil-calisir"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                >
                  <Rocket className="h-4 w-4" aria-hidden="true" />
                  Sistemi Keşfet
                </a>
                <a
                  href="#oyunlastirma"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Award className="h-4 w-4" aria-hidden="true" />
                  XP &amp; Rozet Kuralları
                </a>
              </div>

              <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-slate-200 pt-6 dark:border-slate-800">
                <div>
                  <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Seviye Kademesi
                  </dt>
                  <dd className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                    {LEVELS.length} Seviye
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Otomatik Rozet
                  </dt>
                  <dd className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                    {BADGE_DEFINITIONS.length} Başarım
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Eğitim Alanı
                  </dt>
                  <dd className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                    {CATEGORIES.length} Kategori
                  </dd>
                </div>
              </dl>
            </div>

            {/* Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-indigo-500/5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Örnek Öğrenci Özeti
                    </p>
                    <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
                      Seviye 3 · Laboratuvar Uzmanı
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />5 Gün
                    Seri
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-slate-600 dark:text-slate-300">
                        780 / 1100 XP
                      </span>
                      <span className="text-indigo-600 dark:text-indigo-400">
                        Sonraki seviye: 320 XP
                      </span>
                    </div>
                    <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full w-[71%] rounded-full bg-gradient-to-r from-indigo-600 to-violet-500"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-dashed border-indigo-200 bg-indigo-50/60 p-3.5 dark:border-indigo-500/30 dark:bg-indigo-950/30">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-indigo-900 dark:text-indigo-200">
                        Unity VR Eşleştirme Kodu
                      </span>
                      <code className="rounded-md bg-white px-2.5 py-1 font-mono text-sm font-bold tracking-wider text-indigo-700 shadow-xs dark:bg-slate-900 dark:text-indigo-300">
                        EDU-4921
                      </code>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                      <p className="text-slate-500 dark:text-slate-400">
                        Son Oturum
                      </p>
                      <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                        Sanal Titrasyon Labı
                      </p>
                      <p className="mt-0.5 text-emerald-600 dark:text-emerald-400">
                        %100 Başarı · +175 XP
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                      <p className="text-slate-500 dark:text-slate-400">
                        Açılan Son Rozet
                      </p>
                      <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                        Tam İsabet
                      </p>
                      <p className="mt-0.5 text-indigo-600 dark:text-indigo-400">
                        Sunucu onaylı
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="nasil-calisir"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Çift Kanallı Akış: Nasıl Çalışır?
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-400">
            İster Unity VR gözlüğüyle ister doğrudan tarayıcıdan — tüm sonuçlar
            tek bir güvenli sunucu motorundan geçer.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/50"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-400 dark:text-slate-500">
                    ADIM {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Education Domains */}
      <section
        id="alanlar"
        className="border-y border-slate-200/80 bg-slate-100/60 dark:border-slate-800/80 dark:bg-slate-900/40"
      >
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              K12 ve Yükseköğretim Modül Alanları
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              Her alan hem K12 hem üniversite kademesine uygun VR ve web pratik
              simülasyonları barındırır.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICON_MAP[category.key];
              return (
                <div
                  key={category.key}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${category.accentClass} text-white shadow-xs`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {category.label}
                      </h3>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {category.description}
                    </p>
                  </div>

                  <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
                    <div className="flex items-start gap-2">
                      <span className="shrink-0 rounded bg-sky-100 px-1.5 py-0.5 font-semibold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
                        K12
                      </span>
                      <span className="text-slate-700 dark:text-slate-300">
                        {category.k12Example}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="shrink-0 rounded bg-violet-100 px-1.5 py-0.5 font-semibold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                        Üni
                      </span>
                      <span className="text-slate-700 dark:text-slate-300">
                        {category.higherEdExample}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Gamification Preview: Levels & Badges */}
      <section
        id="oyunlastirma"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Oyunlaştırma Kuralları: Seviyeler ve Rozetler
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              Başlangıç (+{XP_RULES.BASE_XP_BY_DIFFICULTY.EASY} XP), Orta (+
              {XP_RULES.BASE_XP_BY_DIFFICULTY.MEDIUM} XP) ve İleri (+
              {XP_RULES.BASE_XP_BY_DIFFICULTY.HARD} XP) modüllerle XP biriktir,
              seviye atla ve otomatik rozetlerin kilidini aç.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 sm:self-auto dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Tüm hesaplamalar sunucuda yapılır
          </span>
        </div>

        {/* 5 Levels */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {LEVELS.map((lvl) => (
            <div
              key={lvl.level}
              className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Seviye {lvl.level}
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {lvl.minXp} XP
                </span>
              </div>
              <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                {lvl.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {lvl.description}
              </p>
            </div>
          ))}
        </div>

        {/* 7 Badges */}
        <div className="mt-10">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Otomatik Kontrol Edilen Rozetler ({BADGE_DEFINITIONS.length})
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BADGE_DEFINITIONS.map((badge) => {
              const Icon =
                BADGE_ICON_MAP[badge.icon as keyof typeof BADGE_ICON_MAP] ??
                Award;
              return (
                <div
                  key={badge.code}
                  className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {badge.name}
                    </h4>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {badge.conditionText}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Architecture Highlights */}
      <section
        id="yol-haritasi"
        className="border-t border-slate-200/80 bg-slate-100/60 dark:border-slate-800/80 dark:bg-slate-900/40"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <Server className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                Sunucu Öncelikli Next.js 16
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Server Components, Server Actions ve Unity VR entegrasyonu için
                güvenli Route Handler mimarisi.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <Layers className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                PostgreSQL + Prisma ORM
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                8 ilişkili tablo, sürüm kontrollü migration dosyaları ve hazır
                demo verisi üreten seed betiği.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <Lock className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                Auth.js &amp; Rol Tabanlı Erişim
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Hash&apos;li parolalar, Öğrenci / Yönetici rolleri ve Zod ile
                sunucu taraflı girdi doğrulama.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Faz 0: Öneri, Tasarım Sistemi &amp; Dark Mode
            </span>
            <span>→ Faz 1: PostgreSQL &amp; Prisma (Sıradaki)</span>
            <span>→ Faz 2: Auth.js</span>
            <span>→ Faz 3: Oyunlaştırma &amp; Unity API</span>
          </div>
        </div>
      </section>
    </div>
  );
}
