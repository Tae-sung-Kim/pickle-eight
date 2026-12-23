# 삼재 계산기 설계서
<!-- 길이 상한 150줄. 부산물 문서 금지. -->

입력: `docs/samjae/plan.md` (결정 사항 포함). 규칙: `docs/conventions/` tech-stack, code-style, data-storage, seo.

## 핵심 결정

- 계산 로직은 `apps/web`에 둔다. 쓰는 앱이 웹 하나뿐이다(code-style "새 순수 로직은 쓰는 앱이 둘 이상일 때만 core"). 띠 계산·입춘 시각은 core의 기존 `getTtiKeyByYear`, `getSolarTermTime`을 import해서 쓴다. core에는 경로·메뉴 등록만 추가한다.
- 기준 연도는 서버에서 계산한다. 신년운세는 `FORTUNE_NEW_YEAR_CURRENT_YEAR` 상수를 손으로 바꾸는 방식이지만, plan 결정 2("입춘 기준 자동")와 맞지 않아 따르지 않는다. 대신 "서버 기준 오늘"을 쓰는 기존 패턴인 `/no-son-days`(`revalidate = 3600`)를 따른다.
- 메타데이터는 `export const metadata` 대신 `generateMetadata()`로 만든다. 모듈 상수는 서버 프로세스가 살아 있는 동안 한 번만 평가되어 입춘이 지나도 title 연도가 바뀌지 않을 수 있다. `generateMetadata()`는 재생성할 때마다 다시 계산된다.
- 클라이언트는 기준 연도를 다시 계산하지 않는다. 서버가 계산한 값을 prop으로 받는다. 그래서 hydration 차이가 없고 서버 HTML의 표·FAQ와 결과 영역의 연도가 같다.
- 2029년 이후(입춘 표 없음)에는 입춘을 2월 4일 0시로 근사한다. 코드에 `shortcut:` 주석으로 한계("표 범위 밖, 최대 하루·몇 시간 오차, 표를 2029년 이후로 늘리면 제거")를 적는다. 표 확장은 KASI 수집 스크립트(`scripts/fortune-calendar/`)와 생년월일 지원 범위까지 바뀌는 별도 작업이고, 오차가 생기는 때는 입춘 전후 하루뿐이라 지금은 근사로 충분하다.
- "내 띠 찾기"는 수정 없이 재사용한다. 이미 `onFound(key)` 콜백 prop이 있어 삼재 화면은 그 콜백으로 선택 띠를 바꾸기만 하면 된다. 두 화면이 같이 쓰게 되므로 파일만 `tti/components/`에서 `shared/components/`로 옮긴다(code-style "한 기능의 여러 화면이 쓰면 올린다"). 컴포넌트 이름과 동작은 그대로다.

## 폴더 구조

- `apps/web/src/app/fortune/samjae/page.tsx`: 라우트. 서버 컴포넌트. `revalidate = 3600`, `generateMetadata()`, JSON-LD, 서버 섹션 배치.
- `apps/web/src/features/fortune/samjae/components/`
  - `root.component.tsx`: `FortuneSamjaeComponent`. 클라이언트 경계(`'use client'`). 선택 띠 상태를 가진다.
  - `picker.component.tsx`: `FortuneSamjaePickerComponent`. 12띠 단일 선택(라디오 그룹). props만 받는다.
  - `result.component.tsx`: `FortuneSamjaeResultComponent`. 올해·내년 판정과 3년 구간. props만 받는다.
  - `table.component.tsx`: `FortuneSamjaeTableComponent`. 서버 컴포넌트. 12띠 표. page가 root의 `children`으로 넘기고, root가 감싸는 요소의 `data-tti` 속성만 바꿔 선택 행을 CSS로 강조한다(ui-ux-design 안 A).
  - `guide.component.tsx`: `FortuneSamjaeGuideComponent`. 서버 컴포넌트. 들·눌·날 설명, 입춘 경계 안내(F-5).
