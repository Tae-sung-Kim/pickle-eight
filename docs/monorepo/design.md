# 모노레포 전환 설계서
<!-- 길이 상한 150줄. 부산물 문서 금지. -->

> 2026-12-02 결정: 토스 앱은 하지 않는다(사업자·과세 부담 대비 수익이 불확실). `apps/toss`는 지금 골격만 있는 자리표시 앱이고, 나중에 정말 필요하면 토스 대신 다른 용도의 앱으로 대체해 쓴다. 모노레포 구성(`apps/web`, `packages/core`)은 그대로 유지한다. 수익은 웹 광고(AdFit) 방향으로 간다.

입력: `docs/monorepo/plan.md`, `docs/toss-app/plan.md`(core 사용 방식), `docs/research/app-in-toss.md` 1·5절

## 결정 사항 (2026-12-01 사용자: "추천대로", 작업은 다음 날 시작)

- 확정(추천안): core는 소스 직접 사용(`transpilePackages`), `MENU_LIST` 통째로 core, 단위 테스트는 `apps/web/unit` 유지, 패키지 이름 `@pickle-eight/web`·`toss`·`core`와 core 내부 `#core/*`, 2단계 전에 미커밋 변경을 먼저 커밋, 규칙 문서의 `src/` 경로는 7단계에서 고침.
- 시작 전 확인(추천안이 없어 미정): Vercel 현재 값(root directory, build·install command, "Root Directory 밖 파일 포함", Node·pnpm), root directory 전환 시점(2단계 main 머지에 맞출지, 임시 프로젝트로 프리뷰 먼저 볼지), Ignored Build Step 사용 여부.
- Vercel 결정(2026-12-02 사용자: "추천대로"): 작업은 별도 브랜치에서 한다. 임시 Vercel 프로젝트(root directory `apps/web`, "Root Directory 밖 파일 포함" 켬)로 프리뷰를 먼저 확인한 뒤, 통과하면 운영 프로젝트의 root directory를 `apps/web`으로 바꾸고 main에 머지한다. Ignored Build Step은 쓰지 않는다. build·install command는 덮어쓰지 않는다(기본값). Node 24·pnpm은 `package.json` 기준.
- dev-lead는 생략 가능(단계마다 별도 승인). 코드는 아직 한 줄도 옮기지 않았다.

## 폴더 구조

```
pnpm-workspace.yaml        # 기존 allowBuilds 유지 + packages: apps/*, packages/*
package.json               # 이름 pickle-eight, packageManager·engines, 위임 스크립트, biome만
biome.json  .nvmrc  .githooks/  .claude/  docs/  scripts/  supabase/  README.md  COMPLIANCE.md
apps/web/                  # @pickle-eight/web. 지금 루트의 Next 앱 전체
  src/ public/ unit/ e2e/
  package.json next.config.ts tsconfig.json postcss.config.mjs components.json
  next-env.d.ts vitest.config.mts playwright.config.ts vercel.json .env.example (.env.local)
apps/toss/                 # @pickle-eight/toss. 이번에는 골격만
  package.json tsconfig.json src/config/menu-exposure.constant.ts
packages/core/             # @pickle-eight/core. React·Next 없는 순수 TS
  package.json tsconfig.json
  src/shared/lib/   date.ts random.ts lunar-calendar.ts
  src/shared/constants/  lunar-table.constant.ts copy-rule-common.constant.ts
  src/shared/types/  calendar.type.ts
  src/meal/{constants,types,utils}/
  src/fortune/{constants(calendar/, pools/ 포함),types,utils}/
  src/menu/  menu.constant.ts menu.type.ts menu-exposure.util.ts
```

- core 안 import 방향: `shared` → `meal`·`fortune` → `menu`. 기능끼리는 import하지 않는다. `menu`는 core의 최상위라 아무도 import하지 않는다(code-style의 앱 계층과 같은 위치).
- 이 방향으로 plan의 "`menu.constant.ts` → `features/fortune/constants` 의존"을 끊는다. 메뉴와 궁합 메뉴 문구·경로가 모두 core 안으로 들어가 공용→기능 역방향 import가 사라진다.

