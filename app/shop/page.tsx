import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { ShoppingBag } from "lucide-react";
import { getServerSession } from "@/lib/auth";
import {
  getCachedShopItems,
  getCachedUserShopProfile,
} from "@/lib/cached-data";
import type { ShopRarity } from "@/lib/shop-config";
import { VISUAL_ASSETS } from "@/lib/visual-assets";
import {
  ShopClient,
  type ShopItemView,
} from "@/components/shop/ShopClient";

export const metadata: Metadata = {
  title: "Sanal Mağaza",
};

async function ShopContent() {
  const [session, items] = await Promise.all([
    getServerSession(),
    getCachedShopItems(),
  ]);

  const playerProfile = session?.user?.id
    ? await getCachedUserShopProfile(session.user.id)
    : null;

  const itemViews: ShopItemView[] = items.map((item) => ({
    id: item.id,
    code: item.code,
    name: item.name,
    description: item.description,
    category: item.category,
    priceCoins: item.priceCoins,
    rarity: item.rarity as ShopRarity,
    previewValue: item.previewValue,
  }));

  return <ShopClient items={itemViews} player={playerProfile} />;
}

export default function ShopPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="relative mb-8 overflow-hidden rounded-3xl border border-amber-300/50 bg-slate-950 p-6 text-white shadow-lg sm:p-8">
        <Image
          src={VISUAL_ASSETS.SHOP_BANNER}
          alt="EduVR Quest Sanal Mağaza 3B Hazine Vitrini"
          fill
          priority
          sizes="(max-width: 1152px) 100vw, 1152px"
          className="pointer-events-none object-cover opacity-50"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/92 via-slate-950/75 to-indigo-950/45" />

        <div className="relative max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-200 ring-1 ring-amber-400/35">
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Quest Altını &amp; Ödül Ekonomisi</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white">
            Sanal Mağaza
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
            VR ve Web simülasyonlarından kazandığın Quest Altınlarıyla özel
            avatar çerçeveleri, profil ünvanları ve Duolingo tarzı Seri Koruma
            Kalkanı aç.
          </p>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
        }
      >
        <ShopContent />
      </Suspense>
    </section>
  );
}
