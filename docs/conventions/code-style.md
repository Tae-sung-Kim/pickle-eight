# 코드 규칙

## 아키텍처

Feature-based 구조(Bulletproof React 참고). FSD가 아니므로 `entities`, `widgets`, `shared`, `ui`, `model` 계층·세그먼트를 만들지 않는다.

import 방향은 한쪽이다: 공용(`components/common·ui·seo`, `hooks`, `lib`, `stores`, `constants`, `types`, `styles`) → `features/<기능>` → 앱 계층(`app`, `providers`, `components/layout`).
- 공용은 `features/`를 import하지 않는다.
- `features/<기능>`은 공용만 import한다. 다른 기능은 import하지 않는다. 필요하면 공용으로 올린다.
- 예외(2026-11-30 승인): 여러 기능의 값을 모아 보여주는 "조합 기능"(`features/daily-luck`)만 다른 기능의 utils·constants·services·hooks와 동의 provider를 import할 수 있다. 다른 기능의 화면 컴포넌트는 import하지 않는다.
- 앱 계층은 `features/`를 import해도 된다.

## 모노레포 구성

pnpm workspace다. 웹은 `apps/web`(`@pickle-eight/web`), `apps/toss`(`@pickle-eight/toss`)는 토스 앱을 하지 않기로 해서(2026-12-02) 지금은 골격만 있는 자리표시 앱이고, 나중에 다른 용도의 앱으로 대체해 쓴다. 웹과 다른 앱이 함께 쓰는 순수 TS는 `packages/core`(`@pickle-eight/core`)다. 아래 `apps/web/src/` 경로는 웹 앱 안의 구조다.

- core에는 React·Next·브라우저 API·시크릿을 쓰지 않는다. 메뉴·운세·식사 데이터와 계산, 고지·금칙 문구, 날짜·음력·난수 유틸이 들어간다. 광고, SEO·공유·FAQ 상수, 컴포넌트, 훅, 서비스는 web에 남긴다.
- core 안의 import 방향은 `shared` → `meal`·`fortune` → `menu`다. 기능끼리는 import하지 않는다.
- import: web·toss·테스트에서는 `@pickle-eight/core/<영역>/<폴더>/<파일>`, core 안에서는 `#core/*`(`@/` 금지).
- 위치: `packages/core/src/{shared,meal,fortune,menu}/`. 새 순수 로직은 쓰는 앱이 둘 이상일 때만 core에 둔다.
- 웹 외 앱이 생기면 앱별 노출 메뉴는 그 앱의 설정 상수(현재 골격: `apps/toss/src/config/menu-exposure.constant.ts`)가 정하고, core의 `filterMenuByHrefs`로 거른다.

## 폴더 구조

```
apps/web/src/app/<기능>/<화면>/page.tsx        # 라우트. 얇게, features의 root 컴포넌트만 렌더링
apps/web/src/app/api/<기능>/<리소스>/route.ts  # API 입구. 얇게, repository 함수만 호출
apps/web/src/components/ui/                   # shadcn (수정 최소화)
apps/web/src/components/common|consent|seo|layout/
apps/web/src/features/<기능>/
  <화면>/components/ (진입점 root.component.tsx), <화면>/hooks/
  shared/components/, hooks/ constants/ types/ utils/ services/ queries/
apps/web/src/hooks stores providers lib constants types styles   # 전역 공용
```

- 위치는 쓰는 범위로 정한다. 한 화면 → `<화면>/`, 한 기능의 여러 화면 → `features/<기능>/`, 여러 기능 → 공용. 처음엔 좁게 두고 쓰는 곳이 늘면 올린다. 기능을 모르는 범용 코드와 사이트 전체 기능(쿠키 동의 등)은 처음부터 공용.
- import는 `@/*` 별칭. 같은 폴더 안에서만 `./`.
- 프론트·백엔드는 폴더로 나누지 않고 `features/<기능>/` 안에 둔다. 서버 로직은 `services/*.repository.ts`(Supabase, 외부 API. `route.ts`·서버 컴포넌트에서만 import), 클라이언트 접근은 `services/*.service.ts`(`http`, localStorage). `route.ts`에서 `supabaseAdmin`을 직접 쓰지 않는다.
- 기능 밖: `apps/web/src/app/`, `globals.css`·`tokens.css`, `supabase/`, `apps/web/e2e/`, `apps/web/unit/<기능>/*.test.ts`, `docs/`.
- 시크릿은 `apps/web/.env.local`. 새 환경변수는 `apps/web/.env.example`에 키만 추가.

