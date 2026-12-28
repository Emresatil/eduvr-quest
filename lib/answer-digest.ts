/**
 * Sıfır gecikmeli (0 ms) anlık arayüz geri bildirimi için oturum-tuzlu (salted)
 * özet doğrulayıcı. Düz doğru cevap indeksi istemciye gönderilmez;
 * kesin XP, Altın, Yıldız ve Rozet puanlaması her zaman sunucuda yeniden doğrulanır.
 */

function fnv1a32(input: string, seed: number): string {
  let hash = seed >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

export function computeOptionDigest(
  salt: string,
  questionKey: string,
  optionIndex: number
): string {
  const payload = `${salt}|${questionKey}|${optionIndex}|eduvr`;
  return `${fnv1a32(payload, 0x811c9dc5)}${fnv1a32(payload, 0x9e3779b9)}`;
}

export function resolveCorrectIndexFromDigest(
  salt: string,
  questionKey: string,
  optionCount: number,
  expectedDigest: string
): number {
  for (let i = 0; i < optionCount; i += 1) {
    if (computeOptionDigest(salt, questionKey, i) === expectedDigest) {
      return i;
    }
  }
  return -1;
}

export function buildSafeHintText(
  explanation: string,
  correctOptionText: string
): string {
  let hint = explanation;
  if (
    correctOptionText.length >= 4 &&
    correctOptionText.length <= 28 &&
    hint
      .toLocaleLowerCase("tr-TR")
      .includes(correctOptionText.toLocaleLowerCase("tr-TR"))
  ) {
    const escaped = correctOptionText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    hint = hint.replace(new RegExp(escaped, "gi"), "•••");
  }
  return hint;
}
