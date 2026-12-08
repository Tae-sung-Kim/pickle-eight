# 신년 시즌 달력 설계서

입력: `docs/season-calendar/plan.md`. 확정: 1차 연도 2027~2028, URL `/calendar/[year]`, 24절기 표 포함, 공휴일·월별 음력 격자 제외, 설날은 음력 표값(2027년 2월 7일), 출시 목표 2027-01-15, ui-ux 문서 없음. 새 라이브러리 없음.

## 폴더 구조

- `packages/core/src/shared/constants/season-calendar.constant.ts`: 지원 연도 목록 `SEASON_CALENDAR_YEARS`(2027, 2028)와 경로 `SEASON_CALENDAR_PATH`(`/calendar`). `MENU_LIST`가 읽어야 해서 core에 둔다. 신년운세 `FORTUNE_NEW_YEAR_CURRENT_YEAR`와는 서로 import하지 않는다.
- `apps/web/src/app/calendar/[year]/page.tsx`: 라우트. `no-son-days/[year]/page.tsx`와 같은 틀.
- `apps/web/src/features/season-calendar/`: `constants/season-calendar.constant.ts`(24절기 이름 24개, 요일 이름, 링크 경로), `constants/season-calendar-copy.constant.ts`(SEO·화면·고지·FAQ 문구), `types/season-calendar.type.ts`, `utils/season-calendar.util.ts`(값 계산), `utils/season-calendar-seo.util.ts`(경로·SEO·브레드크럼), `year/components/`(root, summary, term-table, year-links).
- 값 계산은 웹만 쓰므로 web에 둔다(core 규칙: 두 앱 이상일 때만 core).

## 데이터 저장 위치

| 데이터 | 위치 | 이유 |
|---|---|---|
| 지원 연도 목록 | 코드 상수(core) | 모두에게 같고 메뉴·sitemap·정적 생성이 함께 읽는다 |
| 설날·입춘·윤달·24절기 값 | 저장 안 함. 빌드 때 기존 표(`lunar-table`, `solar-term-table`)로 계산 | 이미 검증된 표가 있다 |
| 절기 이름, 문구, 고지 | 코드 상수(web 기능) | 고정 문구 |
| 사용자 데이터 | 없음 | 입력이 없다 |

## API 계약

없음. 외부 API 호출 없음(KASI 대조는 사용자가 로컬 스크립트로 한 번 실행).

## DB 스키마

없음.

## 프론트 구조

