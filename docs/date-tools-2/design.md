# 띠·별자리·날짜 계산기 설계서
<!-- 길이 상한 150줄. 부산물 문서 금지. -->

입력: `docs/date-tools-2/plan.md` (결정 1~7 반영). 본보기: `docs/date-tools/design.md`와 그 구현.

## 0. 사용자 결정 요청

| ID | 항목 | A안 | B안 | 추천 |
|---|---|---|---|---|
| D-1 | 띠·별자리 화면 코드 위치 | `features/fortune/sign-calculator/`에 둔다. 같은 기능이라 판정 함수, 생년월일 범위 검사(`resolveFortuneBirth`), 오류 문구, 시각 입력 폼(`FortuneBirthTimeFormComponent`), 궁합 링크 컴포넌트를 그대로 쓴다. 공용 이동 없음. 단점: 메뉴 그룹(날짜·달력)과 코드 위치(fortune)가 다르다 | date-tools에 두고 절기 표·절기 util·띠/별자리 util·이름 상수·타입을 `src/lib`·`src/constants`·`src/types`로 올린다(date-tools D-2 방식, fortune은 다시 내보내기). 단점: 공용 파일 4~5개 새로, fortune 7개 안팎 수정, 시각 폼·오류 문구는 다시 만들거나 더 올려야 한다 | A |
| D-2 | 광고 제외 방식(결정 6) | 아래 "광고 제외" 표의 1안 | 표의 2안 | 1안 |
| D-3 | 띠 계산기 절기 출처 | 플랜대로 음양력 출처 한 줄만 | 띠도 입춘(절기 표)을 쓰므로 절기 출처 한 줄을 더 둔다(AC-6 문장은 그대로 성립) | B |
| D-4 | 결과 링크 모양 | 아래 링크를 결과 컴포넌트 안에 직접 둔다(플랜 링크 그대로) | 공용 `ResultNextLinksComponent` 재사용. 대상이 메뉴 경로 2개여야 해서 띠 궁합 대신 궁합 허브, 날짜에 이사 날짜가 추가돼 플랜과 달라진다 | A |

## 폴더 구조 (D-1 A안 기준)

```
src/app/tti-calculator/page.tsx, star-sign-calculator/page.tsx, date-calculator/page.tsx   # 서버, 정적 생성
src/features/fortune/
  constants/fortune-calculator.constant.ts # 경로 2개, 화면 문구 전부(SEO, 라벨, 고지, 출처, 링크 문구, 설명, FAQ)
  types/fortune.type.ts                    # 계산기 결과 타입 추가
  utils/fortune-calculator.util.ts         # 순수 함수 2개
  sign-calculator/components/root.component.tsx    # FortuneSignCalculatorComponent (client, kind: 'tti' | 'star-sign')
  sign-calculator/components/result.component.tsx  # FortuneSignCalculatorResultComponent (props만)
src/features/date-tools/
  constants/date-tools.constant.ts, date-tools-copy.constant.ts   # 경로·범위, DATE_TOOLS_DATE 추가
  types/date-tools.type.ts, utils/date-tools.util.ts              # 타입·함수 2개 추가
  date/components/root.component.tsx       # DateToolsDateComponent (server, 두 절 배치)
  date/components/diff.component.tsx       # DateToolsDateDiffComponent (client, 차이)
  date/components/shift.component.tsx      # DateToolsDateShiftComponent (client, N일 후/전)
공용으로 올리는 것:
  src/components/common/guide-faq.component.tsx  # DateToolsGuideComponent를 GuideFaqComponent로 이동
```

- `date-tools/shared/components/guide.component.tsx`는 지우고 `/age-calculator`, `/lunar-converter` page의 import만 바꾼다. 다섯 화면이 같은 설명 h2 + FAQ 블록을 쓰므로 공용 규칙(여러 기능)에 맞다. fortune 기존 파일(판정 util, 시각 폼, 궁합 링크, 오류 문구)은 고치지 않는다. date-tools는 계속 fortune을 import하지 않는다.

## 계산 함수 (모두 순수 함수, 던지지 않는다)

