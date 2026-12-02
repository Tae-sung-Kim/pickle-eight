import { describe, expect, it } from 'vitest';
import { toNumber } from '@/features/lotto/utils/lotto-form.util';

const msg = (schema: ReturnType<typeof toNumber>, v: unknown) => {
  const r = schema.safeParse(v);
  return r.success ? null : r.error.issues[0].message;
};

describe('toNumber', () => {
  const s = toNumber(1, 45);

  it('빈 값과 undefined는 필수 입력 오류', () => {
    expect(msg(s, '')).toBe('필수 입력입니다.');
    expect(msg(s, undefined)).toBe('필수 입력입니다.');
  });

  it('숫자가 아니면 오류', () => {
    expect(msg(s, 'abc')).toBe('숫자를 입력하세요.');
  });

  it('소수는 오류', () => {
    expect(msg(s, '1.5')).toBe('정수를 입력하세요.');
  });

  it('범위를 벗어나면 오류', () => {
    expect(msg(s, 0)).toBe('1 이상이어야 합니다.');
    expect(msg(s, 46)).toBe('45 이하이어야 합니다.');
  });

  it('문자열 7은 숫자 7로 성공', () => {
    const r = s.safeParse('7');
    expect(r.success).toBe(true);
    expect(r.data).toBe(7);
  });

  it('max가 없으면 큰 수도 성공', () => {
    expect(toNumber(1).safeParse(1_000_000).success).toBe(true);
  });
});
