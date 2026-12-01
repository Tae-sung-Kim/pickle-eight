import type {
  DateToolsAgeErrorType,
  DateToolsLunarToSolarErrorType,
  DateToolsSolarToLunarErrorType,
} from '@/features/date-tools/types/date-tools.type';

/** 만 나이 계산기·음력 양력 변환기 문구 전부. 화면 코드는 이 상수만 쓴다 */
const DISCLAIMER =
  '이 계산은 참고용이며 법적 효력이 없습니다. 행정·법률 절차의 나이와 날짜는 해당 기관 기준을 따르세요.';

const RANGE_TEXT =
  '지원 범위는 양력 1919년 2월 1일부터 2050년 1월 22일까지(음력 1919년 1월 1일부터 2049년 12월 29일까지)입니다.';

export const DATE_TOOLS_AGE = {
  seo: {
    title: '만 나이 계산기 - 생년월일로 오늘 기준 만 나이 계산',
    description:
      '생년월일과 기준일을 넣으면 만 나이와 연 나이를 바로 계산합니다. 생일이 지났는지에 따라 달라지는 만 나이를 확인하세요.',
    keywords: ['만 나이 계산기', '만 나이 계산', '나이 계산기'],
    ogAlt: '만 나이 계산기',
    breadcrumbName: '만 나이 계산기',
  },
  view: {
    title: '만 나이 계산기',
    description: '생년월일과 기준일을 넣으면 만 나이를 바로 계산합니다.',
    birthLabel: '생년월일',
    baseLabel: '기준일',
    submit: '계산하기',
    idle: '생년월일과 기준일을 넣고 계산하기를 눌러 주세요.',
    manAgeLabel: '만 나이',
    manAgeUnit: '세',
    yearAgeText: (age: number): string => `연 나이는 ${age}세입니다.`,
    resultSummary: (base: string, age: number): string =>
      `${base} 기준 만 ${age}세입니다.`,
  },
  errors: {
    empty: '생년월일과 기준일을 모두 넣어 주세요.',
    'invalid-date': '없는 날짜입니다. 날짜를 다시 확인해 주세요.',
    'future-birth': '생년월일이 오늘보다 뒤입니다. 날짜를 다시 확인해 주세요.',
    'base-before-birth': '기준일이 생년월일보다 빠릅니다.',
  } satisfies Record<DateToolsAgeErrorType, string>,
  disclaimer: DISCLAIMER,
  guide: {
    heading: '만 나이는 이렇게 계산합니다',
    body: '만 나이는 기준일의 연도에서 태어난 연도를 뺀 값입니다. 기준일이 올해 생일보다 앞이면 1을 더 뺍니다. 연 나이는 기준 연도에서 출생 연도만 뺀 값으로, 생일과 관계없이 연도로만 정해집니다. 2월 29일에 태어났다면 윤년이 아닌 해에는 3월 1일에 한 살이 늘어나는 것으로 계산합니다. 2023년 6월 28일부터 민법과 행정기본법 등에서 나이를 만 나이로 세도록 통일되었으나, 청소년 보호법 등 일부 법령은 지금도 연 나이를 씁니다.',
  },
  faq: {
    items: [
      {
        question: '만 나이는 어떻게 계산하나요?',
        answer:
          '기준일의 연도에서 태어난 연도를 빼고, 기준일이 그해 생일 전이면 1을 뺍니다. 생일 당일부터 한 살이 늘어납니다.',
      },
      {
        question: '만 나이와 연 나이는 무엇이 다른가요?',
        answer:
          '만 나이는 생일이 지나야 늘어나고, 연 나이는 기준 연도에서 출생 연도를 뺀 값이라 해가 바뀌면 늘어납니다. 같은 사람도 생일 전에는 두 값이 1 차이 납니다.',
      },
      {
        question: '2월 29일에 태어나면 평년에는 언제 나이를 먹나요?',
        answer:
          '이 계산기는 윤년이 아닌 해에는 3월 1일에 한 살이 늘어나는 것으로 계산합니다. 기관에 따라 기준이 다를 수 있으니 서류 용도라면 해당 기관에 확인해 주세요.',
      },
      {
        question: '기준일을 오늘이 아닌 날로 바꿀 수 있나요?',
        answer:
          '기준일 칸에 날짜를 바꿔 넣으면 그날의 만 나이를 계산합니다. 생년월일 이전 날짜는 계산하지 않습니다.',
      },
    ],
  },
} as const;