| 위치 | 함수 | 입력 | 반환 |
|---|---|---|---|
| fortune-calculator.util | `getFortuneTtiCalculatorResult` | birthKey, todayKey('YYYY-MM-DD'), time(시·분 또는 null) | 성공 single: key, seollalKey(설날 기준 띠) / 성공 need-time: before, after, boundary(입춘 시각) / 실패 error |
| fortune-calculator.util | `getFortuneStarSignCalculatorResult` | 같음 | 성공 single: key / need-time: before, after, boundary / 실패 error |
| date-tools.util | `getDateToolsDiffResult` | startKey, endKey | 성공: days(끝 − 시작, 음수 가능) / 실패 error |
| date-tools.util | `getDateToolsShiftResult` | baseKey, daysText, direction(`after` \| `before`) | 성공: dateKey, weekdayIndex(0 = 일) / 실패 error |

- 띠·별자리 오류 코드는 fortune 기존 `FortuneBirthErrorType` 중 `empty` → `invalid-date` → `before-min` \| `after-max` → `future` → `out-of-table` 순서로 첫 하나. 처리 순서: 빈 값 → `parseDateKey` → `resolveFortuneBirth`(양력, 1920-01-01~2028-12-31, KST 오늘 이후 거부) → `determineFortuneTti`·`determineFortuneStarSign`(unsupported는 out-of-table) → time이 있고 need-time이면 `resolveFortuneTtiWithTime`·`resolveFortuneStarSignWithTime`. 설날 띠는 범위 검사를 지난 뒤에만 `getSeollalTti`로 구한다(1919~2049 밖 RangeError를 피한다). 운세 화면과 같은 함수라 입춘·중기 기준 결과가 항상 같다.
- 날짜 오류 코드: 차이는 `empty` → `invalid-date` → `out-of-range`(1900-01-01~2100-12-31 밖). N일은 `empty` → `invalid-date` → `out-of-range`(기준일) → `invalid-days`(숫자만, 0~36500 밖) → `result-out-of-range`(결과가 범위 밖).
- 날짜 계산은 기존 `lib/date`의 `parseDateKey`, `toJulianDayNumber`, `fromJulianDayNumber`, `getWeekdayIndex`, `toDateKey`만 쓴다. `isValidSolarDate`가 이미 그레고리력 윤년 규칙이다(1900-02-29, 2100-02-29 거부).
- 시각 모름은 UI 상태다. 함수는 time null로 need-time을 돌려주고, 화면이 before·after를 함께 보인다.

## 데이터 저장 위치

| 데이터 | 위치 | 이유 |
|---|---|---|
| 문구, 경로, 범위 | 상수 (`fortune-calculator.constant.ts`, `date-tools*.constant.ts`) | 모두에게 같고 거의 안 바뀐다 |
| 절기 표, 음력 표 | 기존 상수(`FORTUNE_SOLAR_TERM_TABLE`, `LUNAR_TABLE`) | 새 데이터 없음 |
| 입력값, 제출값, 시각, 결과 | React 상태(메모리)만. Storage·IndexedDB·Supabase·쿠키 없음 | 플랜 제외 항목. 새로고침하면 사라진다(AC-4) |

## API 계약
없음. 서버 액션·route handler도 만들지 않는다.

## DB 스키마
없음.

## 프론트 구조

- 페이지: 세 page 모두 서버 컴포넌트, 정적 생성. 오늘 날짜는 서버 HTML에 넣지 않는다.
- 띠·별자리 트리: ContentWrapperComponent(NO_SON_DAYS) > JsonLdComponent(breadcrumb) > TitleWrapperComponent(h1) > FortuneSignCalculatorComponent(kind) > DisclaimerNoticeComponent + 지원 범위(`FORTUNE_SUPPORTED_RANGE_NOTICE`) + 출처 줄 > GuideFaqComponent. 날짜 트리: 같은 틀, 가운데에 DateToolsDateComponent(h2 두 개: 날짜 차이 / N일 후·전), 고지는 면책만.
- 상태 위치:
  - FortuneSignCalculatorComponent: birthKey, todayKey(마운트 후 `getKoreaDateKey`), submitted(birthKey·todayKey), time(시·분 \| 'unknown' \| null). 결과는 렌더 중 util로 계산한다. 다시 제출하면 time을 비운다. need-time이면 `FortuneBirthTimeFormComponent`(설명은 기존 `FORTUNE_*_TIME_QUESTION_TEXTS` 틀 + 결과의 boundary)를 그리고, 'unknown'이면 두 결과와 `FORTUNE_TIME_UNKNOWN_NOTICE`를 보인다.
  - DateToolsDateDiffComponent: startKey(마운트 후 오늘), endKey, submitted. DateToolsDateShiftComponent: baseKey(마운트 후 오늘), daysText, direction(Button 두 개 + `aria-pressed`), submitted. 각 4개 이하라 훅을 만들지 않는다.