## core와 web 분리 기준 (실제 폴더 확인 결과)

| 현재 위치 | 이동 | 근거 |
|---|---|---|
| `src/lib/date.ts`, `random.ts`, `lunar-calendar.ts` | core `shared/lib` | 운세·식사 로직이 의존. React·window 참조 없음(`random`은 `globalThis.crypto`) |
| `src/constants/lunar-table`, `copy-rule-common`, `src/types/calendar.type` | core `shared` | 위 모듈과 식사 금칙 규칙이 의존 |
| `src/features/meal/{constants,types,utils}` | core `meal` | 메뉴 목록, 뽑기(`meal-pick`), 날씨 가중치, 고지 문구 |
| 위 중 `meal-seo`, `meal-share`, `meal-faq` 상수와 `meal-share` util | web 유지 | SEO·공유는 웹 전용. 이동 대상이 이들을 import하지 않음(확인함) |
| `src/features/fortune/{constants,types,utils}` | core `fortune` | 계산·읽기·고지·금칙 문구, `calendar/`, `pools/` 포함 |
| 위 중 `*-seo`, `*-share`, `*-faq` 상수와 `*-share` util | web 유지 | 같은 이유. `*-route` 상수는 메뉴가 쓰므로 core |
| `src/constants/menu.constant.ts`, `menu.type`의 `MenuItemType`·`MenuGroupType`·`MenuSectionKeyType` | core `menu` | 메뉴 라벨·설명·예시. lucide·React import 없음 |
| `menu.type`의 `FeatureItemType`, `menu-icon`, `theme`, `home`, `seo-keywords`, `share`, `crisis-*`, `result-next-links` 상수 | web 유지 | lucide·Tailwind·사이트 메타·웹 화면 전용 |
| `features/*/hooks`, `services`, `queries`, 모든 컴포넌트, `features/ad`, 다른 기능 전부 | web 유지 | React·브라우저 API·axios·Supabase. 광고(AdFit)는 core 금지 |
| `src/app/**`(API 라우트 포함), `providers`, `stores`, `styles`, `components` | web 유지 | Next 라우트와 UI |

- 이동 대상끼리만 import하는지 `Grep`으로 확인했다. 이동 대상이 hooks·services·컴포넌트·`@/types/share.type`을 import하는 곳은 위 제외 파일뿐이다.
- 웹 쪽 영향: `@/features/(fortune|meal)/(utils|constants|types)/`를 쓰는 곳이 `src`·`unit`·`e2e`·`scripts`에 약 236개 파일이다. 경로 문자열 치환으로 바꾼다(로직 변경 없음).

## 대안과 추천

1. core 사용 방식
   - A(추천) 소스 직접 사용: core는 TS 원본을 내보내고 web은 Next `transpilePackages`, toss는 번들러가 직접 컴파일한다. 빌드 순서·watch가 없고 새 도구가 필요 없다. 단점: 각 앱이 core를 자기 설정으로 컴파일하므로 core는 두 앱 모두에서 되는 문법만 쓴다.
   - B 빌드 후 사용: core를 `tsc`나 번들러로 `dist`에 빌드한다. 앱 독립성은 높지만 빌드 순서, watch, 산출물 관리가 생기고 Vercel 빌드도 core 빌드를 먼저 해야 한다.
2. import 경로
   - web·toss·unit·e2e는 `@pickle-eight/core/<영역>/<폴더>/<파일>`로 import한다. core `package.json`의 `exports`가 `./*`를 `./src/*.ts`로 연결한다.
   - core 내부는 `@/` 대신 core `package.json`의 `imports` 필드로 `#core/*`를 `./src/*`에 연결해 쓴다(TS bundler 해석, Vite, Turbopack 모두 지원). 대안은 상대 경로인데 code-style의 별칭 원칙과 맞지 않아 추천하지 않는다.