- 값 함수(`season-calendar.util.ts`): 연도 문자열 파싱은 숫자 네 자리이면서 목록에 있을 때만 연도를 내고, 아니면 null. 연도 값 함수는 목록 밖이면 null("지원 안 함")을 내고, 안이면 설날(`getSeollalDate`, 요일 포함), 입춘(`getSolarTermTime` 인덱스 2), 입춘과 설날의 앞뒤 관계(앞·뒤·같은 날), 윤달 번호(`getLunarLeapMonth`, 0이면 없음), 다음 윤달(다음 해부터 음력 표 끝까지 찾은 연도·달과 그 연도가 지원 목록에 있는지), 24절기 24개(이름, 월·일·요일, 시·분)를 낸다. `getSeollalDate`는 표 밖에서 예외를 던지므로 목록 검사를 먼저 한다.
- 페이지(서버 컴포넌트 전부, `'use client'` 없음): `dynamicParams = false`, `generateStaticParams`는 `SEASON_CALENDAR_YEARS`로 만든다. `generateMetadata`와 본문 모두 파싱이 null이면 `notFound`.
- 섹션 순서와 사용 컴포넌트
  1. JSON-LD: `JsonLdComponent`로 BreadcrumbList(홈 > `{연도}년 설날·절기 달력`)와 FAQPage. 화면 FAQ와 같은 배열을 쓴다.
  2. 바깥 틀: `ContentWrapperComponent`(type은 `MENU_GROUP_NAME_ENUM.NO_SON_DAYS`), 안쪽 여백 `px-4 py-8`. 화면 브레드크럼은 `/lunar-converter`처럼 두지 않는다.
  3. h1: `TitleWrapperComponent`(같은 type). h1은 이것 하나.
  4. 상단 고지: h1 바로 아래 공용 `DisclaimerNoticeComponent`에 확인 권고 문장.
  5. 요약 카드 3개(설날, 입춘, 윤달): 모바일 1열, md 이상 3열. 카드 모양은 손 없는 날 월 카드와 같게 `rounded-panel border border-border bg-card p-4`, 카드 제목 h2, 값 강조는 `bg-menu-no-son-days/10` 띠. 윤달 카드는 다음 윤달이 지원 연도면 링크, 아니면 글자만. 카드 아래 입춘·설날 앞뒤 문장 한 줄과 신년운세 링크.
  6. 24절기 표(h2): 네이티브 table, 열은 절기 / 날짜(요일) / 시각(KST) 세 개, 24행을 소한부터 동지 순서로. 머리행 `bg-muted text-muted-foreground`, 행 구분 `border-border`, 입춘 행만 `bg-menu-no-son-days/10`. 표 폭 `max-w-2xl` 가운데. 모바일은 접지 않고 그대로 세로로 길게 보여 준다(세 열이 360px 폭에 들어감, 바깥에 `overflow-x-auto` 안전장치). 접으면 "2027 경칩" 같은 검색의 답이 첫 화면에서 숨기 때문.
  7. 다른 연도(h2): 손 없는 날 `year-links.component.tsx`의 마크업과 클래스를 기능 안에 옮겨 쓴다(다른 기능 import 금지). 현재 연도는 `aria-current`.
  8. 관련 링크: 음력 양력 변환기(`/lunar-converter`), 그해 손 없는 날(`/no-son-days/{연도}`). 손 없는 날 연도 화면 아래 링크와 같은 `text-primary` 밑줄 스타일.
  9. 출처·지원 범위: 공용 `DisclaimerNoticeComponent` 아래 `text-sm text-muted-foreground` 두 줄(`/lunar-converter`와 같은 자리 방식).
  10. 안내·FAQ: 공용 `GuideFaqComponent`(heading, body, faqItems).
- 상태 위치: 없음. 모든 값은 빌드 때 계산되는 서버 HTML이다.
- 색: 기존 토큰만(`menu-no-son-days`, `border`, `card`, `muted`, `primary`). 하드코딩 색 없음.

## 사용자 문구 초안 (`{Y}` 연도, 값은 함수로 채움)

- title: `{Y}년 설날·입춘·윤달 - {Y} 24절기 날짜와 시각` (사이트명은 레이아웃 template이 붙인다)
- description: `{Y}년 설날은 {설날 월일 요일}, 입춘은 {입춘 월일 시각}입니다. 윤달이 있는지와 24절기 날짜·시각을 한국천문연구원 자료로 정리했습니다.`
- keywords: `{Y} 설날`, `{Y} 설날 언제`, `{Y} 입춘`, `{Y} 윤달`, `{Y} 24절기`. "음력 달력"은 격자를 빼서 넣지 않는다.
- h1: `{Y}년 설날·입춘·윤달과 24절기` / h1 설명: `{Y}년 설날 날짜, 입춘 시각, 윤달 여부와 24절기 날짜를 한 화면에 정리했습니다.`
- 카드: 설날 `음력 1월 1일 · {월}월 {일}일 {요일}`, 입춘 `{월}월 {일}일 {요일} {시}시 {분}분`, 윤달 없음 `{Y}년에는 윤달이 없습니다. 다음 윤달은 {Y2}년 윤{M}월입니다.`, 윤달 있음 `{Y}년에는 윤{M}월이 있습니다. 그다음 윤달은 {Y2}년 윤{M2}월입니다.`
- 앞뒤 문장: `{Y}년에는 입춘({입춘 월일})이 설날({설날 월일})보다 먼저 옵니다.` / `늦게 옵니다.` / `{Y}년에는 입춘과 설날이 같은 날입니다.` 링크 `띠 기준은 신년운세에서 확인하기`.
- 상단 고지: `절기 시각과 음력 날짜는 한국천문연구원 발표에 따라 바뀔 수 있으니 중요한 일정은 공식 자료로 확인하세요.`
- 출처: `한국천문연구원 자료(공공데이터포털)를 바탕으로 합니다.` 범위: `{첫 해}~{마지막 해}년 달력을 제공합니다.`
- 안내 본문: `설날은 음력 1월 1일을 양력으로 옮긴 날짜입니다. 절기 시각은 한국 표준시 기준이며 분 단위로 적었습니다. 윤달은 음력 연도를 기준으로 표시합니다.`
- FAQ 1: `{Y}년 설날은 언제인가요?` → `{Y}년 설날(음력 1월 1일)은 양력 {월}월 {일}일 {요일}입니다. 설 연휴와 대체공휴일은 정부 발표를 확인하세요.`
- FAQ 2: `{Y}년에 윤달이 있나요?` → 윤달 카드 문장과 같은 문장.
- 금지: 운세·길흉 단정, 윤달에 좋다·나쁘다·해도 된다 식 설명, `좋은 날`·`길일`·`복`·`행운`·`반드시`·`보장`.

