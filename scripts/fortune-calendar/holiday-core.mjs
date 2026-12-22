// 공휴일 표 생성용 순수 함수. 네트워크·파일 접근 없음.

import { fromJdn, isValidSolarDate, pad2, toJdn } from './calendar-core.mjs';

/** CALENDAR_YEARS와 같게 둔다(단위 테스트가 확인) */
export const HOLIDAY_YEARS = [2027, 2028];

const FIXED_HOLIDAYS = [
  [1, 1],
  [3, 1],
  [5, 5],
  [6, 6],
  [8, 15],
  [10, 3],
  [10, 9],
  [12, 25],
];

// 이름 분류표. --probe 응답으로 확정한다(공백은 지우고 비교).
const MULTI_DAY_NAMES = ['설날', '추석'];
const SINGLE_DAY_NAMES = [
  '삼일절',
  '3·1절',
  '어린이날',
  '부처님오신날',
  '석가탄신일',
  '광복절',
  '개천절',
  '한글날',
  '기독탄신일',
  '크리스마스',
  '성탄절',
  '제헌절',
  '노동절',
  '근로자의날',
];
const NO_SUBSTITUTE_NAMES = ['1월1일', '신정', '현충일'];

const squash = (name) => name.replace(/\s/g, '');
const isNoSubstitute = (name) =>
  NO_SUBSTITUTE_NAMES.includes(name) || /선거|임시공휴일/.test(name);
// 0=일요일. JDN 0이 월요일이다
const weekday = (jdn) => (jdn + 1) % 7;

function toLocdate(jdn) {
  const { year, month, day } = fromJdn(jdn);
  return `${year}${pad2(month)}${pad2(day)}`;
}

/** getRestDeInfo 한 달 응답을 검사해 모든 행(N 포함)을 돌려준다. 틀리면 던진다 */
export function parseHolidayItems(year, month, { totalCount, items }) {
  const label = `공휴일 ${year}-${pad2(month)}`;
  if (items.length !== totalCount) {
    throw new Error(
      `${label}: totalCount ${totalCount}건인데 ${items.length}건만 받았습니다.`
    );
  }
  return items.map((item) => {
    const locdate = String(item.locdate ?? '').trim();
    const day = Number(locdate.slice(6, 8));
    if (
      !/^\d{8}$/.test(locdate) ||
      Number(locdate.slice(0, 4)) !== year ||
      Number(locdate.slice(4, 6)) !== month ||
      !isValidSolarDate(year, month, day)
    ) {
      throw new Error(`${label}: locdate(${locdate}) 오류.`);
    }
    const name = String(item.dateName ?? '').trim();
    if (name.length === 0 || name.length > 30) {
      throw new Error(`${label} ${locdate}: dateName 길이 오류.`);
    }
    const isHoliday = String(item.isHoliday ?? '').trim();
    if (isHoliday !== 'Y' && isHoliday !== 'N') {
      throw new Error(`${label} ${locdate}: isHoliday(${isHoliday}) 오류.`);
    }
    return {
      locdate,
      month,
      day,
      seq: Number(item.seq) || 0,
      dateKind: String(item.dateKind ?? '').trim(),
      isHoliday,
      name,
    };
  });
}

/** isHoliday가 Y인 행만 날짜·seq 순으로 표 행으로 바꾼다 */
export function toHolidayRows(parsed) {
  return parsed
    .filter((row) => row.isHoliday === 'Y')
    .sort((a, b) => a.locdate.localeCompare(b.locdate) || a.seq - b.seq)
    .map(({ locdate, month, day, name }) => ({
      locdate,
      month,
      day,
      name,
      isSubstitute: name.includes('대체'),
    }));
}

/** 한 해 표 행의 구조 검사. 행이 없는 해는 통과(호출하는 쪽이 "자료 없음"으로 뺀다) */
export function assertYearStructure(year, rows) {
  if (rows.length === 0) return;
  for (const [month, day] of FIXED_HOLIDAYS) {
    if (!rows.some((row) => row.month === month && row.day === day)) {
      throw new Error(`공휴일 ${year}: ${month}/${day} 행이 없습니다.`);
    }
  }
  for (const name of MULTI_DAY_NAMES) {
    const count = rows.filter((row) => row.name === name).length;
    if (count !== 3) {
      throw new Error(
        `공휴일 ${year}: ${name} 행이 ${count}개입니다(3개 필요).`
      );
    }
  }
}