- 제출은 버튼으로. 결과 영역은 `aria-live="polite"`. 입력은 `Input` type date(name 없음), N은 `inputMode="numeric"`.
- 띠 결과: "입춘 시각을 기준으로 ○○띠입니다." + 설날 기준 띠가 다르면 `FORTUNE_SEOLLAL_TEMPLATE`. 이름은 `FORTUNE_ZODIAC`·`FORTUNE_STAR_SIGNS`에서 찾는다. 오류 문구는 `FORTUNE_BIRTH_ERROR_MESSAGES`(합니다체, 새 문구 없음).
- 날짜 결과: "시작일 제외 N일" / "시작일 포함 N+1일" 두 줄. days < 0이면 "끝 날이 시작일보다 N일 앞입니다." N일 후/전은 "YYYY년 M월 D일 (요일)". 요일 이름은 copy 상수.

## 결과 링크 (F-4, D-4 A안)

- 결과가 나온 뒤에만 결과 아래에 그린다. 쿼리·해시 없는 평범한 `Link`라 운세 쪽은 `/fortune` layout의 `FortuneConsentProvider` 동의·연령 흐름을 그대로 탄다. 띠·별자리 값을 넘기지 않는다(fortune 화면에 받는 기능도 없다).
- 띠: `FORTUNE_ROUTES.tti` 링크(문구는 copy) + 기존 `FortuneCompatibilityLinkComponent target="tti"`. 별자리: `FORTUNE_ROUTES.starSign` + `target="star-sign"`. 날짜: `/no-son-days` 한 개(date-tools는 no-son-days를 import하지 않으므로 경로는 copy 상수에 문자열로). 링크 class는 기존 링크 컴포넌트와 같다.

## 광고 제외 (결정 6, D-2)

현재: `src/app/layout.tsx`가 모든 페이지에 상단(sticky)·하단 `AdFitSlotComponent`를 붙인다. 페이지별 슬롯은 없다.

| 안 | 방법 | 바뀌는 파일 | 장점 | 단점 |
|---|---|---|---|---|
| 1 | `AdFitSlotComponent`가 `usePathname()`으로 `AD_EXCLUDED_PATHS`(adfit.constant.ts)에 든 경로면 아무것도 그리지 않는다(동의 안내도, 스크립트 호출도 없음) | 2 | 가장 작다. SSR에서도 경로를 알아 깜빡임·빈 칸 없음(하단 래퍼는 `empty:hidden`) | 광고 컴포넌트가 경로 목록을 안다. 경로 문자열이 fortune 상수와 두 벌(단위 테스트로 일치 확인) |
| 2 | root layout에서 슬롯을 빼 `(ads)` route group layout으로 옮기고 두 화면만 그룹 밖에 둔다 | 라우트 폴더 수십 개 이동 | 경로 목록 없음 | 변경이 크고 다른 작업과 전부 충돌 |
| 3 | 페이지에 표시를 두고 CSS로 광고 영역을 숨긴다 | 2~3 | 코드 적음 | 광고 요청은 그대로 나가 노출 없는 호출이 된다. AdFit 정책 위반 소지. 쓰지 않는다 |

- 1안 해제는 상수에서 두 줄을 지우면 된다. 참고: `/fortune/*` 운세 화면에는 지금도 같은 광고가 붙는다. 점술 심사 위험을 줄이려는 목적이면 계산기 두 곳만 빼는 효과는 작다(범위 밖, PM 판단).

