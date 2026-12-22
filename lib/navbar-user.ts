import { cache } from "react";
import {
  getCachedNavbarUserSnapshot,
  type CachedNavbarSnapshot,
} from "@/lib/cached-data";

export type NavbarUserSnapshot = CachedNavbarSnapshot;

/**
 * React cache() + Next.js 16 "use cache" çift katmanı ile:
 * - İstek içinde NavbarAuthActions ve MobileNavMenu aynı sonucu paylaşır
 * - İstekler arasında kullanıcı HUD verisi RAM önbellekten <1 ms döner
 * - XP/Altın/Mağaza değişikliklerinde updateTag(`user-${userId}`) anında tazeler
 */
export const getNavbarUserSnapshot = cache(
  async (userId: string): Promise<NavbarUserSnapshot | null> => {
    return getCachedNavbarUserSnapshot(userId);
  }
);
