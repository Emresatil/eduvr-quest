import { timingSafeEqual } from "crypto";

/**
 * Unity VR istemcilerinden gelen x-vr-api-key header değerini
 * zamanlama saldırılarına karşı güvenli şekilde doğrular.
 */
export function isValidVrApiKey(providedKey: string | null): boolean {
  const expectedKey = process.env.VR_API_KEY;
  if (!expectedKey || !providedKey) {
    return false;
  }
  const a = Buffer.from(providedKey);
  const b = Buffer.from(expectedKey);
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}
