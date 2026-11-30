import { z } from 'zod';

/** 문자열(빈 값 포함)을 숫자로 전처리하는 폼 입력 스키마 */
export const toNumber = (min: number, max?: number) =>
  z.preprocess(
    (v) => {
      if (v === '' || v === null || v === undefined) return undefined;
      const n = Number(v);
      return Number.isFinite(n) ? n : v;
    },
    z
      .number({
        error: (issue) =>
          issue.input === undefined ? '필수 입력입니다.' : '숫자를 입력하세요.',
      })
      .int('정수를 입력하세요.')
      .min(min, `${min} 이상이어야 합니다.`)
      .refine((n) => (typeof max === 'number' ? n <= max : true), {
        message: `${max} 이하이어야 합니다.`,
      })
  );
