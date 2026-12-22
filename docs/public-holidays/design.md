# 공휴일·대체공휴일 설계서
<!-- 길이 상한 150줄. 부산물 문서 금지. -->

입력: `docs/public-holidays/plan.md`(결정 절 우선), `docs/research/public-holidays.md` 1장·6장. 규칙: `docs/conventions/` tech-stack, code-style, data-storage, seo.

## 폴더 구조

```
scripts/fortune-calendar/holiday-core.mjs        # 새 파일. 순수 함수(응답 정리, 구조 검사, 규칙 계산, 차이 계산, 표 출력). 네트워크·파일 접근 없음
scripts/fortune-calendar/holidays.mjs            # 새 파일. 실행 입구(--probe, 생성, --accept-diff)
scripts/fortune-calendar/generate.mjs            # writeAtomically 앞에 export만 붙인다
apps/web/src/features/calendar/types/calendar-holiday.type.ts                 # 새 파일
apps/web/src/features/calendar/constants/calendar-holiday-table.constant.ts   # 새 파일(자동 생성)
apps/web/src/features/calendar/constants/calendar-view.constant.ts            # 문구·고지 추가
apps/web/src/features/calendar/utils/calendar-view.util.ts                    # 요일 표기, SEO 문구
apps/web/src/features/calendar/components/holiday-table.component.tsx         # 새 파일
apps/web/src/features/calendar/components/root.component.tsx                  # 섹션 삽입
apps/web/unit/calendar/calendar-holiday.test.ts                               # 새 파일
apps/web/e2e/public-holidays.spec.ts                                          # 새 파일
```

재사용: `kasi.mjs`(createKasiClient, readApiKey, 키 가림, 재시도, 호출 상한), `calendar-core.mjs`(toJdn, fromJdn, isValidSolarDate, pad2, kstTodayText)는 고치지 않는다. `app/calendar/[year]/page.tsx`도 바꾸지 않는다.

## 표 파일 형식 (확정)

- 타입 `CalendarHolidayType`(읽기 전용): `month`(number, 1~12), `day`(number), `name`(string, API `dateName` 그대로), `isSubstitute`(boolean, `dateName`에 "대체"가 들어 있으면 true).
- 상수 `CALENDAR_HOLIDAY_TABLE`: 연도(number) → `CalendarHolidayType` 읽기 전용 배열. 날짜 오름차순, 같은 날짜는 API `seq` 순. 같은 날에 공휴일 둘이면 행 둘(예: 어린이날·부처님오신날).
- 들어가는 행: `isHoliday`가 "Y"인 행만. 응답에 없는 날짜는 넣지 않는다. 요일은 저장하지 않고 화면에서 계산한다.
- 연도 키에 없으면 "자료 없음"이다. 빈 배열은 쓰지 않는다.
- 파일 머리 주석(24절기 표와 같은 방식): biome 포맷 무시, 자동 생성·수정 금지, 생성 명령 `scripts/fortune-calendar/holidays.mjs`, 생성일(KST), 출처 "한국천문연구원(KASI) 특일 정보 SpcdeInfoService/getRestDeInfo (공공데이터포털 15012690)", 범위(연도 목록), 규칙 대조 결과(일치, 또는 "차이 N건 수락").
- 문자열은 JSON 문자열 이스케이프로 출력한다(생성 TS 파일에 코드가 끼어들지 않게).

## 생성 스크립트 구조

대상 연도는 스크립트 상수 2027, 2028(`CALENDAR_YEARS`와 같게, 단위 테스트가 확인). 요청: `SpcdeInfoService/getRestDeInfo`, `solYear`, `solMonth`(01~12), `numOfRows` 50. 연도당 12회, 두 해 24회.

