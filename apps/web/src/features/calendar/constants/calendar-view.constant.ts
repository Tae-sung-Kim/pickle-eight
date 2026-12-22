/** 연도 달력 화면·SEO 문구. 운세·길흉 설명은 넣지 않는다 */
export const CALENDAR_NOTICE =
  '한국천문연구원 자료(공공데이터포털)를 바탕으로 합니다. 절기 시각 등은 발표에 따라 바뀔 수 있으니 중요한 일정은 공식 자료로 확인하세요.';

/** 공휴일 표 고지. 조문 번호·노동법 해석 문구는 넣지 않는다 */
export const CALENDAR_HOLIDAY_NOTICES = [
  '공휴일은 「관공서의 공휴일에 관한 규정」과 해당 연도 관보 공고를 기준으로 합니다.',
  '임시공휴일과 선거일은 정부의 별도 공고에 따르며, 공고 뒤에 반영합니다.',
  '해석이 다르면 국가법령정보센터의 법령 원문을 따릅니다.',
  '출처: 한국천문연구원 특일 정보(공공데이터포털)',
] as const;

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
  holidays: {
    heading: (year: number) => `${year}년 공휴일`,
    caption: (year: number) => `${year}년 공휴일과 대체공휴일 날짜, 요일, 이름`,
    colDate: '날짜',
    colWeekday: '요일',
    colName: '이름',
    colKind: '구분',
    kindSubstitute: '대체공휴일',
    kindHoliday: '공휴일',
    pending: '공휴일 자료 준비 중',
    summaryTotal: '총 공휴일',
    summaryHoliday: '공휴일',
    summarySubstitute: '대체공휴일',
    summaryNote: '같은 날 겹친 공휴일은 하루로 셉니다.',
  },
  yearLinks: { heading: '다른 연도' },
  faqHeading: '자주 묻는 질문',
  links: { lunar: '음력 양력 변환기', noSon: '손 없는 날 달력' },
} as const;