export const DATE_TOOLS_LUNAR = {
  seo: {
    title: '음력 양력 변환기 - 음력 생일을 양력 날짜로 변환',
    description:
      '음력 날짜를 양력으로, 양력 날짜를 음력으로 바꿉니다. 윤달도 고를 수 있으며 한국천문연구원 음양력 정보를 바탕으로 계산합니다.',
    keywords: [
      '음력 양력 변환',
      '음력 변환기',
      '음력 생일 양력',
      '양력 음력 변환',
    ],
    ogAlt: '음력 양력 변환기',
    breadcrumbName: '음력 양력 변환기',
  },
  view: {
    title: '음력 양력 변환기',
    description: '음력 날짜는 양력으로, 양력 날짜는 음력으로 바꿔 줍니다.',
    directionLabel: '변환 방향',
    solarToLunar: '양력 → 음력',
    lunarToSolar: '음력 → 양력',
    solarLabel: '양력 날짜',
    lunarLegend: '음력 날짜',
    yearLabel: '연도',
    monthLabel: '월',
    dayLabel: '일',
    leapLabel: '윤달',
    submit: '변환하기',
    idle: '날짜를 넣고 변환하기를 눌러 주세요.',
    solarResult: (y: number, m: number, d: number, weekday: string): string =>
      `양력 ${y}년 ${m}월 ${d}일 (${weekday})`,
    lunarResult: (
      y: number,
      m: number,
      d: number,
      isLeapMonth: boolean
    ): string => `음력 ${y}년 ${isLeapMonth ? '윤' : ''}${m}월 ${d}일`,
  },
  errors: {
    empty: '날짜를 모두 넣어 주세요.',
    'invalid-date': '없는 날짜입니다. 날짜를 다시 확인해 주세요.',
    'out-of-table': RANGE_TEXT,
    'lunar-no-leap': '그해에는 입력한 달의 윤달이 없습니다.',
    'lunar-invalid-day': '그 음력 달에는 입력한 날짜가 없습니다.',
  } satisfies Record<
    DateToolsSolarToLunarErrorType | DateToolsLunarToSolarErrorType,
    string
  >,
  range: RANGE_TEXT,
  disclaimer: DISCLAIMER,
  source:
    '음양력 정보는 한국천문연구원 음양력 정보(공공데이터포털)를 바탕으로 합니다.',
  guide: {
    heading: '음력과 양력 변환은 이렇게 합니다',
    body: '음력은 달의 모양 변화를 기준으로 한 달력이라 해마다 양력과 날짜가 다릅니다. 이 변환기는 한국천문연구원 자료를 바탕으로 만든 음력 표에서 해마다 설날의 양력 날짜와 달별 길이(29일 또는 30일), 윤달의 위치를 읽어 날짜를 옮깁니다. 윤달은 같은 번호의 평달 바로 뒤에 오며, 윤달이 없는 해에 윤달을 고르면 변환하지 않고 안내합니다.',
  },
  faq: {
    items: [
      {
        question: '음력 생일을 양력으로 바꾸려면 어떻게 하나요?',
        answer:
          '변환 방향을 음력 → 양력으로 고르고 연도, 월, 일을 넣은 뒤 변환하기를 누르세요. 음력 생일은 해마다 양력 날짜가 달라지므로 보고 싶은 해를 넣어야 합니다.',
      },
      {
        question: '윤달은 어떻게 고르나요?',
        answer:
          '음력 날짜 입력에서 윤달 칸을 체크하세요. 윤달은 몇 해에 한 번만 있고, 있는 해에도 한 달뿐입니다. 윤달이 없는 해에 체크하면 안내 문구가 나옵니다.',
      },
      {
        question: '지원하는 날짜 범위는 어디까지인가요?',
        answer: RANGE_TEXT,
      },
      {
        question: '다른 달력 앱과 날짜가 다를 수 있나요?',
        answer:
          '한국천문연구원 음양력 정보를 바탕으로 하지만 참고용 결과입니다. 중요한 일정은 다른 자료와 함께 확인해 주세요.',
      },
    ],
  },
} as const;