## SEO

| URL | title | description | JSON-LD | sitemap 등록 |
|---|---|---|---|---|
| `/calendar/2027`, `/calendar/2028` | 위 초안 | 위 초안 | BreadcrumbList, FAQPage(2문항) | 등록. 목록 밖 연도는 정적 생성도 sitemap도 없음 |

- `buildMetadata`(title, description, pathname `/calendar/{Y}`, keywords, ogImage alt `{Y}년 설날·입춘·24절기`). canonical은 `buildMetadata`가 pathname으로 만든다.
- OG: `og-image.constant.ts`의 `calculator` 그룹 prefixes에 `/calendar`를 추가(추천). `no-son-days` 그룹은 이미지에 "손 없는 날"과 민속 고지가 찍혀 사실 정보 페이지와 어긋난다. calculator 이미지 문구("날짜·나이 계산기")는 고치지 않는다.
- sitemap: `app/sitemap.ts`에 연도 경로 목록(`getSeasonCalendarYearPaths`)을 더한다. 메뉴 항목 경로와 겹치는 2027은 기존 Set이 중복을 없앤다. 우선순위 정규식에 `calendar`가 없어 0.6이 된다(질문 6).
- 메뉴: 새 그룹 없이 "날짜·달력" 그룹의 "이사 날짜" 다음에 항목 추가. label `설날·절기 달력`, colorClass `text-menu-no-son-days` 재사용, 아이콘 `Sunrise`(`menu-icon.constant.ts`에 한 줄 추가), description `연도별 설날 날짜, 입춘 시각, 윤달 유무와 24절기 날짜·시각을 확인.`, example `예: {첫 해}년 설날이 며칠인지, 윤달이 있는지 확인`. href는 목록 첫 해(`/calendar/2027`)로 상수에서 만든다(질문 1). 홈·PC·모바일 메뉴와 `MENU_LABEL_BY_HREF`는 `MENU_LIST`를 읽어 자동 반영되고 홈 그룹 순서 테스트는 그대로 통과한다.

## 보안

- 입력은 URL 연도뿐이고 목록 화이트리스트로만 통과시킨다. 나머지는 404.
- 시크릿·환경변수·브라우저 저장소·API 없음. 문구는 상수를 텍스트로만 그려 XSS 여지 없음. 정적 페이지라 rate limit 불필요.

## 상업적 이용·라이선스

| 자료 | 출처 | 라이선스 | 상업적 이용 |
|---|---|---|---|
| 음력 표·24절기 표(기존) | KASI, 공공데이터포털 | 이용허락 범위 "제한 없음"(포털 표기). 공공누리 유형 미확인 | 기존 기능과 같은 조건. 법률 확인 필요(plan 열린 질문 5와 같은 건) |
| 아이콘 `Sunrise` | lucide-react(기존 의존성) | ISC | 가능 |

- `THIRD_PARTY_NOTICES.md` Fortune 절의 Calendar tables 줄 끝에 한 문장 추가: `The season calendar (/calendar/[year]) reuses the same lunar and solar-term tables and adds no new data source.`
- 개인정보 처리 없음.