1. 확인 단계 `--probe`: 2027·2028 응답을 받아 행마다 `locdate`, `seq`, `dateKind`, `isHoliday`, `dateName`과 규칙 대조 결과를 출력만 한다. 파일을 쓰지 않는다. 오퍼레이션 이름, XML 형식, 대체 행 이름, 제헌절·노동절 포함 여부를 여기서 확정하고 이름 분류표(아래 규칙 계산)를 고친다. 결과는 `calendar-verification.md`에 적는다.
2. 수집: 연도·월 단위로 모두 받는다. 한 번이라도 실패(재시도 뒤)하면 전체 중단.
3. 구조 검사(틀리면 던지고 파일을 쓰지 않는다. 기존 표 유지):
   - `totalCount`와 받은 행 수가 다르면 중단(일부만 받은 달)
   - `locdate`가 8자리가 아니거나, 요청한 연·월과 다르거나, 없는 날짜면 중단
   - `dateName`이 비었거나 30자를 넘거나, `isHoliday`가 Y/N이 아니면 중단
   - 행이 있는 해인데 고정 공휴일 8개(1/1, 3/1, 5/5, 6/6, 8/15, 10/3, 10/9, 12/25) 중 하나라도 없거나, 설날·추석 이름 행이 각 3개가 아니면 중단(형식 변경으로 본다)
   - 12개월 모두 행이 0인 해는 표에서 빼고 보고한다(화면은 "준비 중"). 이전 표에서 빠지는 해는 커밋 전 git diff로 사용자가 확인한다.
4. 규칙 계산 대조(F-3): API의 대체가 아닌 행으로 대체공휴일을 계산해 API 대체 행과 날짜 집합을 비교한다. 화면에는 쓰지 않는다.
   - 설·추석 3일 중 일요일이 있거나 다른 공휴일과 겹치면, 연휴 뒤 첫 비공휴일 하루
   - 3·1절, 어린이날, 부처님오신날, 광복절, 개천절, 한글날, 기독탄신일, 제헌절·노동절(probe에서 응답 포함 확인 뒤 확정)이 토·일이거나 다른 공휴일과 겹치면, 다음 첫 비공휴일 하루
   - 신정, 현충일, 선거일, 임시공휴일, 분류표에 없는 이름은 대체 없음. 분류표에 없는 이름은 보고한다
   - 대체일을 고를 때 이미 정한 대체일도 공휴일로 본다
5. 차이가 있으면 날짜·이름을 출력하고 파일을 쓰지 않은 채 종료 코드 1. 사용자가 확인한 뒤 `--accept-diff`로 다시 실행해야 저장한다. 표 값은 항상 API 행이다.
6. 알려진 값 경고(저장은 막지 않음, `checkKnownValues` 방식): 2027 설날 2/7, 부처님오신날 5/13, 추석 9/15, 대체공휴일 2/9·5/3·7/19·8/16·10/4·10/11·12/27.
7. 쓰기: `writeAtomically`(generate.mjs에서 export)로 표 파일 하나만 쓴다.

실행은 사용자가 개발 PC에서 `node --env-file=apps/web/.env scripts/fortune-calendar/holidays.mjs --probe` 후 옵션 없이 실행한다(agent는 `.env`를 읽지 않는다).

## 데이터 저장 위치

| 데이터 | 위치 | 이유 |
|---|---|---|
| 연도별 공휴일 표 | 코드 상수(`features/calendar/constants`) | 모두에게 같고 1년에 몇 번만 바뀜. 웹만 씀(core 아님) |
| 고지 4문구, 화면 문구 | 코드 상수(`calendar-view.constant.ts`) | 기존 `CALENDAR_NOTICE`와 같은 자리 |
| 서비스 키 | 개발 PC 환경변수(`DATA_GO_KR_API_KEY`), 스크립트만 | 런타임 호출 없음. 브라우저 저장소·Supabase 없음 |

## API 계약

없음. 런타임 API 라우트·서버 액션을 만들지 않는다. 특일 API는 생성 스크립트만 부른다.

## DB 스키마

없음.

## 프론트 구조

