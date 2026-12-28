import Image from "next/image";
import Link from "next/link";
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
import { VISUAL_ASSETS } from "@/lib/visual-assets";
import { HeroVrShowcase } from "@/components/home/HeroVrShowcase";
import { HeroAmbientGlow } from "@/components/ui/motion/HeroAmbientGlow";
import { MagneticButton } from "@/components/ui/motion/MagneticButton";
import { MotionReveal } from "@/components/ui/motion/MotionReveal";
import { SpotlightCard } from "@/components/ui/motion/SpotlightCard";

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
      {/* Hero with Mouse-Reactive Ambient Glow */}
      <HeroAmbientGlow className="relative border-b border-slate-200/80 bg-gradient-to-b from-indigo-50/75 via-white to-slate-50 dark:border-slate-800/80 dark:from-indigo-950/35 dark:via-slate-950 dark:to-slate-950">
        <div className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <MotionReveal className="lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-xs dark:border-indigo-500/30 dark:bg-slate-900/90 dark:text-indigo-300">
                <Glasses className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  K12 &amp; Yükseköğretim İçin Oyunlaştırılmış VR Portalı
                </span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-tight dark:text-white">
                Sanal Gerçeklik Eğitimini{" "}
                <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-violet-400 dark:to-fuchsia-400">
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
                <MagneticButton>
                  <Link
                    href="/modules"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/25 transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                  >
                    <Rocket className="h-4 w-4" aria-hidden="true" />
                    Modülleri Keşfet
                  </Link>
                </MagneticButton>
                <MagneticButton strength={0.18}>
                  <a
                    href="#oyunlastirma"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Award className="h-4 w-4" aria-hidden="true" />
                    XP &amp; Rozet Kuralları
                  </a>
                </MagneticButton>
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
            </MotionReveal>

            {/* 3D Tilt Interactive VR HUD Card */}
            <div className="lg:col-span-5">
              <HeroVrShowcase />
            </div>
          </div>
        </div>
      </HeroAmbientGlow>

      {/* How It Works */}
      <section
        id="nasil-calisir"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <MotionReveal className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Çift Kanallı Akış: Nasıl Çalışır?
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-400">
            İster Unity VR gözlüğüyle ister doğrudan tarayıcıdan — tüm sonuçlar
            tek bir güvenli sunucu motorundan geçer.
          </p>
        </MotionReveal>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {HOW_IT_WORKS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <MotionReveal key={item.step} delay={idx * 0.08}>
                <SpotlightCard className="h-full bg-white p-6 shadow-xs dark:bg-slate-900">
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
                </SpotlightCard>
              </MotionReveal>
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
          <MotionReveal className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              K12 ve Yükseköğretim Modül Alanları
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              Her alan hem K12 hem üniversite kademesine uygun VR ve web pratik
              simülasyonları barındırır.
            </p>
          </MotionReveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {CATEGORIES.map((category, idx) => {
              const Icon = CATEGORY_ICON_MAP[category.key];
              const coverSrc = VISUAL_ASSETS.CATEGORY_COVERS[category.key];
              return (
                <MotionReveal key={category.key} delay={idx * 0.06}>
                  <SpotlightCard
                    tilt
                    className="group h-full overflow-hidden bg-white shadow-xs dark:bg-slate-900"
                  >
                    <div className="flex h-full flex-col justify-between">
                      <div>
                        {/* 3B Kategori Sahne Kapağı */}
                        <div className="relative h-40 w-full overflow-hidden bg-slate-950">
                          <Image
                            src={coverSrc}
                            alt={`${category.label} 3B VR Simülasyon Görseli`}
                            fill
                            sizes="(max-width: 640px) 100vw, 50vw"
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
                          <div
                            aria-hidden="true"
                            className="animate-sheen-hover pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                          />
                          <div className="absolute inset-x-5 bottom-3.5 flex items-center gap-3">
                            <span
                              className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${category.accentClass} text-white shadow-md`}
                            >
                              <Icon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <h3 className="text-lg font-extrabold text-white drop-shadow-xs">
                              {category.label}
                            </h3>
                          </div>
                        </div>

                        <p className="px-6 pt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                          {category.description}
                        </p>
                      </div>

                      <div className="mx-6 mt-5 space-y-2 border-t border-slate-100 py-4 text-xs dark:border-slate-800">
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
                  </SpotlightCard>
                </MotionReveal>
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
        <MotionReveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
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
        </MotionReveal>

        {/* 5 Levels */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {LEVELS.map((lvl, idx) => (
            <MotionReveal key={lvl.level} delay={idx * 0.05}>
              <SpotlightCard className="h-full bg-white p-4 dark:bg-slate-900">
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
              </SpotlightCard>
            </MotionReveal>
          ))}
        </div>

        {/* 7 Badges */}
        <div className="mt-10">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Otomatik Kontrol Edilen Rozetler ({BADGE_DEFINITIONS.length})
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BADGE_DEFINITIONS.map((badge, idx) => {
              const Icon =
                BADGE_ICON_MAP[badge.icon as keyof typeof BADGE_ICON_MAP] ??
                Award;
              return (
                <MotionReveal key={badge.code} delay={idx * 0.04}>
                  <SpotlightCard
                    tilt
                    spotlightColor="rgba(245, 158, 11, 0.12)"
                    borderSpotlightColor="rgba(245, 158, 11, 0.5)"
                    className="h-full bg-white p-4 dark:bg-slate-900"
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
                  </SpotlightCard>
                </MotionReveal>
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
            <MotionReveal delay={0}>
              <SpotlightCard className="h-full bg-white p-5 dark:bg-slate-900">
                <Server className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  Sunucu Öncelikli Next.js 16
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Server Components, Server Actions ve Unity VR entegrasyonu
                  için güvenli Route Handler mimarisi.
                </p>
              </SpotlightCard>
            </MotionReveal>
            <MotionReveal delay={0.07}>
              <SpotlightCard className="h-full bg-white p-5 dark:bg-slate-900">
                <Layers className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  PostgreSQL + Prisma ORM
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  15 ilişkili tablo, sürüm kontrollü migration dosyaları ve
                  hazır demo verisi üreten seed betiği.
                </p>
              </SpotlightCard>
            </MotionReveal>
            <MotionReveal delay={0.14}>
              <SpotlightCard className="h-full bg-white p-5 dark:bg-slate-900">
                <Lock className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  Auth.js &amp; Rol Tabanlı Erişim
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Hash&apos;li parolalar, Öğrenci / Öğretmen / Yönetici rolleri
                  ve Zod ile sunucu taraflı girdi doğrulama.
                </p>
              </SpotlightCard>
            </MotionReveal>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Tüm Fazlar Tamamlandı (Veritabanı, Auth, 3D WebGL Laboratuvar,
              Oyunlaştırma, Mağaza, Arena, B2B &amp; Sertifika)
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
