#!/usr/bin/env node
// 공휴일 표 생성. 특일 API(SpcdeInfoService/getRestDeInfo)를 개발 PC에서만 부른다.
//   --probe        응답을 출력만 한다(파일 쓰기 없음)
//   (옵션 없음)    생성. 규칙 계산과 차이가 있으면 출력하고 종료 코드 1
//   --accept-diff  차이를 확인한 뒤 그대로 저장
// 실행: node --env-file=apps/web/.env scripts/fortune-calendar/holidays.mjs --probe

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { kstTodayText, pad2 } from './calendar-core.mjs';
import { writeAtomically } from './generate.mjs';
import {
  assertYearStructure,
  computeSubstituteDates,
  diffSubstitutes,
  formatHolidayTable,
  HOLIDAY_YEARS,
  parseHolidayItems,
  toHolidayRows,
} from './holiday-core.mjs';
import { createKasiClient, printMissingKeyGuide, readApiKey } from './kasi.mjs';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const HOLIDAY_TABLE_PATH = path.resolve(
  scriptDir,
  '../../apps/web/src/features/calendar/constants/calendar-holiday-table.constant.ts'
);

async function collectYear(client, year) {
  const parsed = [];
  for (let month = 1; month <= 12; month += 1) {
    const response = await client.request('SpcdeInfoService', 'getRestDeInfo', {
      solYear: year,
      solMonth: pad2(month),
      numOfRows: 50,
    });
    parsed.push(...parseHolidayItems(year, month, response));
  }
  return parsed;
}

function printProbe(year, parsed) {
  console.log(`\n== ${year}년 (전체 ${parsed.length}행) ==`);
  console.log('locdate  seq dateKind isHoliday dateName');
  for (const row of parsed) {
    console.log(
      `${row.locdate} ${row.seq} ${row.dateKind} ${row.isHoliday} ${row.name}`
    );
  }
  const rows = toHolidayRows(parsed);
  try {
    assertYearStructure(year, rows);
    console.log('구조 검사: 통과');
  } catch (error) {
    console.log(`구조 검사: 실패 - ${error.message}`);
  }
  const { dates, unclassified } = computeSubstituteDates(year, rows);
  const { onlyApi, onlyRule } = diffSubstitutes(rows, dates);
  console.log(`규칙 계산 대체일: ${dates.join(' ') || '없음'}`);
  console.log(`API에만 있는 대체일: ${onlyApi.join(' ') || '없음'}`);
  console.log(`규칙 계산에만 있는 대체일: ${onlyRule.join(' ') || '없음'}`);
  console.log(`분류표에 없는 이름: ${unclassified.join(', ') || '없음'}`);
}

async function main() {
  const probe = process.argv.includes('--probe');
  const acceptDiff = process.argv.includes('--accept-diff');
  const key = readApiKey();
  if (!key) {
    printMissingKeyGuide();
    process.exit(1);
  }
  const client = createKasiClient({ key });

  const table = {};
  let diffCount = 0;
  for (const year of HOLIDAY_YEARS) {
    const parsed = await collectYear(client, year);
    if (probe) {
      printProbe(year, parsed);
      continue;
    }
    const rows = toHolidayRows(parsed);
    if (rows.length === 0) {
      console.warn(`${year}년: 행이 없어 표에서 뺍니다(화면은 "준비 중").`);
      continue;
    }
    assertYearStructure(year, rows);
    const { dates, unclassified } = computeSubstituteDates(year, rows);
    const { onlyApi, onlyRule } = diffSubstitutes(rows, dates);
    for (const date of onlyApi) {
      console.log(`차이 ${year}: API에만 대체일 ${date}`);
    }
    for (const date of onlyRule) {
      console.log(`차이 ${year}: 규칙 계산에만 대체일 ${date}`);
    }
    if (unclassified.length > 0) {
      console.warn(`${year}년 분류표에 없는 이름: ${unclassified.join(', ')}`);
    }
    diffCount += onlyApi.length + onlyRule.length;
    table[year] = rows;
  }

  if (probe) {
    console.log(`\n호출 ${client.callCount}회. 파일은 쓰지 않았습니다.`);
    return;
  }
  if (Object.keys(table).length === 0) {
    throw new Error('모든 연도에 행이 없어 표를 쓰지 않습니다.');
  }
  if (diffCount > 0 && !acceptDiff) {
    console.error(
      `규칙 계산과 차이 ${diffCount}건. 표를 쓰지 않았습니다. 확인 뒤 --accept-diff로 다시 실행하세요.`
    );
    process.exit(1);
  }
  await writeAtomically(
    HOLIDAY_TABLE_PATH,
    formatHolidayTable(table, {
      generatedAt: kstTodayText(),
      diffNote: diffCount === 0 ? '일치' : `차이 ${diffCount}건 수락`,
    })
  );
  console.log(
    `완료: 호출 ${client.callCount}회 -> ${path.relative(process.cwd(), HOLIDAY_TABLE_PATH)}`
  );
}

main().catch((error) => {
  console.error(
    `중단: ${error instanceof Error ? error.message : '알 수 없는 오류'}`
  );
  console.error('표 파일을 쓰지 않았습니다.');
  process.exit(1);
});