3. 메뉴 데이터 분리
   - A(추천) `MENU_LIST`를 그대로 core로 옮긴다. `icon`(아이콘 이름 문자열)과 `colorClass`(클래스 문자열)는 데이터일 뿐 lucide·Tailwind를 import하지 않아 AC-2를 지킨다. 토스는 이 두 필드를 무시한다. 변경은 import 경로 치환뿐이다.
   - B 문구만 core(`MENU_TEXTS`)에 두고 web이 href·아이콘·색을 합쳐 `MENU_LIST`를 다시 만든다. 경계는 깔끔하지만 `MENU_LIST` 정의를 새로 짜야 해서 홈 문구 테스트와 어긋날 위험이 있다.
4. 단위 테스트 위치
   - 추천: `unit/`을 통째로 `apps/web/unit`으로 옮기고 core 로직 테스트도 그대로 둔다(기존 테스트 무변경). 대안은 core 테스트를 `packages/core/unit`으로 분리하는 것인데 core에 vitest 설정이 하나 더 생긴다. 토스 개발이 시작될 때 다시 판단한다.

## 데이터 저장 위치

| 데이터 | 위치 | 이유 |
|---|---|---|
| 앱별 노출 메뉴 목록(토스: `/meal`, `/fortune/today`) | 코드 상수 (`apps/toss/src/config`) | 모두에게 같고 배포로만 바뀐다. AC-5 |
| 메뉴·문구·운세 데이터 | 코드 상수 (`packages/core`) | 기존 상수를 위치만 옮긴다 |
| 기존 localStorage·sessionStorage·Supabase 데이터 | 변경 없음 | 저장 키와 테이블을 건드리지 않는다 |

## API 계약

없음. 기존 `apps/web/src/app/api/**` 라우트는 경로와 응답이 그대로다. 토스용 CORS는 `docs/toss-app/plan.md` 범위다.

## DB 스키마

없음. `supabase/migrations`는 루트에 그대로 둔다.

## 프론트 구조

- 페이지: 변경 없음. 서버/클라이언트 구분도 그대로다.
- 노출 함수: core `menu-exposure.util.ts`가 메뉴 목록과 허용 href 목록을 받아, 허용 항목만 남기고 빈 그룹을 뺀 목록을 원래 순서로 돌려준다. 허용 목록이 없으면 전체를 돌려준다. 웹은 지금처럼 `MENU_LIST`를 그대로 쓰고(전체), 토스는 설정 파일의 목록을 넘긴다. 단위 테스트를 `apps/web/unit/menu/`에 추가한다(AC-4).
- 상태 위치: 변경 없음. React 훅(`use-birth-flow`, `use-meal-roulette`)은 web에 남고, 토스는 자기 훅을 만든다.

## SEO

| URL | title | description | JSON-LD | sitemap 등록 |
|---|---|---|---|---|
| 기존 전체 URL | 변경 없음 | 변경 없음 | 변경 없음 | 변경 없음(`sitemap.ts`는 core의 `MENU_LIST`를 import하도록 경로만 바뀜) |

- `layout.tsx` 인증 메타, `robots.ts`, `next.config.ts`의 CSP·redirects·headers는 파일 이동만 하고 내용을 바꾸지 않는다(AC-7, AC-8).

## 보안