- `apps/web/src/features/fortune/utils/fortune-samjae.util.ts`: 계산 함수 전부.
- `apps/web/src/features/fortune/utils/fortune-samjae-seo.util.ts`: 연도를 넣은 title·description·keywords·FAQ 생성(신년운세의 `fortune-new-year-seo.util.ts`와 같은 방식).
- `apps/web/src/features/fortune/constants/fortune-samjae.constant.ts`: 4개 삼재 그룹 표, 화면 문구, 고지 문구, 삼재 전용 금칙어, FAQ 문구 틀(연도 자리표시).
- 이동: `features/fortune/tti/components/finder.component.tsx` → `features/fortune/shared/components/tti-finder.component.tsx`.
- 단위 테스트: `apps/web/unit/fortune/fortune-samjae.test.ts`. E2E(QA): `apps/web/e2e/fortune-samjae.spec.ts`.

## 계산 함수 (확정, `fortune-samjae.util.ts`)

| 함수 | 입력 | 출력 | 규칙 |
|---|---|---|---|
| `getSamjaeStartKey` | 띠 키(`FortuneTtiKeyType`) | 들삼재 해의 띠 키 | 그룹 표: 원숭이·쥐·용 → 호랑이, 호랑이·말·개 → 원숭이, 뱀·닭·소 → 돼지, 돼지·토끼·양 → 뱀. 삼재 해는 시작 띠부터 연속 3개 지지 |
| `getSamjaePhase` | 띠 키, 연도 | `'deul'` / `'nul'` / `'nal'` / `null` | 그 연도의 띠(`getTtiKeyByYear`)가 삼재 해 3개 중 몇 번째인지. 아니면 null |
| `getSamjaeCycle` | 띠 키, 연도 | 들·눌·날 연도 3개 | 그 연도가 삼재 중이면 진행 중인 구간, 아니면 그 뒤 가장 가까운 구간. 어느 연도든 같은 규칙(입춘 표 불필요) |
| `getSamjaeBaseYear` | 현재 시각(`Date`) | 기준 연도(숫자) | KST 날짜(`getKoreaYmd`)와 그해 입춘 시각 비교. 입춘 전이면 전년도. 입춘 당일은 KST 시:분까지 비교. 표가 없는 해는 2월 4일 0시 근사 |
| `buildSamjaeTableRows` | 기준 연도 | 12행(띠, 삼재 해 띠 3개, 기준 연도부터 3년 각각의 단계, 그 띠의 `getSamjaeCycle` 연도) | 띠 순서는 `FORTUNE_ZODIAC` 순 |

- 단계 표시 이름(들삼재·눌삼재·날삼재)은 constant에 두고 함수는 키만 돌려준다.
- 출생 연도 → 띠 변환은 새로 만들지 않는다. 생년월일 입력은 기존 찾기(`determineFortuneTti`, `resolveFortuneTtiWithTime`)가 처리한다.

## 데이터 저장 위치

| 데이터 | 위치 | 이유 |
|---|---|---|
| 삼재 그룹 표, 문구, FAQ 틀, 금칙어 | 코드 상수 | 모두에게 같고 바뀌지 않는다 |
| 입춘 시각 | 코드 상수(기존 `FORTUNE_SOLAR_TERM_TABLE`) | 기존 자료 재사용 |
| 선택한 띠 | React 상태(메모리) | plan "저장하지 않는다". 새로고침하면 사라져도 된다 |
| 생년월일·시각 입력 | 기존 찾기의 메모리 상태 | 기존 방식 그대로. 저장·전송·URL 없음 |
| 운세 이용 동의 | sessionStorage(기존 `FORTUNE_CONSENT_*`) | 대안 1-A일 때만. 새 키 없음 |

## API 계약

없음.

## DB 스키마

없음.

## 프론트 구조

