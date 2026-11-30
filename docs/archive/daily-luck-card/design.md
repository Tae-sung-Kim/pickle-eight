# 오늘의 운빨 한 장 카드 설계서
<!-- 길이 상한 150줄. 부산물 문서 금지. -->

입력: `docs/daily-luck-card/plan.md`(확정 결정 1~7). 규칙: `docs/conventions/tech-stack.md`, `code-style.md`, `data-storage.md`, `seo.md`.

## 결정 (PM 선택 필요는 표시)

- D1 기능 간 import (선택 필요). code-style은 `features/<기능>`이 다른 기능을 import하지 못하게 한다. 값 계산을 복사하지 않으려면 네 기능을 한곳에서 불러야 한다.
  - A(권장): `features/daily-luck`을 "조합 기능" 예외로 둔다. 다른 기능의 utils·constants·types·services·hooks와 운세 동의 provider·게이트만 import하고, 다른 기능의 화면 컴포넌트(root·panel·list)는 import하지 않는다. `code-style.md` 아키텍처 절에 예외 한 줄을 추가한다(사용자 승인 필요). 장점: 구조가 기존과 같다. 단점: 규칙 문서 변경.
  - B: 규칙은 그대로 두고 조합 코드를 앱 계층 `src/app/daily-luck/_components/`에 둔다. 장점: 규칙 문서 변경 없음. 단점: "라우트는 얇게" 원칙을 어기고 단위 테스트가 app 경로를 import한다.
- D2 손 없는 날 계산 위치 (선택 필요).
  - A(권장): 클라이언트에서 다른 블록과 같은 날짜 키로 계산한다. 근거: 서버 계산은 revalidate 캐시 때문에 자정 직후 최대 1시간 어제 값이 남아 AC-3과 블록 간 날짜가 어긋날 수 있다.
  - B: 서버에서 계산(`/no-son-days`처럼 revalidate 3600). 값이 HTML에 들어가지만 자정 경계가 어긋난다.
- D3 끼니: B안(점심 고정)으로 확정한다. 근거: A안(시각대별)은 같은 날에도 시각에 따라 후보가 바뀌어 AC-3·AC-4("같은 날 같은 값", "날짜만으로 정한다")와 충돌한다.
- D4 공유 카드의 운세 칸 (선택 필요).
  - A(권장): 필수 칸은 타로 하나다. 띠·별자리 미선택이거나 동의 전이면 운세 칸을 빼고 공유한다. 근거: plan F-3의 공유 조건은 "타로를 뽑은 뒤"뿐이다.
  - B: 운세 동의와 선택까지 끝나야 공유한다. 카드가 늘 꽉 차지만 동의하지 않는 사용자는 공유를 못 한다.
- D5 FAQ (선택 필요).
  - A(권장): FAQ 없이 서버 HTML의 "값 기준 안내" 문단으로 plan "페이지가 답할 질문"에 답한다. JSON-LD는 BreadcrumbList만.
  - B: FAQ 3~4개와 `jsonLdFaq`. 검색 노출이 늘지만 plan 기능 목록에 없는 상수가 생긴다.
- D6 운세 seed: `/fortune/tti`, `/fortune/star-sign`과 같은 날 같은 선택이면 같은 결과여야 한다. 지금 seed 문자열 틀은 tti·star-sign list 컴포넌트 안의 비공개 값이다. `fortune-seed.util.ts`에 띠·별자리 seed 문자열을 만드는 함수 2개를 export로 옮기고, 두 list 컴포넌트와 daily-luck이 같이 쓴다. 문자열이 같으므로 기존 결과는 바뀌지 않는다.
- D7 행운 색·숫자: 새로 만들지 않고 `buildFortuneReading` 결과의 `lucky.color`, `lucky.numbers`를 쓴다. 기존 표에서 숫자는 1~2개이고 모두 1~10이다(`FORTUNE_LUCKY_NUMBER_MIN/MAX`). 방향·오행은 카드에 넣지 않는다. 로또 고지·링크가 붙는 `FortuneLuckyComponent`는 쓰지 않는다.

## 폴더 구조

```
src/app/daily-luck/
  layout.tsx        FortuneConsentProvider로 감싼다(기존 /fortune 레이아웃과 같은 방식)
  page.tsx          서버. 메타데이터, JSON-LD, H1, 서버 HTML 문단, root 렌더링
src/features/daily-luck/
  constants/daily-luck.constant.ts   경로, 화면 문구, 고지 한 줄, 공유 대상·카드 문구, 메뉴 seed 접두사
  types/daily-luck.type.ts           선택값, 블록 값 묶음, 공유 카드 본문 타입
  utils/daily-luck.util.ts           날짜 키(+선택값)로 블록 값을 만드는 순수 함수
  card/components/                   root, 블록 4개, 띠·별자리 선택, 공유, 공유 카드 본문
unit/daily-luck/                     daily-luck.test.ts, daily-luck-copy.test.ts
e2e/daily-luck.spec.ts
```

