# 날짜 도구(만 나이 계산기, 음력↔양력 변환기) 설계서
<!-- 길이 상한 150줄. 부산물 문서 금지. -->

입력: `docs/date-tools/plan.md` (결정 1~10 반영)

## 0. 사용자 결정 요청

| ID | 항목 | A안 | B안 | 추천 |
|---|---|---|---|---|
| D-1 | 그룹 라벨 | "손 없는 날" 유지. 바꿀 것 없음. 단점: 만 나이 계산기를 "손 없는 날" 아래에서 찾기 어렵다 | "날짜·달력"으로 바꾼다(enum `NO_SON_DAYS`, URL, 색 키는 그대로). 단점: 헤더·홈 문구가 바뀌고, 손 없는 날 허브 OG tag와 `e2e/no-son-days.spec.ts` 235줄을 고쳐야 한다 | B |
| D-2 | 계산 코드 출처 | fortune에 이미 있는 만 나이·음→양·날짜 검사 함수를 `src/lib`로 올리고 fortune은 같은 이름으로 다시 내보낸다. 중복 없음, 이미 테스트된 코드. 단점: fortune 파일을 고친다(기존 단위 테스트로 회귀 확인) | date-tools에 새로 쓴다. fortune을 건드리지 않지만 같은 계산이 두 벌이 된다 | A |
| D-3 | 양력 입력 | 네이티브 날짜 입력(`Input` type date). 없는 날짜를 브라우저가 막고(plan 예외 4), 코드가 적다. 단점: 브라우저마다 모양이 다르다 | 연·월·일 숫자 3칸(fortune 폼 방식). 모양은 같지만 없는 날짜를 안내 문구로 처리한다 | A (음력 입력은 어느 쪽이든 숫자 3칸 + "윤달" 체크박스. 음력 30일은 날짜 입력으로 못 받는다) |
| D-4 | 출처 문구 위치(AC-6) | 변환기에만 둔다. 만 나이는 음력 표를 쓰지 않는다. AC-6은 "해당 화면" 기준으로 읽는다 | AC 문장대로 두 화면 모두 둔다 | A |
| D-5 | URL | 최상위 `/age-calculator`, `/lunar-converter` | `/no-son-days/age`처럼 그룹 아래. `[year]` 동적 경로와 섞이고 뜻이 맞지 않는다 | A |

## 폴더 구조

```
src/app/age-calculator/page.tsx           # 서버, 정적 생성
src/app/lunar-converter/page.tsx          # 서버, 정적 생성
src/features/date-tools/
  constants/date-tools.constant.ts        # 경로 2개, 지원 범위(양력·음력 경계)
  constants/date-tools-copy.constant.ts   # SEO 문구, 화면 라벨, 오류 코드별 안내, 면책·출처, 설명, FAQ
  types/date-tools.type.ts                # 결과·오류 타입
  utils/date-tools.util.ts                # 입력 문자열 → 결과 (순수 함수 3개)
  age/components/root.component.tsx       # DateToolsAgeComponent (client)
  age/components/result.component.tsx     # DateToolsAgeResultComponent (props만)
  lunar/components/root.component.tsx     # DateToolsLunarComponent (client, 방향 탭)
  lunar/components/lunar-fields.component.tsx  # DateToolsLunarFieldsComponent (숫자 3칸 + 윤달, props만)
  lunar/components/result.component.tsx   # DateToolsLunarResultComponent (props만)
  lunar/hooks/use-lunar-form.hook.ts      # 방향·입력·제출값 useReducer
  shared/components/guide.component.tsx   # DateToolsGuideComponent (server, 설명 h2 + FaqComponent)
공용으로 올리는 것 (D-2 A안):
  src/lib/date.ts            # isValidSolarDate, compareYmd, parseDateKey, calculateManAge (fortune-date.util에서 이동)
  src/lib/lunar-calendar.ts  # convertLunarToSolar (fortune-lunar.util에서 이동, 결과 타입만 일반화)
  src/types/calendar.type.ts # LunarToSolarResultType 추가
테스트: unit/date-tools/date-tools.test.ts, e2e/date-tools.spec.ts
```

- 라우트는 허브가 없어(plan 범위) code-style의 `<기능>/<화면>` 대신 화면별 최상위 slug를 쓴다. date-tools는 공용(`@/lib`, `@/types`, `@/components`)만 import하고 fortune·no-son-days를 import하지 않는다.
- fortune 쪽: `fortune-date.util.ts`는 옮긴 함수를 기존 이름으로 다시 내보낸다(`calculateFortuneManAge`는 `calculateManAge`를 가리킨다). `fortune-lunar.util.ts`의 `convertLunarToSolar`는 공용 함수를 불러 `isFromLunar: true`만 붙인다. 호출부와 `unit/fortune/*`는 고치지 않는다.

