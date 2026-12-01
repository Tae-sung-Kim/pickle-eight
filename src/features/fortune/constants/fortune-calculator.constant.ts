/** 띠 계산기·별자리 계산기 문구 전부. 화면 코드는 이 상수만 쓴다. 표현 규칙은 FORTUNE_FORBIDDEN_TERMS·PATTERNS로 검사한다 */

export const FORTUNE_CALCULATOR_PATHS = {
  tti: '/tti-calculator',
  'star-sign': '/star-sign-calculator',
} as const;

const SOLAR_TERM_SOURCE =
  '절기 정보는 한국천문연구원 특일 정보(공공데이터포털)를 바탕으로 합니다.';

const LUNAR_SOURCE =
  '음양력 정보는 한국천문연구원 음양력 정보(공공데이터포털)를 바탕으로 합니다.';

const DISCLAIMER =
  '이 계산은 입춘과 절기 시각을 기준으로 한 참고용 계산 결과이며 운세 해석을 담지 않습니다.';

export const FORTUNE_CALCULATOR_COMMON = {
  birthLabel: '생년월일(양력)',
  /** 시각 모름일 때 결과 줄 */
  bothText: (before: string, after: string): string =>
    `태어난 시각에 따라 ${before} 또는 ${after}입니다.`,
} as const;

export const FORTUNE_CALCULATOR = {
  tti: {
    seo: {
      title: '띠 계산기 - 생년월일로 내 띠 찾기(입춘 기준)',
      description:
        '생년월일을 넣으면 입춘 시각을 기준으로 내 띠를 계산합니다. 1·2월생처럼 띠가 헷갈린다면 설날 기준 띠도 함께 확인하세요.',
      keywords: ['띠 계산기', '내 띠 계산', '생년월일 띠', '띠 찾기'],
      ogAlt: '띠 계산기',
      breadcrumbName: '띠 계산기',
    },
    view: {
      title: '띠 계산기',
      description:
        '생년월일을 넣으면 입춘 시각을 기준으로 내 띠를 알려 드립니다.',
      submit: '내 띠 계산하기',
      idle: '생년월일을 넣고 내 띠 계산하기를 눌러 주세요.',
      found: (name: string): string => `입춘 시각을 기준으로 ${name}입니다.`,
      fortuneLinkLabel: '띠별 운세 보기',
    },
    disclaimer: DISCLAIMER,
    sources: [LUNAR_SOURCE, SOLAR_TERM_SOURCE],
    guide: {
      heading: '띠는 이렇게 계산합니다',
      body: '띠는 태어난 해의 12간지로 정해지며, 이 계산기는 해가 바뀌는 기준을 입춘 시각으로 봅니다. 입춘 전에 태어났다면 전년도 띠이고, 입춘 이후에 태어났다면 그해 띠입니다. 입춘이 드는 날에 태어났다면 태어난 시각을 넣어 입춘 시각 전후로 나눕니다. 설날을 기준으로 삼는 방식도 있어서 두 기준의 띠가 다르면 설날 기준 띠를 함께 보여 드립니다. 양력 생년월일만 받으며, 음력 생일은 음력 양력 변환기로 먼저 바꿔 주세요.',
    },
    faq: {
      items: [
        {
          question: '내 띠는 무엇인가요?',
          answer:
            '양력 생년월일을 넣으면 입춘 시각을 기준으로 띠를 알려 드립니다. 입춘 이후에 태어났다면 그해 띠, 그 전이라면 전년도 띠입니다.',
        },
        {
          question: '1·2월생도 띠가 바뀌나요?',
          answer:
            '입춘은 보통 2월 4일 무렵입니다. 1월생과 입춘 전의 2월생은 전년도 띠이고, 설날 기준으로는 띠가 다를 수 있어 두 기준을 함께 보여 드립니다.',
        },
        {
          question: '입춘 날에 태어났다면 어떻게 하나요?',
          answer:
            '입춘이 드는 시각을 기준으로 나뉘므로 태어난 시각을 넣어 주세요. 시각을 모르면 두 가지 띠를 함께 보여 드립니다.',
        },
        {
          question: '음력 생일로도 계산할 수 있나요?',
          answer:
            '이 계산기는 양력만 받습니다. 음력 생일은 음력 양력 변환기에서 양력으로 바꾼 뒤 넣어 주세요.',
        },
      ],
    },
  },
  'star-sign': {
    seo: {
      title: '별자리 계산기 - 생일로 내 별자리 찾기',
      description:
        '생년월일을 넣으면 내 별자리를 바로 알려 드립니다. 별자리가 바뀌는 경계일에 태어났다면 태어난 시각으로 판정합니다.',
      keywords: [
        '별자리 계산기',
        '생일 별자리',
        '별자리 찾기',
        '별자리 경계일',
      ],
      ogAlt: '별자리 계산기',
      breadcrumbName: '별자리 계산기',
    },
    view: {
      title: '별자리 계산기',
      description: '생년월일을 넣으면 내 별자리를 바로 알려 드립니다.',
      submit: '내 별자리 계산하기',
      idle: '생년월일을 넣고 내 별자리 계산하기를 눌러 주세요.',
      found: (name: string): string => `${name}입니다.`,
      fortuneLinkLabel: '별자리 운세 보기',
    },
    disclaimer: DISCLAIMER,
    sources: [SOLAR_TERM_SOURCE],
    guide: {
      heading: '별자리는 이렇게 계산합니다',
      body: '별자리는 태양의 위치로 정해지며, 이 계산기는 절기 가운데 중기 시각을 기준으로 별자리가 바뀌는 때를 정합니다. 바뀌는 날이 해마다 하루 정도 달라지므로 같은 생일이라도 해에 따라 별자리가 다를 수 있습니다. 별자리가 바뀌는 날에 태어났다면 태어난 시각을 넣어 바뀌는 시각 전후로 나눕니다. 시각을 모르면 두 별자리를 함께 보여 드립니다. 양력 생년월일만 받으며, 음력 생일은 음력 양력 변환기로 먼저 바꿔 주세요.',
    },
    faq: {
      items: [
        {
          question: '내 생일은 무슨 별자리인가요?',
          answer:
            '양력 생년월일을 넣으면 그해 절기 시각을 기준으로 별자리를 알려 드립니다.',
        },
        {
          question: '경계일에 태어나면 어떻게 정하나요?',
          answer:
            '별자리가 바뀌는 날에는 태어난 시각을 넣어 주세요. 바뀌는 시각 이후면 새 별자리, 그 전이면 이전 별자리입니다.',
        },
        {
          question: '태어난 시각을 모르면 어떻게 하나요?',
          answer: '시각 모름을 누르면 두 가지 별자리를 함께 보여 드립니다.',
        },
        {
          question: '해마다 별자리 경계일이 달라지나요?',
          answer:
            '태양의 위치로 정해서 바뀌는 날이 하루 정도 달라집니다. 그래서 경계일 근처 생일은 연도까지 확인합니다.',
        },
      ],
    },
  },
} as const;