재사용(복사 금지): `getKoreaDateKey`·`toDateKey`(`lib/date`), `useKoreaDateKey`·`parseDateKey`·`buildFortuneReading`·`hashFortuneSeed`·`createFortuneRng`·운세 풀·`FORTUNE_ZODIAC`·`FORTUNE_STAR_SIGNS`·동의 provider·게이트(fortune), `readTarotDailyCard`·`getTarotCardById`·`getTarotFirstSentence`(tarot), `getNoSonDayInfo`(no-son-days), `MEAL_MENUS`·`filterMealMenus`·`pickMealMenu`(meal), `useShare`·`SharePanelComponent`·`ShareCardHostComponent`·`ShareCardFrameComponent`·`toShareCardKey`(공용 share). 새로 만드는 것은 조합 함수, 화면 컴포넌트, 문구 상수뿐이다.

## 블록별 데이터 흐름

- 날짜 기준: root가 `useKoreaDateKey`로 한국 시간 날짜 키 하나를 얻는다(마운트 전 null, 1분 간격·탭 복귀 시 재계산). 모든 블록이 이 값 하나만 쓴다. null이면 값 칸은 자리 표시만 그린다.
- 손 없는 날: 날짜 키 → `parseDateKey` → `getNoSonDayInfo`. null(2026~2049 밖)이면 칸을 숨긴다. 보여 줄 값은 손 없는 날 여부와 음력 날짜.
- 타로: 마운트 후 `readTarotDailyCard(날짜 키)`로 기존 키를 읽기만 한다. 쓰기·자동 뽑기 없음. null이면 `/tarot/daily` 뽑기 링크 한 줄. 있으면 카드 이름, 정·역방향, 요약 첫 문장(`getTarotFirstSentence`).
- 운세: 띠 또는 별자리 선택(상수 키 24개 중 하나, root의 useState, 저장 없음). 선택 전에는 입력 안내만. 선택 후 `FortuneConsentGateComponent` 안에서만 결과를 그린다. 결과는 D6 seed로 `buildFortuneReading`을 호출한 값 중 선택 이름, 총운 요약, 행운 색·숫자. 자세히 보기 링크는 `/fortune/tti` 또는 `/fortune/star-sign`.
- 메뉴: 점심 목록(`MEAL_MENUS.lunch`)을 기본 필터(카테고리 선택 없음, 국물 전체)로 거른 뒤 `pickMealMenu`에 seed 난수를 넣어 1개를 고른다. seed 문자열은 `daily-luck-v1|meal|lunch|{날짜 키}`로 확정한다. 난수는 `createFortuneRng(hashFortuneSeed(seed))` 값에 최대값을 곱해 내림한 정수다. 돌림판의 `secureRandomInt`는 쓰지 않는다. 후보가 없으면 칸을 숨기고 돌림판 링크(`/meal`)는 남긴다. 안내 한 줄은 새 상수다.
- 계산 값은 상태로 두지 않고 렌더링 중(useMemo) 계산한다. 상태는 선택값과 복원한 타로 카드 두 개뿐이다.

## 데이터 저장 위치

| 데이터 | 위치 | 이유 |
|---|---|---|
| 화면 문구, 고지 한 줄, 공유 문구, seed 접두사 | 코드 상수 | 모두에게 같고 자주 안 바뀐다 |
| 띠·별자리 선택값 | 저장 안 함(React 상태) | 확정 결정 1, AC-8 |
| 운세 이용 동의 | 기존 sessionStorage 키(운세 범위) 재사용 | 새 키 금지(AC-8). /fortune과 동의를 같이 쓴다 |
| 오늘의 타로 카드 | 기존 localStorage 키 읽기만 | 확정 결정 2. 쓰기는 /tarot/daily만 한다 |
| 운세·행운·손 없는 날·메뉴 값 | 저장 안 함 | 날짜 키로 매번 같은 값이 나온다 |
| 공유 이미지 | 브라우저 메모리(Blob) | 서버에 보내거나 기록하지 않는다 |

## API 계약

없음.

## DB 스키마

없음.

## 프론트 구조

