/** 연도 달력 화면·SEO 문구. 운세·길흉 설명은 넣지 않는다 */
export const CALENDAR_NOTICE =
  '한국천문연구원 자료(공공데이터포털)를 바탕으로 합니다. 절기 시각 등은 발표에 따라 바뀔 수 있으니 중요한 일정은 공식 자료로 확인하세요.';

export const CALENDAR_VIEW = {
  breadcrumbName: (year: number) => `${year}년 설날·입춘·윤달`,
  title: (year: number) => `${year}년 설날·입춘·윤달`,
  description: (year: number) =>
    `${year}년 설날, 입춘, 윤달 날짜와 24절기 시각을 정리했습니다.`,
  dates: {
    heading: '설날과 입춘',
    before: '입춘이 설날보다 앞에 듭니다.',
    same: '입춘과 설날이 같은 날입니다.',
    after: '입춘이 설날보다 뒤에 듭니다.',
  },
  leap: {
    heading: '윤달',
    none: (year: number) => `${year}년은 윤달이 없습니다.`,
    has: (year: number, month: number) =>
      `${year}년은 윤${month}월이 있습니다.`,
    next: (year: number, month: number) =>
      `다음 윤달은 ${year}년 윤${month}월입니다.`,
    outOfRange: '다음 윤달은 지원 범위 밖입니다.',
  },
  terms: {
    heading: '24절기',
    caption: (year: number) => `${year}년 24절기 날짜와 시각(한국 표준시)`,
    colName: '절기',
    colDate: '날짜',
    colTime: '시각',
  },
  yearLinks: { heading: '다른 연도' },
  faqHeading: '자주 묻는 질문',
  links: { lunar: '음력 양력 변환기', noSon: '손 없는 날 달력' },
} as const;
