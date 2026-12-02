# 모노레포 전환 기획서
<!-- 길이 상한 80줄. 부산물 문서 금지. -->

> 2026-12-02 결정: 토스 앱은 하지 않는다(사업자·과세 부담 대비 수익이 불확실). `apps/toss`는 지금 골격만 있는 자리표시 앱이고, 나중에 정말 필요하면 토스 대신 다른 용도의 앱으로 대체해 쓴다. 모노레포 구성(`apps/web`, `packages/core`)은 그대로 유지한다. 수익은 웹 광고(AdFit) 방향으로 간다.

## 목표

웹과 토스 앱이 로직·상수·문구·오류 처리를 공유하게 하고, 앱마다 광고·메뉴 노출·배포 방식이 달라 각각 독립 빌드·배포하기 위함이다. 앱마다 다른 부분(광고, 메뉴 노출)은 앱 설정에서만 바꾼다.

## 범위

- 포함: pnpm workspace 구성, 웹을 `apps/web`으로 이동, `packages/core` 생성, 앱별 설정 분리, 루트 검증 명령 정리
- 제외: 토스 화면 구현(`docs/toss-app/plan.md`), 로또·타로·꿈해몽 토스 이동, 웹 기능 변경, 배포 설정 변경(실제 전환 시 별도 승인)
- 구조(제안): `apps/web`, `apps/toss`, `packages/core`. `docs/`, `.claude/`, `.githooks/`는 루트에 둔다.

## 공통과 앱별 분리 (제안)

| 구분 | 위치 | 현재 근거 |
|---|---|---|
| 계산 규칙, 오류 처리, 문구 | `packages/core` | `src/features/*`의 순수 로직, 고지 문구 |
| 메뉴 라벨·설명·예시 문구 | `packages/core` | `src/constants/menu.constant.ts`의 문구 필드 |
| 메뉴 노출 목록 | 앱별 설정 | 웹은 `MENU_LIST` 전체, 토스는 룰렛·운세만 |
| 광고 제공자 | 앱별 설정 | 웹 AdFit(`src/features/ad`), 토스 전용 광고(SDK 미확인) |
| 아이콘·색상 | 앱 UI (공유 여부 미정) | `icon`(lucide), `colorClass`(Tailwind) |
| 사이트 메타·sitemap·SEO 문구 | `apps/web` 전용 | `HOME_TITLE`(`home.constant.ts`), `sitemap.ts` |

- 의존 방향 주의: `menu.constant.ts`가 `features/fortune/constants`를 import한다. core로 옮기기 전에 이 의존을 끊어야 한다.

## 완료 조건 (AC)

- AC-1 [정적] `apps/web`, `apps/toss`, `packages/core`가 있고 `pnpm-workspace.yaml`이 세 경로를 포함한다.
- AC-2 [정적] `packages/core`에 `next`, `react`, `lucide-react`, `@/` 별칭, `window`·`document` 참조가 없다.
- AC-3 [정적] 루트 `pnpm lint`, `pnpm typecheck`, `pnpm build`가 전환 전과 같은 결과로 통과한다.
- AC-4 [단위] 이전한 로직의 기존 단위 테스트가 통과하고, 메뉴 노출 함수는 웹에서 전체 목록, 토스에서 설정한 목록만 돌려준다.
- AC-5 [정적] 토스에 메뉴를 추가하는 변경은 `apps/toss` 설정 파일만 건드리고 `packages/core` diff가 없다.
- AC-6 [E2E] 웹 대표 흐름(홈에 전 메뉴 그룹 노출, 메뉴 룰렛, 오늘의 운세, 로또 조회 각 1개)이 `pnpm e2e`로 통과한다.
- AC-7 [정적] Vercel 설정, `vercel.json` crons, CSP·redirect·headers, `robots.ts`, `sitemap.ts`가 전환 전과 같거나, 바뀐 항목이 승인 목록에 있다.
- AC-8 [정적] `layout.tsx`의 인증 메타 태그가 그대로 있고, 기존 URL은 그대로거나 301 redirect가 있다.
- AC-9 [정적] `.claude/settings.json`의 hook 경로와 `guard-files.js` 규칙이 새 위치의 실제 파일을 가리킨다.
- AC-10 [정적] 토스 앱 빌드 설정과 웹 빌드·배포 설정이 서로 독립이다. 토스 앱 변경은 웹 배포에 영향을 주지 않고, 웹 변경도 토스 앱 빌드에 영향을 주지 않는다.

