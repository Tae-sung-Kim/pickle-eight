/**
 * 신년운세 SEO·화면 문구 템플릿. 연도는 인자로 받는다(연도 리터럴을 쓰지 않는다).
 * 금지 표현 검사 대상이다(unit/fortune/fortune-new-year-copy.test.ts).
 */
const DISCLAIMER_TAIL = '오락·참고용 콘텐츠입니다.';

export const FORTUNE_NEW_YEAR_SEO = {
  breadcrumbName: '신년운세',
  hub: {
    title: (year: number) => `${year} 신년운세 - 띠별·별자리 ${year}년 운세`,
    description: (year: number, ganjiKo: string, ttiName: string) =>
      `${year}년은 ${ganjiKo}년 ${ttiName} 해입니다. 12띠와 12별자리의 ${year}년 총운·재물·애정·직장·건강 흐름을 무료로 볼 수 있습니다. ${DISCLAIMER_TAIL}`,
    keywords: (year: number) => [
      `${year} 신년운세`,
      `${year} 띠별 운세`,
      `${year} 별자리 운세`,
      `${year}년 운세`,
    ],
    ogAlt: (year: number) => `${year} 신년운세 띠별·별자리 운세`,
    heading: (year: number) => `${year} 신년운세`,
    headerDescription: (year: number) =>
      `${year}년 띠별·별자리별 한 해 흐름을 읽어 봅니다.`,
  },
  tti: {
    title: (year: number, ganjiKo: string, name: string) =>
      `${year} ${name} 운세 - ${ganjiKo}년 ${name} 신년운세`,
    description: (year: number, name: string, summary: string) =>
      `${year}년 ${name}의 총운과 재물·애정·직장·건강 흐름. ${summary} ${DISCLAIMER_TAIL}`,
    keywords: (year: number, name: string) => [
      `${year} ${name} 운세`,
      `${year} ${name} 신년운세`,
      `${year}년 ${name}`,
    ],
    ogAlt: (year: number, name: string) => `${year}년 ${name} 신년운세`,
    heading: (year: number, name: string) => `${year}년 ${name} 운세`,
    headerDescription: (ganjiKo: string, name: string) =>
      `${ganjiKo}년 ${name}의 한 해 흐름입니다.`,
  },
  starSign: {
    title: (year: number, name: string) =>
      `${year} ${name} 운세 - ${year}년 별자리 신년운세`,
    description: (year: number, name: string, summary: string) =>
      `${year}년 ${name}의 총운과 재물·애정·직장·건강 흐름. ${summary} ${DISCLAIMER_TAIL}`,
    keywords: (year: number, name: string) => [
      `${year} ${name} 운세`,
      `${year} 별자리 운세`,
      `${year}년 ${name}`,
    ],
    ogAlt: (year: number, name: string) => `${year}년 ${name} 신년운세`,
    heading: (year: number, name: string) => `${year}년 ${name} 운세`,
    headerDescription: (year: number, name: string) =>
      `${name}의 ${year}년 한 해 흐름을 읽어 봅니다.`,
  },
} as const;

/** 화면 문구(ui-ux-design.md 승인 문구) */
export const FORTUNE_NEW_YEAR_VIEW = {
  previewNotice: '준비 중인 미리 보기 화면이며 검색에는 노출되지 않습니다.',
  empty: '지금 볼 수 있는 신년운세가 없습니다.',
  ttiListTitle: '띠별 신년운세',
  starSignListTitle: '별자리별 신년운세',
  pastTitle: '지난 신년운세',
  pastLinkLabel: (year: number) => `${year} 신년운세`,
  currentTtiBadge: (year: number) => `${year}년 띠 해`,
  ttiOthersTitle: (year: number) => `다른 띠의 ${year}년 운세`,
  starSignOthersTitle: (year: number) => `다른 별자리의 ${year}년 운세`,
  detailSectionTitle: '항목별 흐름',
  totalTitle: '총운',
  intro: {
    first: (year: number, ganji: string, ttiName: string) =>
      `${year}년은 ${ganji}년, ${ttiName} 해입니다.`,
    ipchun: (date: string | null) =>
      `띠는 입춘${date ? `(${date})` : ''}을 기준으로 나눕니다.`,
    seollalBefore: (date: string | null) =>
      `설날${date ? `(${date})` : ''}을 새해로 보는 방식도 있어, 1월과 2월 초에 태어났다면 띠가 다를 수 있습니다. 헷갈리면 `,
    calcLabel: '띠 계산기',
    seollalAfter: '에서 확인해 보세요.',
  },
  ttiIntro: {
    title: (name: string) => `${name}는 몇 년생인가요?`,
    years: (years: readonly number[], name: string) =>
      `${years.map((y) => `${y}년`).join(', ')}에 태어난 분이 ${name}입니다.`,
    basisBefore: '띠는 입춘을 기준으로 나누므로 1월과 2월 초에 태어났다면 ',
    calcLabel: '띠 계산기',
    basisAfter: '에서 확인해 보세요.',
  },
  starSignIntro: {
    title: (name: string) => `${name}는 언제 태어난 별자리인가요?`,
    range: (range: string, name: string) =>
      `일반적으로 ${range}에 태어난 분이 ${name}입니다.`,
    boundaryBefore: '경계일에 태어났다면 ',
    calcLabel: '별자리 계산기',
    boundaryAfter: '에서 확인해 보세요.',
  },
  existingLink: {
    intro: '한 해의 흐름은 신년운세에서 볼 수 있습니다.',
    compatibilityIntro: '각자의 한 해 흐름은 신년운세에서 볼 수 있습니다.',
    label: (year: number) => `${year} 신년운세 보기`,
  },
} as const;