## Next.js·React 규칙

- 서버 컴포넌트가 기본. `'use client'`는 상태·이벤트·브라우저 API가 필요한 가장 작은 컴포넌트에만.
- 초기 데이터는 서버 컴포넌트에서. 클라이언트 서버 데이터는 `@tanstack/react-query`(`queries/*.query.ts`). `useState`+`useEffect`로 가져오지 않는다.
- localStorage 등은 클라이언트 안에서, hydration 차이가 나는 값은 마운트 후에 읽는다.
- 로딩·에러는 `apps/web/src/app/loading.tsx`, `error.tsx`, `components/common/loading.component.tsx` 패턴.
- 패턴: root 컴포넌트가 상태·데이터·이벤트를 갖고 하위는 props만 받는다(Container/Presentational). 관련 `useState`가 4~5개 이상이면 커스텀 훅으로, 늘 같이 바뀌면 `useReducer`로. 입력은 Controlled. 전역 상태는 Context provider 또는 zustand(`loading.store.ts`). HOC, render props, `forwardRef`는 쓰지 않는다(shadcn 원본 예외).
- 계산할 수 있는 값은 상태로 만들지 않는다. `<Activity>`는 숨긴 화면의 상태를 남겨야 할 때만, ui-ux-design.md에 이유를 적고 쓴다.
- 애매하면 새 패턴을 만들지 말고 PM에게 묻는다.

## 먼저 재사용할 기존 코드

- 레이아웃: `PageHeaderComponent`, `ContentWrapperComponent`, `TitleWrapperComponent`, `ComingSoonComponent` (`components/common/`)
- UI 요소: `components/ui/`. 같은 역할을 새로 만들지 않는다.
- 색·간격·반경: `globals.css`, `styles/tokens.css`의 CSS 변수. 색 하드코딩 금지.
- 유틸: `cn()`, `http`, `getKoreaYmd()`·`getKoreaDateKey()` (`@pickle-eight/core/shared/lib/date`)
- provider: `age-gate.provider.tsx`, `consent.provider.tsx`, `query-client.provider.tsx`
- 광고: `features/ad/`. rate limit: `app/api/lotto/export/route.ts` 방식.

## 네이밍 (Biome `useFilenamingConvention`으로 강제)

- 폴더·파일은 kebab-case + 역할 접미사: `.component.tsx`, `.constant.ts`, `.type.ts`, `.util.ts`, `.hook.ts`, `.store.ts`, `.service.ts`, `.repository.ts`, `.query.ts`, `.provider.tsx`. 예외: Next.js 예약 파일, `components/ui/`, `lib/` 단일 모듈.
- 컴포넌트: PascalCase + `Component`. `features/` 안은 기능(+화면) 접두사(`LottoCheckResultCardComponent`), root는 `<기능><화면>Component`, 공용은 접두사 없음. 페이지·레이아웃은 default export, `<경로>Page`/`<경로>Layout`.
- props 타입: 컴포넌트 이름에서 `Component`를 빼고 `PropsType`. 타입은 `type`만(`interface` 금지), PascalCase + `Type`.
- 훅 `useXxx`, store `use<이름>Store`. 함수·변수 camelCase, boolean은 `is/has/can/should`, 핸들러 `handle<이벤트>`, props 콜백 `on<이벤트>`. 상수 UPPER_SNAKE_CASE + 기능 접두사(`TAROT_MAX_CARDS`).
- 페이지·레이아웃 외에는 named export만.