## 계산 함수 (모두 순수 함수, 던지지 않는다)

| 위치 | 함수 | 입력 | 반환 |
|---|---|---|---|
| lib/date | `calculateManAge` | birth, base (CalendarYmdType) | 숫자. 2월 29일생은 평년 3월 1일에 한 살 늘어난다(결정 5, fortune 기존 규칙과 같다) |
| lib/date | `isValidSolarDate`, `compareYmd`, `parseDateKey` | fortune 기존 시그니처 그대로, 타입만 CalendarYmdType | 기존과 같다(`parseDateKey`는 형식·실재 날짜가 아니면 null) |
| lib/lunar-calendar | `convertLunarToSolar` | LunarDateType | 성공: ok true, solar / 실패: ok false, error = `out-of-table` \| `invalid-date` \| `lunar-no-leap` \| `lunar-invalid-day`. 판정 순서는 fortune 기존과 같다 |
| lib/lunar-calendar | `convertSolarToLunar` | 기존 그대로 | 기존 그대로(범위 밖 null) |
| date-tools.util | `getDateToolsAgeResult` | birthKey, baseKey, todayKey ('YYYY-MM-DD' 문자열) | 성공: ok true, manAge, yearAge / 실패 error = `empty` → `invalid-date` → `future-birth`(생년월일 > 오늘) → `base-before-birth` 순서로 첫 하나 |
| date-tools.util | `getDateToolsSolarToLunarResult` | solarKey | 성공: ok true, lunar(LunarDateType) / 실패 error = `empty` \| `invalid-date` \| `out-of-table` |
| date-tools.util | `getDateToolsLunarToSolarResult` | year, month, day(문자열), isLeapMonth | 성공: ok true, solar / 실패 error = `empty` \| `invalid-date`(숫자 아님 포함) \| `out-of-table` \| `lunar-no-leap` \| `lunar-invalid-day` |

- 연 나이(yearAge)는 기준 연도 − 출생 연도다. "세는 나이"는 계산하지도 표시하지도 않는다(결정 4).
- 지원 범위 상수: 양력 1919-02-01 ~ 2050-01-22, 음력 1919-01-01 ~ 2049-12-29. 단위 테스트가 `LUNAR_TABLE`로 경계(끝날 변환 성공, 하루 밖 실패)를 확인한다. 날짜 입력의 min/max는 보조이고 범위·실재 날짜는 util이 다시 검사한다.

## 데이터 저장 위치

| 데이터 | 위치 | 이유 |
|---|---|---|
| 문구, 경로, 지원 범위 | 상수 (`features/date-tools/constants`) | 모두에게 같고 거의 안 바뀐다 |
| 음력 표 | 기존 공용 상수 `LUNAR_TABLE` | 이미 있다. 새 데이터 없음 |
| 입력값, 제출값, 결과 | React 상태(메모리)만. sessionStorage·localStorage·IndexedDB·Supabase는 쓰지 않는다 | plan 제외 항목(저장·전송). 새로고침하면 사라진다(AC-5) |

## API 계약

없음. 서버 액션·route handler도 만들지 않는다.

## DB 스키마

없음.

## 프론트 구조

- 페이지: 두 `page.tsx` 모두 서버 컴포넌트, 정적 생성(revalidate 없음). 오늘 날짜는 서버 HTML에 넣지 않는다.
- 만 나이 트리: ContentWrapperComponent(type NO_SON_DAYS) > JsonLdComponent(breadcrumb) > TitleWrapperComponent(h1) > DateToolsAgeComponent(client: 입력 + DateToolsAgeResultComponent) > DisclaimerNoticeComponent(면책) > DateToolsGuideComponent(설명 + FaqComponent).
- 변환기 트리: 같은 구성, client 자리에 DateToolsLunarComponent(방향 버튼 2개 + 양력 날짜 입력 또는 DateToolsLunarFieldsComponent + 결과), 고지는 면책 + 지원 범위 + 출처.
- 상태 위치:
  - DateToolsAgeComponent: birthKey, baseKey, submitted(제출 시점의 birthKey·baseKey·todayKey). 결과는 렌더 중 `getDateToolsAgeResult(submitted)`로 계산하고 상태로 두지 않는다. 마운트 후 baseKey가 비었으면 `getKoreaDateKey()`로 채운다(서버 HTML과 차이 방지).
  - DateToolsLunarComponent: `use-lunar-form.hook.ts`(useReducer)에 direction, solarKey, 음력 연·월·일·윤달, submitted. 마운트 후 solarKey를 KST 오늘로, 음력 칸을 오늘의 음력으로 채운다(AC-5). 방향을 바꾸면 submitted를 비운다.