## 예외·빈 상태

- 설치가 실패하면 lockfile 변경을 되돌릴 수 있도록 단계별 커밋 상태에서 멈춘다.
- 토스 앱 빌드가 실패해도 웹 빌드·배포는 독립적으로 통과해야 한다.

## 웹 배포 영향 목록

- Vercel 설정(root directory, build command)과 `vercel.json` crons(`/api/lotto/sync?forward` 두 건): 저장소 밖 설정은 현재 값을 확인 못 함.
- `next.config.ts`(CSP, redirects, headers): 위치가 바뀌면 빌드 경로 설정을 다시 맞춘다.
- 경로 기준 도구: `tsconfig` 별칭 `@/*`, `biome.json`, `vitest.config.mts`(`unit/**/*.test.ts`), `playwright.config.ts`(`testDir: ./e2e`), `package.json`, `.nvmrc`.
- `.claude/settings.json`의 hook 명령과 `guard-files.js`의 `src/app/api/`·`docs/conventions/` 규칙, `.githooks/`, `docs/conventions/code-style.md`의 `src/` 설명(승인 후 수정).

## 위험

- 웹 배포 중단: Vercel 설정이나 빌드 경로가 어긋나면 운영 빌드가 깨진다. 완화: 프리뷰 배포에서 먼저 확인.
- 검색 노출 손상: 경로·메타·redirect가 바뀌면 색인 URL이 깨진다. 완화: AC-8 확인.
- 의존성 해석 변화: 루트 의존성을 나누면서 `next`·`react` 버전이 달라질 수 있다. 토스 SDK·TDS의 React 요구와 충돌할 수 있다.
- 과이전과 agent 차단: 웹 동작이 바뀌거나 경로 하드코딩 때문에 hook이 정상 파일을 막는다. 완화: 이전 단위마다 테스트, AC-9.

## 이전 순서 (단계별 승인)

1. 기준선: 전환 전 `lint`, `typecheck`, `test`, `e2e`, `build` 결과를 확인한다.
2. workspace 골격: `pnpm-workspace.yaml`에 패키지 경로를 추가하고 설치만 확인한다.
3. 웹 이동: `apps/web`으로 코드·설정·테스트 경로를 함께 옮긴다. 배포 설정은 별도 승인.
4. `packages/core` 생성: 토스 1차 로직과 문구만 옮기고 웹 import를 고친다. 메뉴 노출 목록을 앱 설정으로 뺀다.
5. `apps/toss` 골격, 검증 명령, hook·규칙 문서 경로를 정리한다.

## 검색 노출

- 키워드: 없음. 페이지가 답할 질문: 없음. 웹 URL과 메타는 바꾸지 않는다.

## 법적·정책 요구사항

- 개인정보 수집: 없음. 고지 문구: 없음. 상업적 이용 주의: 광고 코드는 앱별로 나뉘며 core에 들어가지 않는다. 토스 광고 세부는 `docs/toss-app/plan.md`에서 다룬다.

## 결정과 열린 질문

- 결정(추천 적용): `.claude/`, `docs/`, `.githooks/`는 루트에 둔다. 아이콘·색상은 앱 UI에 두고, core는 React 없는 문구·상수·로직만 가진다. 루트 `package.json`은 workspace 스크립트만 남기고, lockfile 재생성은 허용하되 웹의 `next`·`react` 버전은 현재 값으로 고정한다.
- 열린 질문: Vercel 프로젝트의 root directory와 build command 현재 값. 저장소 밖 설정이라 사용자가 확인해 전환 승인 때 알려준다.
