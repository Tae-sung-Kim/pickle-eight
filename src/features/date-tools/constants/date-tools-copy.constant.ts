import type {
  DateToolsAgeErrorType,
  DateToolsDiffErrorType,
  DateToolsLunarToSolarErrorType,
  DateToolsShiftErrorType,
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

/** 날짜 계산기 문구 전부. 화면 코드는 이 상수만 쓴다 */
export const DATE_TOOLS_DATE = {
  seo: {
    title: '날짜 계산기 - 두 날짜 사이 일수와 며칠 후 날짜',
    description:
      '두 날짜 사이가 며칠인지, 기준일에서 며칠 후·며칠 전이 무슨 날짜와 요일인지 계산합니다. 시작일 포함 일수도 함께 보여 드립니다.',
    keywords: ['날짜 계산기', '날짜 차이 계산', '며칠 후 날짜', '날짜 빼기'],
    ogAlt: '날짜 계산기',
    breadcrumbName: '날짜 계산기',
  },
  view: {
    title: '날짜 계산기',
    description: '두 날짜 사이 일수와 기준일에서 며칠 후·전 날짜를 계산합니다.',
    diffHeading: '날짜 차이',
    startLabel: '시작일',
    endLabel: '끝 날',
    diffSubmit: '차이 계산하기',
    diffIdle: '두 날짜를 넣고 차이 계산하기를 눌러 주세요.',
    excludeText: (days: number): string => `시작일 제외 ${days}일`,
    includeText: (days: number): string => `시작일 포함 ${days + 1}일`,
    reverseText: (days: number): string =>
      `끝 날이 시작일보다 ${days}일 앞입니다.`,
    shiftHeading: 'N일 후·전 날짜',
    baseLabel: '기준일',
    daysLabel: '일수',
    daysUnit: '일',
    directionLabel: '방향',
    after: '후',
    before: '전',
    shiftSubmit: '날짜 계산하기',
    shiftIdle: '기준일과 일수를 넣고 날짜 계산하기를 눌러 주세요.',
    shiftText: (
      base: string,
      days: number,
      direction: string,
      date: string
    ): string => `${base} 기준 ${days}일 ${direction} 날짜는 ${date}입니다.`,
    dateText: (
      year: number,
      month: number,
      day: number,
      weekday: string
    ): string => `${year}년 ${month}월 ${day}일 (${weekday})`,
    weekdays: ['일', '월', '화', '수', '목', '금', '토'],
    nextLinkIntro: '날짜를 정하는 중이라면 손 없는 날 달력도 확인해 보세요.',
    nextLinkLabel: '손 없는 날 달력 보기',
    nextLinkHref: '/no-son-days',
  },
  errors: {
    diff: {
      empty: '시작일과 끝 날을 모두 넣어 주세요.',
      'invalid-date': '없는 날짜입니다. 날짜를 다시 확인해 주세요.',
      'out-of-range':
        '1900년 1월 1일부터 2100년 12월 31일까지의 날짜만 계산할 수 있습니다.',
    } satisfies Record<DateToolsDiffErrorType, string>,
    shift: {
      empty: '기준일과 일수를 모두 넣어 주세요.',
      'invalid-date': '없는 날짜입니다. 날짜를 다시 확인해 주세요.',
      'out-of-range':
        '1900년 1월 1일부터 2100년 12월 31일까지의 날짜만 계산할 수 있습니다.',
      'invalid-days': '일수는 0부터 36500까지의 정수로 넣어 주세요.',
      'result-out-of-range':
        '계산한 날짜가 1900년 1월 1일부터 2100년 12월 31일 사이를 벗어납니다.',
    } satisfies Record<DateToolsShiftErrorType, string>,
  },
  disclaimer:
    '이 계산은 참고용이며 법적 기한 계산에는 해당 기관의 기준을 따르세요.',
  guide: {
    heading: '날짜는 이렇게 계산합니다',
    body: '두 날짜 사이 일수는 끝 날에서 시작일을 뺀 값이며, 시작일은 세지 않습니다. 시작일까지 센다면 그 값에 1을 더합니다. 날짜는 그레고리력의 윤년 규칙(4년마다, 100년 단위는 제외, 400년 단위는 다시 포함)으로 계산해서 1900년과 2100년의 2월 29일은 없는 날로 처리합니다. N일 후·전 날짜는 기준일에 일수를 더하거나 빼서 구하고 요일도 함께 보여 드립니다. 계산 범위는 1900년 1월 1일부터 2100년 12월 31일까지이며, 일수는 0부터 36500까지 넣을 수 있습니다.',
  },
  faq: {
    items: [
      {
        question: '두 날짜 사이는 며칠인가요?',
        answer:
          '시작일과 끝 날을 넣으면 시작일을 빼고 센 일수와 시작일을 포함해 센 일수를 함께 보여 드립니다.',
      },
      {
        question: '100일 뒤는 무슨 날인가요?',
        answer:
          '기준일과 일수를 넣고 후를 고르면 그날의 날짜와 요일을 알려 드립니다. 100일을 넣고 계산해 보세요.',
      },
      {
        question: '끝 날이 시작일보다 앞서면 어떻게 되나요?',
        answer: '"끝 날이 시작일보다 N일 앞입니다"처럼 알려 드립니다.',
      },
      {
        question: '1900년 이전이나 2100년 이후 날짜도 되나요?',
        answer:
          '1900년 1월 1일부터 2100년 12월 31일까지만 계산합니다. 범위 밖 날짜를 넣으면 안내 문구가 나옵니다.',
      },
    ],
  },
} as const;