- 페이지: `/calendar/[year]` 서버 컴포넌트 그대로(`dynamicParams = false`, 2027·2028 정적 생성). 클라이언트 컴포넌트 없음.
- 컴포넌트 트리: `CalendarYearPage` → `CalendarYearComponent`(root, 표 상수에서 해당 연도 행을 꺼내 넘김) → 섹션 순서: 설날과 입춘 → **공휴일(새)** → 윤달 → 24절기 → 다른 연도 → FAQ.
- `CalendarHolidayTableComponent`(props: 연도, 행 배열 또는 없음): h2 "N년 공휴일", 24절기 표와 같은 table 스타일(sr-only caption, th scope). 열: 날짜(`formatMonthDay` 재사용), 요일(`getWeekdayIndex` + 기존 요일 배열), 이름, 구분("대체공휴일" 또는 "공휴일"). 표 아래 고지 4문구 목록(출처 포함). 행이 없으면 표 대신 "공휴일 자료 준비 중"과 출처 문구.
- 상태 위치: 없음(정적 값).
- 고지 상수 `CALENDAR_HOLIDAY_NOTICES`(문자열 4개, 초안):
  1. 공휴일은 「관공서의 공휴일에 관한 규정」과 해당 연도 관보 공고를 기준으로 합니다.
  2. 임시공휴일과 선거일은 정부의 별도 공고에 따르며, 공고 뒤에 반영합니다.
  3. 해석이 다르면 국가법령정보센터의 법령 원문을 따릅니다.
  4. 출처: 한국천문연구원 특일 정보(공공데이터포털)
- 조문 번호, 근로기준법·급여 설명, 운세 문구는 넣지 않는다.

## SEO

| URL | title | description | JSON-LD | sitemap 등록 |
|---|---|---|---|---|
| `/calendar/[year]` | 그대로("N 설날 언제? 입춘·윤달 날짜") | 아래 대안 | BreadcrumbList·FAQPage 그대로 | 변경 없음 |

- 표는 서버 렌더링 HTML에 들어간다. h1 하나 유지. `buildMetadata` 유지. og 그룹 그대로.
- description·keywords: 사용자가 B를 골랐다(2026-12-22).

| 안 | 내용 | 장점 | 단점 |
|---|---|---|---|
| A 유지 | 메타데이터를 바꾸지 않고 본문만 추가 | 이미 색인된 문구 유지, 변경 0 | "N 공휴일" 검색 결과 스니펫에 공휴일이 안 보일 수 있음 |
| B 추가(추천) | 표가 있는 해만 description 끝을 "공휴일·대체공휴일 날짜와 24절기도 확인하세요."로 바꾸고 keywords에 "N 공휴일", "N 대체공휴일" 추가. 표 없는 해는 지금 문구 | 목표 검색어와 스니펫이 맞음, title은 그대로 | description이 바뀌어 재색인 동안 스니펫 변동 |

- FAQ에 공휴일 질문 추가, title 변경은 기획에 없어 넣지 않는다.

## 보안

- 키: 스크립트에서 `readApiKey`로만 읽고, 오류 메시지는 kasi.mjs가 키를 가린다. `NEXT_PUBLIC_` 아님. 런타임 코드에 `SpcdeInfoService`·`getRestDeInfo`가 없어야 한다(AC-7, 날씨 기능의 같은 키 사용은 별개).
- 입력 검증: 사용자 입력 없음. 연도는 기존 `generateStaticParams`로 제한. 외부 응답은 3번 구조 검사로 막고, 이름은 JSON 이스케이프로 출력, 화면은 React 텍스트로만 렌더링(XSS 없음).
- rate limit: 런타임 호출이 없어 해당 없음. 스크립트 호출은 kasi.mjs 지연·호출 상한을 그대로 쓴다. 개인정보: 없음.

## 상업적 이용·라이선스

| 자료 | 출처 | 라이선스 | 상업적 이용 |
|---|---|---|---|
| 공휴일 날짜·이름 | KASI 특일 정보(공공데이터포털 15012690) | 이용허락범위 "제한 없음". 공공누리 유형 표시 없음(법률 확인 필요, 결정 3·4로 24절기와 같은 위험 수용) | 광고 페이지 사용. 출처 표기 필수 |
| 규정 이름 | 관공서의 공휴일에 관한 규정 | 이름만 표기, 원문 복사 없음 | 해당 없음 |
| 새 라이브러리·폰트·이미지 | 없음 | 해당 없음 | 해당 없음 |

