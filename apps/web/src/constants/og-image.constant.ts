// OG 이미지 그룹 표. scripts/og-image/generate.mjs가 Node 타입 제거로 직접 읽으므로
// import 없이 지울 수 있는 타입 표기만 쓴다. 문구를 바꾸면 스크립트를 다시 실행해 PNG를 커밋한다.

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_IMAGE_DIR = '/og';
export const OG_IMAGE_SITE_NAME = '운빨연구소';

export type OgImageGroupType = {
  key: string;
  prefixes: string[];
  title: string;
  description: string;
  notice: string | null;
  // globals.css의 색 토큰 값(라이트). 이미지는 정적 HTML이라 값을 그대로 적는다.
  color: string;
};

const FORTUNE_NOTICE = '오락·참고용으로 제공합니다';

// 긴 접두사가 먼저다. 첫 일치 그룹을 쓴다. default는 접두사 없이 미등록 경로의 대체 그룹이다.
export const OG_IMAGE_GROUPS: OgImageGroupType[] = [
  {
    key: 'lotto',
    prefixes: ['/lotto'],
    title: '로또',
    description: '번호 생성 · 회차별 결과 · 채점 · 통계',
    notice: '복권 운영사와 제휴 관계가 없습니다 · 만 19세 이상 이용',
    color: '#2d6a3e',
  },
  {
    key: 'compatibility',
    prefixes: ['/fortune/compatibility'],
    title: '궁합',
    description: '띠 궁합 · 별자리 궁합',
    notice: FORTUNE_NOTICE,
    color: '#8a6110',
  },
  {
    key: 'new-year',
    prefixes: ['/fortune/new-year'],
    title: '신년운세',
    description: '띠별 · 별자리별 한 해 흐름',
    notice: FORTUNE_NOTICE,
    color: '#8a6110',
  },
  {
    key: 'fortune',
    prefixes: ['/fortune', '/daily-luck'],
    title: '운세',
    description: '오늘의 운세 · 띠별 운세 · 별자리 운세',
    notice: FORTUNE_NOTICE,
    color: '#8a6110',
  },
  {
    key: 'tarot',
    prefixes: ['/tarot'],
    title: '타로',
    description: '오늘의 타로 · 3장 타로',
    notice: FORTUNE_NOTICE,
    color: '#7a3358',
  },
  {
    key: 'dream',
    prefixes: ['/dream'],
    title: '꿈 해몽',
    description: '꿈 소재 사전',
    notice: FORTUNE_NOTICE,
    color: '#2a6672',
  },
  {
    key: 'meal',
    prefixes: ['/meal'],
    title: '오늘 뭐 먹지',
    description: '아침 · 점심 · 저녁 메뉴 무작위 룰렛',
    notice: null,
    color: '#a5481f',
  },
  {
    key: 'lucky-draw',
    prefixes: ['/lucky-draw'],
    title: '운빨 뽑기',
    description: '사다리 타기 · 돌림판 · 제비뽑기',
    notice: null,
    color: '#4b4690',
  },
  {
    key: 'no-son-days',
    prefixes: ['/no-son-days'],
    title: '손 없는 날',
    description: '손 없는 날 달력 · 이사 날짜',
    notice: '민속 풍습 기준 참고용입니다',
    color: '#2e5593',
  },
  {
    key: 'calculator',
    prefixes: [
      '/age-calculator',
      '/calendar',
      '/date-calculator',
      '/lunar-converter',
      '/tti-calculator',
      '/star-sign-calculator',
    ],
    title: '날짜·나이 계산기',
    description: '만 나이 · 음력 양력 · 띠 · 별자리 · 날짜',
    notice: null,
    color: '#2d6a3e',
  },
];

export const OG_IMAGE_DEFAULT_GROUP: OgImageGroupType = {
  key: 'default',
  prefixes: ['/', '/privacy', '/terms', '/api-docs'],
  title: '운빨연구소',
  description: '운세 · 타로 · 꿈 해몽 · 뭐 먹지 · 뽑기 · 날짜 계산',
  notice: null,
  color: '#2d6a3e',
};