- 페이지: `/fortune/samjae` 서버 컴포넌트. 기준 연도를 한 번 계산해 하위에 넘긴다. 운세 동의 provider는 기존 `app/fortune/layout.tsx`가 이미 감싼다.
- 컴포넌트 트리(위에서 아래 순서):
  - `JsonLdComponent`(Breadcrumb + FAQ)
  - `TitleWrapperComponent`(h1 하나) + `DisclaimerNoticeComponent`(`FORTUNE_DISCLAIMER_TEXT`) + 삼재 고지 문구("재미로 보는 전통 풍속입니다", "결과는 실제 일을 보장하지 않습니다") + `NoscriptNoticeComponent`
  - `FortuneSamjaeComponent`(클라이언트, prop: 기준 연도)
    - `FortuneSamjaePickerComponent`(선택 띠, `onSelect`)
    - `FortuneSamjaeResultComponent`(선택 띠, 기준 연도). 띠가 없으면 결과를 비우고 띠 선택 안내 한 줄
    - 띠 찾기 면: `FortuneTtiFinderComponent`(`todayKey`는 기존 `useKoreaDateKey`, `onFound`는 선택 띠 변경). 동의 처리는 대안 1
  - `FortuneSamjaeTableComponent`(서버, 기준 연도)
  - `FortuneSamjaeGuideComponent`(서버)
  - 내부 링크: 기존 `FortuneNewYearLinkComponent`, `/fortune/tti` 링크(`FORTUNE_ROUTES.tti`)
  - `FaqComponent`(서버, 연도를 넣은 FAQ)
- 상태 위치: 선택 띠 하나만 root의 `useState`. 올해·내년 단계와 3년 구간은 계산값이라 상태로 만들지 않는다. 찾기 면이 띠를 찾으면 같은 상태를 바꾸므로 칩 선택과 결과가 함께 바뀐다.
- 표·FAQ·가이드·고지는 서버 HTML에 들어간다(AC-9). 결과 영역만 클라이언트에서 그린다.

## SEO

| URL | title | description | JSON-LD | sitemap 등록 |
|---|---|---|---|---|
| `/fortune/samjae` | `{Y+1} 삼재 띠 - 들삼재·눌삼재·날삼재 삼재 계산기` | `{Y}년과 {Y+1}년에 삼재인 띠와 들삼재·눌삼재·날삼재 3년 구간을 띠만 골라 바로 확인합니다. 12띠별 삼재 연도 표와 입춘 기준 안내를 함께 봅니다. 재미로 보는 전통 풍속입니다.` | BreadcrumbList(사이트 → 운세 → 삼재 계산기), FAQPage | 예. `MENU_LIST` 운세 그룹, `comingSoon` 없음 |

- `{Y}`는 서버가 계산한 기준 연도. keywords: `{Y+1} 삼재`, `삼재 띠`, `들삼재 눌삼재 날삼재`, `삼재 계산기`, `삼재`. "사주"는 title·description·keywords·OG alt에 쓰지 않는다.
- `buildMetadata()`에 `pathname: FORTUNE_ROUTES.samjae`, `ogImage: { alt }`를 넘긴다. OG 그룹은 기존 `/fortune` 접두사가 잡으므로 `og-image.constant.ts`는 고치지 않는다.
- h1: "삼재 계산기". h1 아래 설명 줄에 `{Y}`·`{Y+1}`을 넣는다.
- FAQ 초안 4개: "{Y+1}년에 삼재인 띠는?", "내 띠는 몇 년에 삼재인가요?", "들삼재·눌삼재·날삼재는 각각 몇 년 차인가요?", "띠는 입춘과 설날 중 무엇으로 나누나요?". 답은 계산 함수로 만든 값을 넣는다.
- 메뉴 항목 label은 연도 없이 "삼재 계산기"(메뉴 상수는 빌드 시점 고정이라 연도를 넣지 않는다).

## 보안

- 시크릿·환경변수 없음. `NEXT_PUBLIC_` 추가 없음.
- 서버로 보내는 입력 없음, API 호출 없음(AC-11). 띠 선택은 고정 12개 값이라 별도 검증이 필요 없다. 생년월일 검증은 기존 폼(`react-hook-form`+`zod`)이 한다.
- XSS: 사용자 입력을 HTML로 넣지 않는다. JSON-LD는 기존 `JsonLdComponent`만 쓴다.
- rate limit: 대상 API가 없어 해당 없음. 브라우저 저장소에 새로 넣는 값 없음.

## 상업적 이용·라이선스

| 자료 | 출처 | 라이선스 | 상업적 이용 |
|---|---|---|---|
| 삼재 규칙(띠 그룹, 들·눌·날) | 민간 전통 풍속(공유 지식) | 저작권 대상 아님 | 가능. 문구는 직접 쓴다 |
| 입춘 시각 표 | 기존 `FORTUNE_SOLAR_TERM_TABLE`(한국천문연구원 공공데이터, 이미 사용 중) | 기존 고지 유지 | 가능(기존 판단 그대로) |
| 새 라이브러리·폰트·이미지 | 없음 | - | - |

