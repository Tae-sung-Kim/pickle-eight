const UINT32_RANGE = 2 ** 32;
const POOL_SIZE = 256;
const MAX_REJECTIONS = 1000;

/** 0 이상 2^32 미만 정수를 하나씩 돌려주는 원천 */
export type Uint32SourceType = () => number;

/** Web Crypto 사용 가능 여부 */
export function hasSecureRandom(): boolean {
  return typeof globalThis.crypto?.getRandomValues === 'function';
}

/** 난수 소스 이름 (화면 안내용) */
export function getRandomSourceLabel(): string {
  return hasSecureRandom()
    ? 'crypto.getRandomValues'
    : 'Math.random (fallback)';
}

/** getRandomValues로 풀을 채워 하나씩 꺼내는 원천. 없으면 Error */
export function createCryptoUint32Source(): Uint32SourceType {
  if (!hasSecureRandom()) {
    throw new Error('crypto.getRandomValues is not available');
  }
  const pool = new Uint32Array(POOL_SIZE);
  let index = POOL_SIZE;
  return () => {
    if (index >= POOL_SIZE) {
      globalThis.crypto.getRandomValues(pool);
      index = 0;
    }
    return pool[index++];
  };
}

let defaultSource: Uint32SourceType | null = null;

/** 모듈 안 한 개를 지연 생성해 돌려준다 */
export function getDefaultUint32Source(): Uint32SourceType {
  if (!defaultSource) defaultSource = createCryptoUint32Source();
  return defaultSource;
}

/** 받아들이는 상한(이 값 이상은 버린다) = 2^32 − (2^32 mod n) */
export function getRejectionLimit(maxExclusive: number): number {
  return UINT32_RANGE - (UINT32_RANGE % maxExclusive);
}

/** [0, maxExclusive) 균등 정수. 거절 샘플링으로 모듈로 편향을 막는다 */
export function randomIntBelow(
  maxExclusive: number,
  source?: Uint32SourceType
): number {
  if (
    !Number.isInteger(maxExclusive) ||
    maxExclusive < 1 ||
    maxExclusive > UINT32_RANGE
  ) {
    throw new RangeError('maxExclusive must be an integer in [1, 2^32]');
  }
  if (maxExclusive === 1) return 0;
  const next = source ?? getDefaultUint32Source();
  const limit = getRejectionLimit(maxExclusive);
  for (let attempt = 0; attempt < MAX_REJECTIONS; attempt += 1) {
    const r = next();
    if (!Number.isInteger(r) || r < 0 || r >= UINT32_RANGE) {
      throw new RangeError('source must return an integer in [0, 2^32)');
    }
    if (r < limit) return r % maxExclusive;
  }
  throw new Error('too many rejected samples');
}

/** [0, maxExclusive) 정수. Web Crypto가 없는 구형 환경은 Math.random으로 대체 */
export function secureRandomInt(maxExclusive: number): number {
  if (!hasSecureRandom()) return Math.floor(Math.random() * maxExclusive);
  return randomIntBelow(maxExclusive);
}

/** [0, 1) 실수 */
export function secureRandomFloat(): number {
  if (!hasSecureRandom()) return Math.random();
  return getDefaultUint32Source()() / UINT32_RANGE;
}