## 담당별 작업 순서

- db: 없음. backend: 없음.
- frontend(frontend-dev 한 명이 core → web 순서로 이어서):
  1. core: `season-calendar.constant.ts`, `menu.constant.ts` 항목 추가. web `menu-icon.constant.ts`에 `Sunrise`.
  2. web: 타입·상수·값 함수·SEO 함수 → 컴포넌트 → 페이지 → `sitemap.ts` → `og-image.constant.ts`.
  3. 단위 테스트: `apps/web/unit/season-calendar/season-calendar.test.ts`(AC-3: 2027 설날 2월 7일, 입춘 2월 4일 10:46, 윤달 0, 다음 윤달 2028년 5월, 2028 윤달 5, 목록 밖 null, 목록의 모든 연도가 음력 표와 절기 표 24개를 모두 가짐, sitemap 경로가 목록과 같음), `season-calendar-copy.test.ts`(금지 표현, 고지·출처 원문, AC-6). `apps/web/unit/no-son-days/no-son-days-copy.test.ts`의 그룹 항목 수 7을 8로 고친다(새 항목 문구도 손 없는 날 금지어 검사를 받는다).
  4. 문서: `THIRD_PARTY_NOTICES.md` 한 문장, `docs/fortune/calendar-verification.md` 대조 절.
- QA: `apps/web/e2e/season-calendar.spec.ts`(AC-1 데스크톱·모바일, AC-2).

## calendar-verification.md 대조 절 항목

- 절 제목 "신년 시즌 달력 대조 (2027~2028)". 조회일, 사용 API(음양력 `getLunCalInfo`·`getSolCalInfo`, 특일 `get24DivisionsInfo`), 실행 스크립트와 인자.
- 설날: 2027-02-07, 2028-01-27이 음력 1월 1일인지(양력→음력 방향, 표 생성과 반대 방향). 일반 만세력의 2027-02-06 표기와 다른 이유를 확인한 결과 한 줄.
- 입춘: 2027-02-04 10:46(2041046), 2028-02-04 16:31(2041631)와 API 값.
- 윤달: 2027 없음, 2028 윤5월(`lunLeapmonth` "윤" 응답 확인), 다음 윤달 2031 윤3월.
- 24절기 2년 × 24개 표값과 API 비교 결과(일치·불일치 수). 표 생성과 같은 API라 독립 대조가 아님을 적는다.

## 파일 충돌 위험

- `menu.constant.ts`, `menu-icon.constant.ts`, `app/sitemap.ts`, `og-image.constant.ts`, `THIRD_PARTY_NOTICES.md`: 지금 작업 트리에 커밋 안 된 변경이 있고 신년운세 작업도 같은 파일을 만진다. 기존 줄은 건드리지 않고 항목만 더한다.
- `no-son-days-copy.test.ts`: 항목 수 기대값.

## 사용자 확인 항목

1. 메뉴 href: 안 A(추천) 목록 첫 해 `/calendar/2027`로 고정, 페이지 수 그대로, 2028 시즌엔 목록을 바꿔야 함. 안 B `/calendar` 연도 목록 페이지 추가, 주소는 안정적이나 얇은 페이지가 하나 는다.
2. OG 그룹 `calculator` 추천에 동의하는지(이미지 글자는 "날짜·나이 계산기"로 남음).
3. plan 고지의 "공휴일" 단어를 뺀 상단 고지 문구(공휴일을 1차에서 뺐기 때문).
4. 키워드에서 "음력 달력" 제외.
5. 띠 링크 대상: plan대로 신년운세, 또는 입춘·설날 두 기준을 비교하는 띠 계산기(`/tti-calculator`).
6. sitemap 우선순위: 0.6 유지, 또는 정규식에 `calendar`를 넣어 0.9.
7. KASI 대조: 인증키가 필요해 사용자가 PowerShell 환경변수로 `verify.mjs`를 실행하고 결과를 넘겨줘야 한다. 출시 목표(2027-01-15) 전에 끝내야 한다.
8. 2029년 이후 확장은 절기 표(KASI 제공 범위 2028년까지)를 다시 만들어야 가능하다.