## 메뉴·홈·헤더

- `menu.constant.ts` NO_SON_DAYS items 끝에 3개: `/tti-calculator` "띠 계산기" icon `Rabbit`, `/star-sign-calculator` "별자리 계산기" icon `Orbit`, `/date-calculator` "날짜 계산기" icon `CalendarRange`, colorClass `text-menu-no-son-days`. description·example은 `NO_SON_DAYS_FORBIDDEN_TERMS`(좋은 날, 복, 행운, 보장 등)와 "디데이·기념일·D-day"를 피한다. `menu-icon.constant.ts`에 세 아이콘 등록(설치된 lucide-react에 있음 확인).
- `home.constant.ts` NO_SON_DAYS 설명: "손 없는 날 달력, 나이·띠·별자리·날짜 계산, 음력·양력 변환" 취지. 홈 카드는 그룹 단위라 새 카드 없음.
- 헤더 넘침: 그룹 수는 7개 그대로라 헤더 줄 너비는 변하지 않는다. 항목은 드롭다운(`w-[min(22rem,…)]`, 설명 `line-clamp-2`) 안에서 세로로만 늘고 7개면 약 430px라 1024×768 화면 안이다. 코드 변경 없음. 모바일 메뉴는 이미 세로 스크롤 목록이다. 설명은 짧게 쓴다.

## SEO

| URL | title | description | JSON-LD | sitemap 등록 |
|---|---|---|---|---|
| `/tti-calculator` | 띠 계산기 - 생년월일로 내 띠 찾기(입춘 기준) | 생년월일을 넣으면 입춘 시각을 기준으로 내 띠를 계산합니다. 1·2월생처럼 띠가 헷갈린다면 설날 기준 띠도 함께 확인하세요. | BreadcrumbList(홈 > 띠 계산기) | `MENU_LIST` 항목으로 자동 |
| `/star-sign-calculator` | 별자리 계산기 - 생일로 내 별자리 찾기 | 생년월일을 넣으면 내 별자리를 바로 알려 드립니다. 별자리가 바뀌는 경계일에 태어났다면 태어난 시각으로 판정합니다. | BreadcrumbList(홈 > 별자리 계산기) | 자동 |
| `/date-calculator` | 날짜 계산기 - 두 날짜 사이 일수와 며칠 후 날짜 | 두 날짜 사이가 며칠인지, 기준일에서 며칠 후·며칠 전이 무슨 날짜와 요일인지 계산합니다. 시작일 포함 일수도 함께 보여 드립니다. | BreadcrumbList(홈 > 날짜 계산기) | 자동 |

- `buildMetadata()`, pathname은 `/`로 시작, ogImage는 alt만(tag는 메뉴 라벨). keywords는 플랜 "검색 노출" 목록. FAQPage JSON-LD 없음. 서버 HTML: h1, 설명, 지원 범위, 면책, 출처, 계산 설명, FAQ. 클라이언트: 입력·결과·결과 링크. `sitemap.ts`는 고치지 않는다(우선순위 0.6, 만 나이 계산기와 같다).

## 보안

- 날짜 도구와 같다: 계산은 클라이언트 순수 함수만. form에 action·method 없음, `noValidate`, onSubmit에서 기본 제출을 막는다. 입력에 name 없음, autoComplete off. URL·저장소·쿠키·분석 이벤트·console·공유에 입력값을 쓰지 않는다. 시크릿·환경변수·RLS·rate limit 없음, 새 `NEXT_PUBLIC_` 없음. XSS: 결과는 React 텍스트로만.

## 상업적 이용·라이선스

| 자료 | 출처 | 라이선스 | 상업적 이용 |
|---|---|---|---|
| 절기 표 | 한국천문연구원 특일 정보 24절기(공공데이터포털), 기존 `FORTUNE_SOLAR_TERM_TABLE` | 기존 판단 그대로, 법률 검토는 받지 않음 | 가능(기존 판단) |
| 음력 표 | 한국천문연구원 음양력 정보(공공데이터포털), 기존 `LUNAR_TABLE` | 같음 | 가능(기존 판단) |
| 아이콘 | lucide-react | ISC | 가능 |

