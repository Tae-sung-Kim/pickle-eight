import {
  createCryptoUint32Source,
  getRejectionLimit,
  hasSecureRandom,
  randomIntBelow,
} from '@pickle-eight/core/shared/lib/random';
import type { LuckyDrawUint32SourceType } from '../types/lucky-draw.type';

// 난수 구현은 core 한 곳에만 둔다. 뽑기 도구가 쓰던 이름만 남긴다
export { randomIntBelow };

/** crypto.getRandomValues가 있는지. 없으면 도구 버튼을 막고 안내한다 */
export const isLuckyDrawRandomAvailable = hasSecureRandom;
export const createLuckyDrawCryptoSource = createCryptoUint32Source;
export const getLuckyDrawRejectionLimit = getRejectionLimit;

/** Durstenfeld 방식 Fisher-Yates. 원본을 바꾸지 않고 새 배열을 돌려준다 */
export function shuffleFisherYates<T>(
  items: readonly T[],
  source?: LuckyDrawUint32SourceType
): T[] {
  const result = [...items];
  for (let i = result.length - 1; i >= 1; i -= 1) {
    const j = randomIntBelow(i + 1, source);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
