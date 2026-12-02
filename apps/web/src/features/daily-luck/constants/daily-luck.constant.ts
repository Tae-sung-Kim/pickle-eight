import type { ShareCardFrameType, ShareTargetType } from '@/types/share.type';

export const DAILY_LUCK_PATH = '/daily-luck';
export const DAILY_LUCK_TAROT_PATH = '/tarot/daily';
export const DAILY_LUCK_MEAL_PATH = '/meal';

/** 메뉴 후보 seed 접두사. `접두사|날짜 키|끼니`로 쓴다. 바꾸면 모든 날의 후보가 바뀐다 */
export const DAILY_LUCK_MEAL_SEED_PREFIX = 'daily-luck-v1|meal';

/** 카드 고지 한 줄(plan 확정 결정 6). 화면 아래와 공유 이미지 꼬리에 같이 쓴다 */
export const DAILY_LUCK_NOTICE =
  '오락과 참고를 위한 한 장 카드입니다. 결과를 바탕으로 한 판단과 선택은 이용자 본인에게 있습니다.';

export const DAILY_LUCK_SEO = {
  title: '오늘의 운빨 카드 - 운세·타로·손 없는 날·메뉴 한 장',
  description:
    '오늘의 운세 요약, 오늘의 타로 한 장, 손없는날 여부, 행운 색·숫자, 오늘 뭐 먹지 메뉴 후보를 한국 시간 기준 한 장 카드로 보고 이미지로 저장해 보세요.',
  heading: '오늘의 운빨 카드',
  headerDescription:
    '오늘의 운세, 타로, 손 없는 날, 행운 색·숫자, 점심 메뉴 후보를 한 장에 모아 봅니다.',
  keywords: [
    '오늘의 운세',
    '오늘의 타로',
    '손없는날',
    '오늘 뭐 먹지',
    '오늘의 운빨 카드',
  ],
  ogAlt: '오늘의 운빨 카드 소개 이미지',
  ogTag: '오늘의 운빨 카드',
} as const;

/** 화면 문구. 모든 값은 copy 테스트 대상이다 */
export const DAILY_LUCK_TEXTS = {
  tarot: {
    title: '오늘의 타로',
    empty: '오늘의 카드를 아직 뽑지 않았어요.',
    drawLink: '오늘의 타로 뽑으러 가기',
    detailLink: '자세히 보기',
  },
  fortune: {
    title: '오늘의 운세',
    selectLabel: '띠 또는 별자리',
    placeholder: '선택하세요',
    ttiGroup: '띠',
    starSignGroup: '별자리',
    emptyNotice: '띠나 별자리를 고르면 오늘의 운세가 나와요.',
    luckyColor: '행운의 색',
    luckyNumbers: '행운 숫자',
    announceSuffix: ' 운세가 표시되었습니다',
    detailLink: '자세히 보기',
  },
  meal: {
    titles: {
      breakfast: '오늘의 아침 메뉴',
      lunch: '오늘의 점심 메뉴',
      dinner: '오늘의 저녁 메뉴',
    },
    candidates: '후보',
    separator: ' · ',
    primary: '대표 메뉴',
    alternative: '대안',
    note: '돌림판 결과와 다를 수 있고, 메뉴는 식사 시간대에 따라 바뀌어요',
    link: '돌림판으로 다시 뽑기',
  },
  noSon: {
    yes: '손 없는 날',
    no: '손 없는 날 아님',
    lunar: '음력',
  },
  shareEmpty: '타로를 뽑으면 카드를 이미지로 저장할 수 있어요',
  loading: '불러오는 중입니다',
} as const;

/** 서버 HTML의 값 기준 안내. 운세 문구·결과는 넣지 않는다 */
export const DAILY_LUCK_GUIDE = {
  title: '값 기준 안내',
  note: '각 값을 어떤 기준으로 정하는지 알려 드립니다.',
  items: [
    {
      title: '날짜',
      body: '모든 값은 한국 시간 기준 오늘 날짜로 정합니다. 자정이 지나면 새 날짜의 값으로 바뀝니다.',
    },
    {
      title: '타로',
      body: '오늘의 타로 화면에서 당일 뽑은 카드가 이 기기에 남아 있으면 그 카드를 보여 줍니다. 이 화면에서 카드를 새로 뽑지는 않습니다.',
      href: DAILY_LUCK_TAROT_PATH,
      linkLabel: '오늘의 타로 보기',
    },
    {
      title: '운세와 행운 색·숫자',
      body: '띠나 별자리를 고르고 운세 이용에 동의하면 오늘 날짜와 선택값으로 정한 운세 요약과 행운 색·숫자를 보여 줍니다. 같은 날 같은 선택이면 띠별·별자리 운세 화면과 같은 결과입니다. 선택값은 저장하지 않습니다.',
      href: '/fortune',
      linkLabel: '운세 전체 보기',
    },
    {
      title: '손 없는 날',
      body: '음력 날짜의 끝자리가 9나 0인 날을 손 없는 날로 표시합니다. 2026년부터 2049년까지의 음력 표를 바탕으로 한 참고용 값입니다.',
      href: '/no-son-days',
      linkLabel: '손 없는 날 달력 보기',
    },
    {
      title: '점심 메뉴 후보',
      body: '점심 메뉴 후보 한 가지를 날짜만으로 정해 보여 줍니다. 돌림판은 돌릴 때마다 무작위라 결과가 다를 수 있습니다.',
      href: DAILY_LUCK_MEAL_PATH,
      linkLabel: '뭐 먹지 돌림판 열기',
    },
  ],
} as const;

export const DAILY_LUCK_SHARE_TARGET: ShareTargetType = {
  pathname: DAILY_LUCK_PATH,
  title: DAILY_LUCK_SEO.heading,
  text: '오늘의 운빨 카드를 재미로 봤어요.',
  fileName: 'share-daily-luck.png',
};

export const DAILY_LUCK_SHARE_FRAME: ShareCardFrameType = {
  featureName: DAILY_LUCK_SEO.heading,
  pathname: DAILY_LUCK_PATH,
  notice: DAILY_LUCK_NOTICE,
  accent: 'lucky',
};