## 문서 갱신

- `README.md`: 환경변수 표 `DATA_GO_KR_API_KEY` 설명에 공휴일 표 생성 추가, 달력 표 절(96~100줄)에 표 위치와 probe·생성 명령.
- `THIRD_PARTY_NOTICES.md`: 50줄 KASI 항목에 공휴일 표 파일, 오퍼레이션, 조회일, 공공누리 미표시(미확인), 화면 출처 표기 추가.
- `COMPLIANCE.md`: 11장 Disclaimers에 연도 달력 공휴일 고지(4문구, 노동법 해석 없음, 런타임 호출 없음), 10장 Runbook에 "임시공휴일·선거일 공고 뒤 스크립트 재실행 → 차이 확인 → 커밋 → 재배포", 9장 키 설명에 생성 스크립트 사용 추가.
- `docs/fortune/calendar-verification.md`: "2027·2028 공휴일 표 대조" 절(probe 일자, 오퍼레이션 확인, 연도별 행 수, 규칙 대조 결과·수락한 차이, 알려진 값 결과, 설날 2/7이 음력 표와 같은지).

## 테스트 위치

- `apps/web/unit/calendar/calendar-holiday.test.ts`(vitest, `allowJs`라 `scripts/fortune-calendar/holiday-core.mjs`를 상대 경로로 import):
  - AC-2: 2027 대체 행이 7일이고, 규칙 계산(표의 대체 아닌 행 입력) 결과와 같다. 겹침 예시(2025-05-05 어린이날·부처님오신날 → 5/6) 1건
  - AC-3: 2027 설날 2/7·부처님오신날 5/13·추석 9/15. 각 연도 설날이 `getSeollalDate`와 같다. 응답 정리 함수가 `isHoliday` N 행을 빼는지 fixture로 확인
  - AC-4: 고지 상수 4문구. 표 연도가 모두 `CALENDAR_YEARS` 안에 있다
- `apps/web/e2e/public-holidays.spec.ts`: AC-1, AC-5(@smoke로 모바일 포함). AC-6·7·8은 QA가 정적 확인.

## 담당별 작업 순서

- db: 없음.
- backend: BE-1 type 파일, holiday-core.mjs, holidays.mjs, generate.mjs export → BE-2 사용자 `--probe` 실행, 결과로 분류표 확정 → BE-3 생성 실행(차이 있으면 사용자 확인 뒤 `--accept-diff`) → BE-4 단위 테스트 → BE-5 문서 갱신 4건.
- frontend(BE-3 표 파일 뒤): FE-1 view 상수·고지 상수 → FE-2 util(요일, SEO 안 B 선택 시) → FE-3 `CalendarHolidayTableComponent`, root 삽입.

## 파일 충돌 위험

- `calendar-holiday.type.ts`는 backend가 만들고 frontend는 읽기만. `calendar-view.constant.ts`, `calendar-view.util.ts`, `root.component.tsx`는 frontend만.
- `generate.mjs`: export 한 단어만. 문서 4건(README, THIRD_PARTY_NOTICES, COMPLIANCE, calendar-verification)은 backend만.
- 별건: generate.mjs의 `LUNAR_TABLE_PATH` 옛 경로는 PM이 2026-12-22에 `packages/core/src/shared/constants/`로 고쳤다.

## 작업 순서

UI/UX 디자인 단계는 생략 의견(새 화면이 아니고 기존 24절기 표 스타일을 그대로 쓴다).

1. DB: 없음.
2. 스크립트·표: BE-1 → BE-2(probe) → BE-3(생성) → BE-4 → BE-5.
3. 프론트: FE-1 → FE-2 → FE-3. QA는 사용자 화면 확인 뒤 unit·e2e 1회.