- 개인정보 처리 없음. 광고 노출은 신년운세와 같은 기준. 부적·굿·상담·액막이·공포 유도 문구 금지는 단위 테스트로 검사한다(기존 `FORTUNE_FORBIDDEN_TERMS` + 삼재 전용 금칙어).

## 대안 (PM 선택)

결정(2026-12-23 사용자 승인): 대안 1은 A, 대안 2는 A.

1. 띠 찾기 면의 운세 이용 동의
   - A(추천): 찾기 면만 기존 `FortuneConsentGateComponent`로 감싼다. 12띠 칩·결과·표는 동의 없이 쓴다. 장점: 생년월일 입력에 대한 기존 정책(띠별 운세와 같음)을 그대로 지킨다. 단점: 찾기를 쓰려면 동의 화면을 한 번 거친다.
   - B: 동의 없이 찾기를 바로 쓴다. 장점: 흐름이 짧다. 단점: 같은 생년월일 입력인데 페이지마다 동의 기준이 달라진다. 법률 확인 필요.
2. 찾기 파일 위치
   - A(추천): `shared/components/tti-finder.component.tsx`로 옮기고 띠 운세 panel의 import 한 줄만 바꾼다. 장점: code-style 위치 규칙에 맞다. 단점: 기존 파일 이동이 생긴다.
   - B: `tti/components/`에 두고 삼재 화면이 그대로 import한다. 장점: 이동 없음. 단점: 화면이 다른 화면 폴더를 import해 위치 규칙과 어긋난다.

## 담당별 작업 순서

- db: 없음.
- backend(계산·상수, backend-dev):
  1. core `fortune-route.constant.ts`에 `samjae: '/fortune/samjae'` 추가, core `menu.constant.ts` 운세 그룹에 항목 추가(label·description·example 문구는 constant).
  2. `fortune-samjae.constant.ts`, `fortune-samjae.util.ts`, `fortune-samjae-seo.util.ts` 작성.
  3. `unit/fortune/fortune-samjae.test.ts`: AC-3(12띠 그룹, 2027 돼지·토끼·양 날삼재, 2028 호랑이·말·개 들삼재), AC-4(구간 순서), AC-5(기존 `determineFortuneTti`·`getSeollalTti`로 입춘 전후와 설·입춘 순서가 바뀌는 해), AC-6(2027-02-03 → 2026, 2027-02-05 → 2027, 2029년 이후 근사 경로), AC-7(문구 금칙어 0건, 고지 두 문장 포함), "사주" 미포함 검사.
- frontend(frontend-dev, backend 2번 이후):
  1. 찾기 파일 이동(대안 2) 후 띠 운세 panel import 수정. 띠 운세 화면 동작은 바꾸지 않는다.
  2. samjae 컴포넌트 5개와 `page.tsx` 작성. `ui-ux-design.md` 기준.
- README: 새 환경변수·API·테이블이 없어 갱신 없음. 라이선스 문서 갱신 없음.

## 파일 충돌 위험

- `packages/core/src/menu/menu.constant.ts`, `packages/core/src/fortune/constants/fortune-route.constant.ts`: 다른 메뉴 작업과 동시에 고치면 충돌. backend 한 명만 고친다.
- `apps/web/src/features/fortune/tti/components/panel.component.tsx`: 찾기 이동 때 import 한 줄. 띠 운세 작업과 겹치지 않게 한다.
- `apps/web/src/features/fortune/utils/`, `constants/`: 새 파일만 추가하므로 충돌 낮음. 기존 `fortune-seo.constant.ts`, `fortune-faq.constant.ts`는 고치지 않는다.

## 작업 순서

1. DB: 없음.
2. 백엔드성 로직: 경로·메뉴 → 상수 → 계산 util → SEO util → 단위 테스트 통과.
3. 프론트: 찾기 파일 이동 → 클라이언트 root·picker·result → 서버 table·guide → page(메타데이터, JSON-LD, 링크, FAQ).
4. 검증: `pnpm test`, `pnpm typecheck`, `pnpm lint`, 이후 QA E2E(AC-1, AC-2).