/**
 * 대체가 아닌 행으로 대체공휴일을 계산한다.
 * 설·추석: 일요일이 있거나 다른 공휴일과 겹치면 연휴 뒤 첫 평일 비공휴일.
 * 그 밖의 분류표 이름: 토·일이거나 겹치면 다음 첫 평일 비공휴일. 같은 날 겹친 둘은 하루로 센다.
 * 반환: { dates: 'YYYYMMDD'[] (오름차순), unclassified: 분류표에 없는 이름 }
 */
export function computeSubstituteDates(year, rows) {
  const base = rows.filter((row) => !row.isSubstitute);
  const jdnOf = (row) => toJdn(year, row.month, row.day);
  const perDate = new Map();
  for (const row of base) {
    perDate.set(jdnOf(row), (perDate.get(jdnOf(row)) ?? 0) + 1);
  }

  const unclassified = new Set();
  const events = [];
  const singles = new Set();
  for (const row of base) {
    const name = squash(row.name);
    if (SINGLE_DAY_NAMES.includes(name)) singles.add(jdnOf(row));
    else if (!MULTI_DAY_NAMES.includes(name) && !isNoSubstitute(name)) {
      unclassified.add(row.name);
    }
  }
  for (const name of MULTI_DAY_NAMES) {
    const jdns = base
      .filter((row) => squash(row.name) === name)
      .map(jdnOf)
      .sort((a, b) => a - b);
    if (jdns.length > 0) events.push({ jdns, restDays: [0] });
  }
  for (const jdn of singles) events.push({ jdns: [jdn], restDays: [0, 6] });
  events.sort((a, b) => a.jdns[0] - b.jdns[0]);

  const blocked = new Set(perDate.keys());
  // 겹친 날 하루는 대체 하루만 낸다(2028-10-03 추석·개천절 → 10/5 하루, 특일 API 기준)
  const claimedOverlaps = new Set();
  const result = [];
  for (const { jdns, restDays } of events) {
    const byRestDay = jdns.some((jdn) => restDays.includes(weekday(jdn)));
    const overlaps = jdns.filter(
      (jdn) => perDate.get(jdn) > 1 && !claimedOverlaps.has(jdn)
    );
    if (!byRestDay && overlaps.length === 0) continue;
    for (const jdn of overlaps) claimedOverlaps.add(jdn);
    let jdn = jdns[jdns.length - 1] + 1;
    while (blocked.has(jdn) || [0, 6].includes(weekday(jdn))) jdn += 1;
    blocked.add(jdn);
    result.push(jdn);
  }
  return {
    dates: result.sort((a, b) => a - b).map(toLocdate),
    unclassified: [...unclassified],
  };
}

/** API 대체 행과 규칙 계산의 날짜 집합 차이 */
export function diffSubstitutes(rows, computedDates) {
  const api = rows.filter((row) => row.isSubstitute).map((row) => row.locdate);
  return {
    onlyApi: api.filter((date) => !computedDates.includes(date)),
    onlyRule: computedDates.filter((date) => !api.includes(date)),
  };
}

/** 표 파일 텍스트. 이름은 JSON 이스케이프로 넣는다 */
export function formatHolidayTable(table, { generatedAt, diffNote }) {
  const years = Object.keys(table)
    .map(Number)
    .sort((a, b) => a - b);
  const body = years
    .map((year) => {
      const lines = table[year].map(
        ({ month, day, name, isSubstitute }) =>
          `    { month: ${month}, day: ${day}, name: ${JSON.stringify(name)}, isSubstitute: ${isSubstitute} },`
      );
      return `  ${year}: [\n${lines.join('\n')}\n  ],`;
    })
    .join('\n');
  return `// biome-ignore-all format: 자동 생성 파일
// 자동 생성 파일(공휴일 표). 직접 수정하지 않는다.
// 생성: scripts/fortune-calendar/holidays.mjs로 다시 만든다.
// 생성일: ${generatedAt} (KST)
// 출처: 한국천문연구원(KASI) 특일 정보 SpcdeInfoService/getRestDeInfo (공공데이터포털 15012690)
// 범위: ${years.join(', ')}년
// 규칙 대조: ${diffNote}

import type { CalendarHolidayType } from '@/features/calendar/types/calendar-holiday.type';

export const CALENDAR_HOLIDAY_TABLE: Readonly<
  Record<number, readonly CalendarHolidayType[]>
> = {
${body}
};
`;
}