- 환경변수: Next는 앱 폴더의 `.env*`를 읽으므로 `.env.local`을 `apps/web/`으로 옮긴다(사용자가 직접. hook이 `.env` 읽기를 막는다). `.env.example`도 함께 옮기고 README 표의 경로를 고친다. Vercel 환경변수는 프로젝트 단위라 그대로다.
- core는 `process.env`, 시크릿, `NEXT_PUBLIC_` 값을 읽지 않는다(이동 대상에서 사용처 없음을 확인함). core `tsconfig`에서 DOM lib를 빼서 `window`·`document`를 타입 단계에서 막고, `crypto` 타입은 기존 `@types/node`로 해결한다(AC-2).
- `supabase-server.ts`, `rate-limit.ts`, repository는 web에만 남는다. RLS·입력 검증은 변경 없음.
- `.claude/hooks/guard-files.js`·`design-guard.js`·`verify.js`의 `src/` 경로 규칙이 새 위치를 가리키지 않으면 보호가 풀리거나 정상 파일이 막힌다. 웹 이동과 같은 단계에서 고친다(AC-9).

## 상업적 이용·라이선스

| 자료 | 출처 | 라이선스 | 상업적 이용 |
|---|---|---|---|
| pnpm workspace, Next `transpilePackages` | 기존 도구 내장 기능 | 기존과 같음 | 가능. 새 라이브러리 없음 |
| 토스 SDK·TDS | 이번 범위 아님 | `docs/toss-app/plan.md`에서 검토 | 해당 없음 |

- 개인정보 처리 변경 없음. 광고 코드(AdFit)는 web에만 있고 core에 넣지 않는다.

## 담당별 작업 순서

db·backend 작업은 없다(API 라우트는 웹 이동에 같이 실려 간다). 모두 frontend 담당이 순서대로 한다. 각 단계는 별도 승인, 단계 끝에 `pnpm lint`·`pnpm typecheck`·`pnpm build`·`pnpm test` 통과, 단계마다 커밋 하나다. 롤백은 그 커밋을 되돌리고 `pnpm install`을 다시 하는 것이 기본이다.