- 새 라이브러리·폰트·이미지 없음. `THIRD_PARTY_NOTICES.md` 51줄 문단에 계산기 세 화면도 같은 표를 쓴다는 한 문장을 더한다. 절기 출처 문구 안: "절기 정보는 한국천문연구원 특일 정보(공공데이터포털)를 바탕으로 합니다."
- 개인정보: 생년월일을 수집·저장·전송하지 않는다. 동의·연령 흐름 없음(결정 5). 개인정보처리방침 변경 없음. AdFit 점술 심사는 "법률·정책 확인 필요"로 남긴다.

## 문구 상수와 금지어 검사

- 화면 코드는 상수만 쓴다. 띠·별자리 문구는 `fortune-calculator.constant.ts`, 날짜 문구는 `DATE_TOOLS_DATE`. 기존 fortune 고지·오류 문구는 재사용하고 새로 쓰지 않는다.
- 검사: 띠·별자리 문구는 `FORTUNE_FORBIDDEN_TERMS`·`FORTUNE_FORBIDDEN_PATTERNS`, 날짜 문구는 `COPY_RULE_COMMON_FORBIDDEN_TERMS`와 "디데이·기념일·D-day", 메뉴는 기존 `no-son-days-copy.test.ts`(항목 수 4 → 7로 고친다).

## 테스트 위치

- `unit/fortune/fortune-calculator.test.ts`: AC-8 띠(2025-02-01 용띠, 2025-02-05 뱀띠, 2025-02-03 시각 전·후·없음, 설날 기준이 다른 날 1건), 별자리(2026-03-20 시각 전·후, 2026-03-21 양자리), 오류 코드별 1건, `AD_EXCLUDED_PATHS`가 두 경로를 담는지, 문구 금지어.
- `unit/date-tools/date-tools.test.ts`에 추가: 12-31 넘김, 2000-02-29 있음, 1900-02-29 거부, N 36501·음수·소수 거부, 음수 차이, 결과 범위 밖, 문구 금지어. `unit/no-son-days/no-son-days-copy.test.ts`는 항목 수만 7로.
- `e2e/date-tools-2.spec.ts`(QA): AC-1~7. AC-7 한 줄 검사는 기존 `e2e/no-son-days.spec.ts` 헤더 1024·1280 테스트를 같이 돌린다. 기존 `e2e/date-tools.spec.ts`는 고치지 않는다(4개 존재 검사는 그대로 통과).

## 담당별 작업 순서
- db: 없음 / backend: 없음 / frontend: 아래 작업 순서

## 파일 충돌 위험
- `menu.constant.ts`, `menu-icon.constant.ts`, `home.constant.ts`: `docs/dream-expand-2` 작업과 겹칠 수 있다. `fortune.type.ts`: fortune 작업과 겹친다(타입 추가만). `adfit-slot.component.tsx`, `adfit.constant.ts`, `THIRD_PARTY_NOTICES.md`.
- `date-tools-copy.constant.ts`, `date-tools.util.ts`, `date-tools.type.ts`, 기존 두 page(가이드 import): T2·T3가 같은 파일을 만진다. 순서대로.

## 작업 순서 (티켓 4개, dev-lead 생략)

1. T1 frontend: fortune 계산기 상수·타입·util과 `unit/fortune/fortune-calculator.test.ts`(광고 경로 검사 제외).
2. T2 frontend(T1과 병렬 가능): date-tools 날짜 계산 상수·타입·util과 단위 테스트 추가.
3. T3 frontend(T1·T2 후): GuideFaqComponent 이동(기존 두 page 포함), 세 page와 컴포넌트, 결과 링크.
4. T4 frontend(T3와 병렬 가능): 메뉴·아이콘·홈 설명, `no-son-days-copy.test.ts` 7, 광고 제외(D-2)와 단위 검사, `THIRD_PARTY_NOTICES.md`.
5. PM: `docs/TODO.md`에 2029년 이후 절기 표 갱신과 광고 제외 해제 조건 한 줄씩. 사용자 화면 확인 뒤 QA 1회.