- 제출은 버튼(계산하기·변환하기)으로 한다. 입력 중에 오류가 깜빡이지 않게 하고, submitted가 없으면 입력 안내만 보인다. 방향 탭은 Button 두 개 + `aria-pressed`(fortune·tarot 칩과 같은 기존 패턴)로, 새 탭 컴포넌트를 만들지 않는다.
- 윤달: 네이티브 checkbox + Label(fortune 생년월일 폼 방식). 해가 윤달이 없어도 막지 않고 `lunar-no-leap` 안내를 띄운다(AC-4).
- 결과 영역은 `aria-live="polite"`. 만 나이는 크게 "26세", 연 나이는 보조 한 줄. 오류 코드별 문구는 copy 상수에서 찾는다(합니다체, 결정 10).
- 광고: 레이아웃 공통 슬롯만 쓴다. 새 슬롯을 만들지 않는다(결정 7).

## 메뉴·홈 등록

- `menu.constant.ts`: NO_SON_DAYS 그룹 items 끝에 두 항목 추가. `href` `/age-calculator`·`/lunar-converter`, label "만 나이 계산기"·"음력 양력 변환기", icon `Cake`·`ArrowLeftRight`, colorClass `text-menu-no-son-days`. description·example 문구는 copy 단계에서 정하되 `NO_SON_DAYS_FORBIDDEN_TERMS`(보장, 반드시, 예약 등)를 피한다. `unit/no-son-days/no-son-days-copy.test.ts`가 그룹 항목 전체를 검사한다.
- `menu-icon.constant.ts`: `Cake`, `ArrowLeftRight` 등록. `home.constant.ts`: NO_SON_DAYS 그룹 설명을 "손 없는 날 달력, 만 나이 계산, 음력·양력 변환" 취지로 바꾼다.
- D-1 B안이면: 그룹 label을 "날짜·달력"으로, `src/app/no-son-days/page.tsx` ogImage에 tag "손 없는 날"을 직접 넘기고(그룹 href 일치로 라벨이 바뀌므로), `e2e/no-son-days.spec.ts` 235줄 링크 이름을 고친다.
- 항목이 3개가 되면 헤더·모바일 메뉴가 자동으로 드롭다운이 된다. 헤더 한 줄 유지는 no-son-days e2e 헤더 테스트로 확인한다.

## SEO

| URL | title | description | JSON-LD | sitemap 등록 |
|---|---|---|---|---|
| `/age-calculator` | 만 나이 계산기 - 생년월일로 오늘 기준 만 나이 계산 | 생년월일과 기준일을 넣으면 만 나이와 연 나이를 바로 계산합니다. 생일이 지났는지에 따라 달라지는 만 나이를 확인하세요. | BreadcrumbList(홈 > 만 나이 계산기) | `MENU_LIST` 항목으로 자동 포함 |
| `/lunar-converter` | 음력 양력 변환기 - 음력 생일을 양력 날짜로 변환 | 음력 날짜를 양력으로, 양력 날짜를 음력으로 바꿉니다. 윤달도 고를 수 있으며 한국천문연구원 음양력 정보를 바탕으로 계산합니다. | BreadcrumbList(홈 > 음력 양력 변환기) | `MENU_LIST` 항목으로 자동 포함 |

- 메타데이터는 `buildMetadata()`, pathname은 `/`로 시작. ogImage는 alt만 넘기고 tag는 메뉴 항목 라벨(`getOgTag`)을 쓴다. keywords는 plan 검색 노출 목록을 화면별로 나눈다.
- 서버 HTML: h1, 설명, 지원 범위, 면책, 출처, 계산 설명, FAQ(AC-9). 클라이언트: 입력과 결과만.
- FAQPage JSON-LD는 넣지 않는다(결정 9). FAQ는 `FaqComponent`로 화면에만 보인다. h1은 TitleWrapperComponent 하나, 설명·FAQ는 h2.
- `sitemap.ts`는 고치지 않는다. 우선순위는 정규식 밖이라 0.6이다.

