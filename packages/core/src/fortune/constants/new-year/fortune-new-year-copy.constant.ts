import { FORTUNE_NEW_YEAR_STAR_SIGN_2027 } from '#core/fortune/constants/new-year/star-sign-2027.constant';
import { FORTUNE_NEW_YEAR_TTI_2027 } from '#core/fortune/constants/new-year/tti-2027.constant';
import type { FortuneNewYearRegistryType } from '#core/fortune/types/fortune-new-year.type';

/** 연도 → 문구 묶음. 서버 페이지·서버 컴포넌트에서만 import한다(메뉴 번들 크기) */
export const FORTUNE_NEW_YEAR_COPY: FortuneNewYearRegistryType = {
  2027: {
    tti: FORTUNE_NEW_YEAR_TTI_2027,
    starSign: FORTUNE_NEW_YEAR_STAR_SIGN_2027,
  },
};