- 페이지: `page.tsx`는 서버 컴포넌트. `layout.tsx`는 서버 컴포넌트이고 클라이언트 provider만 감싼다. root부터 클라이언트.
- 서버 HTML에 두는 것: H1 "오늘의 운빨 카드", 소개 문장, 블록 이름 4개, 블록별 값 기준 안내(한국 시간 날짜, 띠·별자리와 날짜, 당일 뽑은 타로, 음력 표, 날짜 고정 점심 후보), 각 원래 화면 링크, 카드 고지 한 줄.
- 서버 HTML에 두지 않는 것: 운세 요약과 행운 색·숫자(fortune/plan.md D3, 게이트 뒤), 타로 카드, 메뉴 후보, 손 없는 날 값(D2 A안).
- 컴포넌트 트리: `DailyLuckCardComponent`(root, 'use client') 아래에 손 없는 날 블록, 타로 블록, 운세 블록(선택 입력 → 동의 게이트 → 결과), 메뉴 블록, 공유(`DailyLuckCardShareComponent`: 공유 패널 + 화면 밖 카드 호스트 > 공통 카드 틀 > 카드 본문). 하위는 props만 받는다.
- 상태 위치: 날짜 키(훅), 선택값·타로 카드(root useState), 동의 상태(layout의 provider), 공유 진행 상태(`useShare`).

## 공유 카드

- 틀: `ShareCardFrameComponent` 재사용. 기능명 "오늘의 운빨 카드", 경로 `/daily-luck`, 고지는 확정 결정 6 문장, accent는 기존 `lucky`(새 색 토큰 없음).
- 본문: 날짜, 타로(이름·방향·첫 문장), 운세 칸(D4에 따라 동의·선택 후에만: 선택 이름·요약·색·숫자), 손 없는 날 여부(범위 안일 때), 메뉴 후보(있을 때). 생년월일·이름·질문·로또 번호·광고·링크·QR 없음.
- 공유 숨김: 타로가 없거나 날짜 키가 null이면 `useShare`에 카드 키 null을 넘겨 공유 패널을 그리지 않는다. 운세 칸이 바뀌면 카드 키가 바뀌어 이미지를 다시 만든다.
- 캡처 제외: 캡처는 화면 밖 카드 호스트만 대상이고, 카드 호스트 안에는 버튼·링크·광고를 넣지 않는다(카드 틀 규칙). 공유 문구(title·text·fileName)는 상수만 쓴다. 실패 안내·빈 이미지 차단·인앱 안내는 `useShare`와 `src/lib/share*` 기존 동작 그대로.

## SEO

| URL | title | description | JSON-LD | sitemap 등록 |
|---|---|---|---|---|
| `/daily-luck` | 오늘의 운빨 카드 - 운세·타로·손 없는 날·메뉴 한 장 | 오늘의 운세 요약, 오늘의 타로 한 장, 손없는날 여부, 행운 색·숫자, 오늘 뭐 먹지 점심 후보를 한국 시간 기준 한 장 카드로 보고 이미지로 저장해 보세요. | BreadcrumbList(홈 > 오늘의 운빨 카드). D5 B안이면 FAQPage 추가 | `sitemap.ts`에 별도 경로로 추가. `MENU_LIST`에는 넣지 않는다(헤더 제외, 확정 결정 4) |

- `buildMetadata()`: pathname `/daily-luck`, keywords는 plan 키워드 5개, `ogImage: { alt, tag: '오늘의 운빨 카드' }`(`MENU_LIST`에 없어 tag를 꼭 넘긴다).
- `sitemap.ts`: 경로 배열 하나 추가, 우선순위 정규식에 `daily-luck` 추가(0.9).
- 홈: `home.constant.ts`에 링크 문구 상수(라벨, 설명 한 줄)를 추가하고 `src/app/page.tsx` 히어로 아래에 링크 1개를 둔다. 홈 ItemList JSON-LD는 `MENU_LIST` 기반 그대로 둔다.

## 보안

- RLS·시크릿: 해당 없음. 새 환경변수 없음(`NEXT_PUBLIC_SITE_ENG_NAME`은 타로 키에서 이미 쓴다).
- 입력 검증: 선택값은 `FORTUNE_ZODIAC`·`FORTUNE_STAR_SIGNS` 키 목록에 있는 값만 받는다. 저장소에서 읽은 타로 값은 기존 `readTarotDailyCard` 검증을 그대로 쓴다.
- XSS: 사용자 자유 입력이 없다. `dangerouslySetInnerHTML`은 기존 JSON-LD 컴포넌트 외에 쓰지 않는다.
- 남용 방지: 서버 호출이 없어 rate limit 해당 없음.
- 브라우저 저장소: 새 키 없음. 생년월일·선택값을 넣지 않는다.

## 상업적 이용·라이선스