## 보안

- 입력을 서버로 보내지 않는 방법(AC-7): 계산은 클라이언트 순수 함수만 쓴다. form에 action·method를 두지 않고 onSubmit에서 기본 제출을 막는다. 입력 칸에 name 속성을 두지 않아 JS 로드 전에 제출돼도 URL에 값이 붙지 않는다. autoComplete off. URL 쿼리·해시, 브라우저 저장소, 쿠키, 분석 이벤트, console 로그, 공유 기능에 입력값을 쓰지 않는다. QA는 `src/features/date-tools/`와 두 page에서 fetch, `http`, Storage, 분석 이벤트 호출이 0건인지 grep한다.
- 시크릿·환경변수·RLS·rate limit: 없음(API 없음).
- XSS: 결과는 React 텍스트로만 그린다. `dangerouslySetInnerHTML`은 기존 JsonLdComponent 외에 쓰지 않는다.

## 상업적 이용·라이선스

| 자료 | 출처 | 라이선스 | 상업적 이용 |
|---|---|---|---|
| 음력 표 | 한국천문연구원 음양력 정보(공공데이터포털), 기존 `LUNAR_TABLE` | 포털 표시 "이용범위 제한 없음"(사용자 확인), 법률 검토는 받지 않음 | 가능(기존 판단 그대로) |
| 아이콘 | lucide-react | ISC | 가능 |

- 새 라이브러리·폰트·이미지 없음. `THIRD_PARTY_NOTICES.md` 51줄 끝에 음력 변환기도 같은 표를 재사용한다는 한 문장을 더한다. 출처 문구는 손 없는 날과 같은 형식("음양력 정보는 한국천문연구원 음양력 정보(공공데이터포털)를 바탕으로 합니다.").
- 개인정보: 생년월일을 수집·저장·전송하지 않는다. 개인정보처리방침 변경 없음.
- 설명에 만 나이 통일(2023-06-28 시행)을 쓰면 법제처 생활법령 등 출처를 확인하고 쓴다. 법령별 나이 판정은 하지 않는다.

## 테스트 위치

- `unit/date-tools/date-tools.test.ts`: AC-2(생일 전날·당일, 2000-06-15 사례, 기준일 < 생년월일, 미래 생년월일, 2월 29일생 평년 2월 28일·3월 1일, 근거 법령 주석), AC-3(설날 1건, 윤달 1건 이상 양방향, 값은 KASI로 확인), 오류 코드별 1건, 지원 범위 경계, copy 상수에 "세는 나이" 없음.
- 기존 `unit/fortune/*`, `unit/shared/lunar-calendar.test.ts`, `unit/no-son-days/*`는 고치지 않고 통과해야 한다(D-2 회귀, 메뉴 문구 검사).
- `e2e/date-tools.spec.ts`(QA): AC-1, 4, 5, 6.

## 담당별 작업 순서

- db: 없음
- backend: 없음
- frontend: 아래 작업 순서

## 파일 충돌 위험

- `src/lib/date.ts`, `src/lib/lunar-calendar.ts`, `src/types/calendar.type.ts`: fortune·no-son-days·daily-luck 공용. T1을 먼저 끝낸다. `fortune-date.util.ts`, `fortune-lunar.util.ts`는 fortune 작업과 겹친다.
- `menu.constant.ts`, `menu-icon.constant.ts`, `home.constant.ts`: 진행 중인 `docs/dream-expand`, `docs/no-son-days-2` 작업과 겹칠 수 있다.
- D-1 B안이면 `src/app/no-son-days/page.tsx`, `e2e/no-son-days.spec.ts`. 그리고 `THIRD_PARTY_NOTICES.md`.

## 작업 순서 (티켓 4개, dev-lead 생략)

1. T1 frontend: 공용 이동(D-2 A안). lib·types 추가, fortune 두 util을 다시 내보내기로 바꾼다. typecheck와 `unit/fortune`, `unit/shared` 통과.
2. T2 frontend(T1 후): date-tools constants·types·utils와 단위 테스트.
3. T3 frontend(T2 후): 두 page와 컴포넌트·훅.
4. T4 frontend(T2 후, T3와 병렬 가능): 메뉴·아이콘·홈 설명, THIRD_PARTY_NOTICES, D-1 B안 수정.
5. PM: `docs/TODO.md`에 2050년 이후 음력 표 갱신 한 줄(결정 3). 사용자 화면 확인 뒤 QA 1회.