0. 기준선: 코드 변경 없이 `lint`·`typecheck`·`test`·`e2e`·`build` 결과를 plan.md에 한 줄로 남긴다. 롤백 없음.
1. workspace 골격: `pnpm-workspace.yaml`에 `packages`(apps/*, packages/*)만 추가한다. 루트는 아직 웹 앱 그대로다. 확인: 설치 후 lockfile diff가 메타 정보뿐인지. 롤백: 두 파일 되돌리기.
2. 웹 이동(가장 위험): 위 구조대로 `git mv`. `package.json`을 나눠 의존성은 현재 버전 그대로 `apps/web`으로, 루트는 biome·위임 스크립트·`packageManager`·`engines`만 둔다. `apps/web/package.json`에도 `engines`를 둔다. `tsconfig`가 같이 옮겨져 `@/*`는 그대로 유효하므로 import는 바꾸지 않는다. 같은 단계에서 `.claude` hook 경로, `scripts/fortune-calendar`의 출력 경로를 고친다. Vercel root directory는 이 커밋이 main에 들어가는 시점에 `apps/web`으로 바꾼다. 확인: `pnpm e2e`(AC-6), 프리뷰 배포. 롤백: 커밋 되돌리기, Vercel root directory 원복.
3. core 생성과 공용 모듈: `packages/core`(package.json, tsconfig, typecheck 스크립트) 생성, web에 `workspace:*` 의존과 `transpilePackages` 추가. `shared` 대상 6개 파일을 옮기고 web·unit import를 바꾼다. guard 규칙에 `packages/core/src/` 추가. 롤백: 커밋 되돌리기.
4. meal 이동: meal 순수 파일을 옮기고 web·unit·e2e import를 바꾼다. 확인: `unit/meal/*` 통과. 롤백: 커밋 되돌리기.
5. fortune 이동: fortune 순수 파일(`calendar/`, `pools/` 포함)을 옮기고 import와 `scripts/fortune-calendar` 출력 경로를 바꾼다. 확인: `unit/fortune/*`, `unit/daily-luck/*` 통과. 롤백: 커밋 되돌리기.
6. menu 이동: `menu.constant`와 메뉴 타입을 core로, `FeatureItemType`은 web 타입으로 나누고 노출 함수와 테스트를 추가한다. 확인: `unit/home/*` 통과, sitemap 출력 비교. 롤백: 커밋 되돌리기.
7. toss 골격과 문서: `apps/toss`(package.json, tsconfig, 노출 메뉴 설정, typecheck 스크립트만. 빌드 도구는 toss-app 작업에서). 루트 `typecheck`가 세 패키지를 모두 돈다. biome에 토스 산출물 폴더 제외 추가. 문서·주석 경로 갱신(아래 위험 5). 롤백: 커밋 되돌리기.

## 위험

1. Vercel root directory·build command: 저장소 밖 설정이라 현재 값을 모른다. root directory는 프로젝트 전체 설정이라 브랜치별로 바꿀 수 없어, 2단계를 main에 넣는 순간과 설정 변경을 맞춰야 한다. 확인 항목: root directory, build·install command 덮어쓰기 여부, "Root Directory 밖 파일 포함" 옵션(core를 읽으려면 켜져 있어야 함), Node 버전, pnpm 12 인식. `vercel.json`(crons)은 root directory 안에 있어야 읽히므로 `apps/web`으로 옮긴다.
2. `@/` 별칭: web 안에서는 tsconfig가 같이 옮겨져 그대로다. core에서는 `@/`를 쓸 수 없어(AC-2) 이동 파일의 import를 모두 `#core/*`로 바꾼다. 남은 `@/`는 core typecheck에서 오류로 잡힌다.
3. 설정 위치: `tsconfig`·`vitest.config.mts`·`playwright.config.ts`·`next.config.ts`·`postcss`·`components.json`은 `apps/web`으로, `biome.json`·`.nvmrc`·`.githooks`는 루트에 둔다. Playwright·Vitest가 워크스페이스 링크로 들어온 core TS 원본을 변환하는지 3단계에서 먼저 확인한다. Turbopack 루트는 루트 lockfile로 잡히는지 빌드 로그로 확인하고, 안 잡히면 `turbopack.root`를 지정한다.
4. 의존성: lockfile이 다시 만들어지며 `next`·`react` 버전이 바뀔 수 있다. 현재 해석 버전으로 고정한다. 토스의 React 18은 core에 React가 없어 web과 충돌하지 않는다. 설치 시 pnpm 자기 전환 실패가 이전에 있었으니 같은 오류면 설치 방식을 확인한다.
5. 경로가 적힌 문서·주석: `docs/conventions/`(code-style 8곳, tech-stack 5, design-system 5, seo 3, data-storage 1), `COMPLIANCE.md` 18곳, README 3, CLAUDE.md 1, `.claude/agents`·`commands` 12, THIRD_PARTY_NOTICES 2, 코드 주석 4곳(`tarot-notice.constant.ts`, `tokens.css`, `utilities.css`). 규칙 문서는 사용자 승인 뒤 고친다. `docs/archive/`는 고치지 않는다.
6. 범위 밖 변경 위험: 웹 이동 중 동작이 바뀌지 않게 각 단계는 경로 이동과 import 치환만 한다. 로직·문구 수정은 섞지 않는다.

## 파일 충돌 위험

- 2단계는 저장소 전체를 옮기므로 다른 작업 브랜치와 거의 모든 파일이 충돌한다. 진행 중인 작업(작업 트리의 `no-son-days-moving.constant.ts`, docs 이동 등)을 먼저 커밋한 뒤 시작하고, 2단계 동안 다른 기능 개발을 멈춘다.
- 4~6단계는 `daily-luck`, `app/fortune/**`, `app/meal`, `sitemap.ts`, `e2e/**`의 import 줄을 넓게 바꾼다. 같은 기간에 이 파일들을 건드리는 작업과 겹치지 않게 한다.
- `.claude/hooks/*`와 `package.json`은 2·3·7단계가 모두 건드리므로 단계를 동시에 진행하지 않는다.