| 자료 | 출처 | 라이선스 | 상업적 이용 |
|---|---|---|---|
| 운세 풀·행운 표·타로 카드 문구·메뉴 목록 | 서비스 자체 작성(기존) | 자체 | 가능 |
| 음력 변환 표 | 기존 `lib/lunar-calendar` | 기존 고지 그대로 | 기존 판단 유지 |
| html-to-image | 기존 의존성 | MIT | 가능 |
| 새 라이브러리·글꼴·이미지 | 없음 | - | - |

- 개인정보: 새 수집·저장 없음. 방침 문단 추가 불필요(plan 판단 유지). 법률 확인 필요: 점술·운세 광고 심사 기준(TODO 10번)은 배포 전 PM이 확인한다. 고지 문구는 운영자 위험 수용(plan).

## 테스트 층

| AC | 층 | 파일 |
|---|---|---|
| AC-1, AC-2 | E2E | `e2e/daily-luck.spec.ts`(desktop 프로젝트, 320px 검사는 같은 spec에서 viewport 변경) |
| AC-3, AC-4, AC-5(숫자 1~10) | 단위 | `unit/daily-luck/daily-luck.test.ts`: KST 자정 전후 날짜 키, 같은 날 동일 값, 메뉴가 날짜만으로 정해지고 `secureRandomInt`를 부르지 않음, 24개 선택 × 여러 날 숫자 범위, daily-luck 운세 결과가 기존 seed 함수 결과와 같음 |
| AC-5(문구) | 단위 | `unit/daily-luck/daily-luck-copy.test.ts`: daily-luck 상수 전부를 meal·fortune·tarot·no-son-days 금지어·패턴으로 검사. 메뉴 이름은 기존 `unit/meal/meal-copy.test.ts`가 이미 검사. 홈 링크 문구는 `unit/home/home-copy.test.ts`에 등록 |
| AC-6, AC-7, AC-8, AC-9 | 정적 | 공유 카드 본문 필드, `features/daily-luck`의 setItem 사용 0건, `buildMetadata` 사용, sitemap·홈 링크 등록과 `MENU_LIST` 미변경, `docs/TODO.md` 배포 항목 |

## 담당별 작업 순서

- db: 없음
- backend: 없음
- frontend: T1 → T2 → T3 → T4 (T4는 T2 이후 T3과 동시 가능)

## 파일 충돌 위험

- `src/features/fortune/utils/fortune-seed.util.ts`, `fortune/tti/components/list.component.tsx`, `fortune/star-sign/components/list.component.tsx`(D6 seed 함수 이동)
- `src/app/sitemap.ts`, `src/app/page.tsx`, `src/constants/home.constant.ts`, `unit/home/home-copy.test.ts`
- `docs/conventions/code-style.md`(D1 A안, 사용자 승인 후), `docs/TODO.md`

## 작업 순서

티켓 4개라 dev-lead를 생략한다. DB·백엔드 작업은 없다.
1. T1 운세 seed 공개: D6. 기존 fortune 단위 테스트가 그대로 통과해야 한다.
2. T2 조합 함수·상수·타입과 단위 테스트 2개(AC-3·4·5).
3. T3 라우트(layout·page)와 화면·공유 컴포넌트, E2E spec(AC-1·2). D1·D2·D4·D5 선택 결과를 따른다.
4. T4 sitemap, 홈 링크 상수·링크, home-copy 테스트 등록, `docs/TODO.md` 배포 항목.

## plan 보완 필요

- 길이: plan.md는 현재 82줄로 상한 80줄을 넘는다.
- AC-1: 대표 흐름에서 "이미지 저장"을 누르려면 타로를 먼저 뽑아야 한다(AC-2와 확정 결정 2). "타로를 뽑은 상태에서"를 전제로 적어야 한다.
- AC-7: 지금 공유는 화면 밖 카드 호스트만 캡처하고, 코드에 캡처 제외 표시를 쓰는 곳이 없다. 버튼·광고는 원래 캡처 대상이 아니다. "카드 호스트 안에 버튼·링크·광고가 없다"로 바꾸기를 권장한다(전역 광고 슬롯은 건드리지 않는다).
- 공유 조건: 운세 칸이 비었을 때 공유 여부(D4)를 plan에 적어야 한다.
- 끼니: 확정 결정 3의 A/B 제안은 D3에 따라 B안으로 적어야 한다.
- 행운 숫자: 기존 행운 표는 숫자를 1~2개 낸다. "숫자 1~10"을 "1~10 사이 숫자 1~2개"로 적어야 한다.
- 약관: `/terms`는 서비스별 조항(11번 손 없는 날)을 두고 있다. 새 조항 추가 여부를 PM이 정해야 한다(설계에는 넣지 않았다).
