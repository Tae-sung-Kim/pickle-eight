# 동적 OG 이미지·카카오톡 공유 설계서
<!-- 길이 상한 150줄. 부산물 문서 금지. 작성일 2026-12-08 -->

입력: `docs/share-og/plan.md`(결정 사항 포함). 1단계(OG 복구, 그룹별 고정 PNG)를 끝낸 뒤 2단계(신년 상세 공유 버튼)를 한다.

## 1단계 방식 비교

| 안 | 내용 | 장점 | 단점 |
|---|---|---|---|
| (가) | `generateOgImageUrl`의 반환만 그룹 PNG로 바꾸고 `tag`로 그룹을 정한다 | 호출부 무변경 | `tag`는 그룹 라벨이 아니다. 로또 직접 호출은 "로또 분석"·"채점기" 같은 항목 라벨, 궁합은 "띠 궁합", 그 밖은 `getOgTag`가 항목 라벨("만 나이 계산기")을 준다. 라벨→그룹 표가 25줄 넘게 필요하고, 메뉴 라벨이 바뀌면 조용히 기본 이미지로 떨어진다 |
| (가′) 추천 | 같은 함수를 남기되 인자를 경로와 alt 두 개로 줄이고 경로 접두사로 그룹을 정한다 | `buildMetadata` 호출 약 30곳 무변경. 새 페이지가 접두사만 맞으면 자동으로 그룹 이미지를 받는다. 누락을 단위 테스트로 잡는다 | 직접 호출 10개 파일 수정(덮어쓰기 블록 삭제라 코드가 줄어든다) |
| (나) | Next `opengraph-image` 파일 컨벤션 | 하위 세그먼트가 상속, 주소에 해시가 붙는다 | 계산기 5개가 최상위 세그먼트라 같은 PNG를 5부 복사. `twitter-image`·`alt.txt`를 폴더마다 둔다. 깨진 참조 정리는 어차피 필요. 상속 결과를 vitest로 확인하기 어렵다 |

추천은 (가′)다. 요청의 "`ogImage.tag`로 그룹을 정한다"는 위 이유로 따르지 않고 경로로 정한다(사용자 확인 1).

## 1단계 규칙 (확정)

- `buildMetadata`는 항상 og:image와 twitter:image를 넣는다. alt는 `ogImage.alt`, 없으면 title. 이것으로 `/api-docs` 누락이 호출부 수정 없이 해결된다.
- `generateOgImageUrl(경로, alt)`: 그룹을 정해 `{SITE_URL}/og/<그룹>.png`, 1200, 630, alt를 돌려준다. 일치하는 그룹이 없으면 default 그룹 PNG다(빈 응답·404 없음).
- `getOgImageGroup(경로)`: 아래 표 순서대로 첫 일치 그룹을 돌려주고, 없으면 null이다. 경로가 접두사와 같거나 "접두사/"로 시작하면 일치다. 두 함수 모두 `lib/seo.ts`에 둔다.
- `ogImage` 타입에서 `tag`를 지우고 `getOgTag`·`OgTagParams`를 삭제한다. `tag`에만 쓰이던 상수(`DAILY_LUCK_SEO.ogTag`, `NO_SON_DAYS_SEO.ogTag`, `FORTUNE_NEW_YEAR_SEO.ogTag`, `FORTUNE_COMPATIBILITY_OG_TAGS`, 꿈 `ogImageTag`)와 그 타입·테스트 참조(`compatibility-copy.test.ts` 81행, `fortune-new-year-copy.test.ts` 133행)도 지운다. 대안은 `tag`를 남기고 무시하는 것(파일 수는 줄지만 죽은 옵션이 남는다). 추천은 삭제(사용자 확인 2).
- 직접 호출부(홈, `/lotto`와 하위 6개, `/privacy`, `/terms`)는 openGraph·twitter의 `images` 덮어쓰기와 관련 import만 지운다. og 제목·설명 덮어쓰기는 그대로 둔다(`seo.md` 12행).
- `/lotto/[draw]`는 `buildMetadata`를 쓰지 않으므로 `images` 두 곳을 `generateOgImageUrl(해당 경로, title)`로 바꾼다. 루트 `layout.tsx`의 svg 두 곳은 default 그룹으로 바꾼다. JSON-LD 로고(`seo.ts` 117행 `og-image.svg`)는 유지한다.
- title·subtitle 인자가 사라지는 영향: 이미지 안의 페이지별 문구만 없어진다. og:title, og:description, twitter 제목·설명은 지금처럼 `buildMetadata`와 각 페이지 값에서 오며 바뀌지 않는다. 미리보기에서 페이지를 구분하는 일은 og:title이 맡는다.

## 그룹과 이미지 문구 (문구는 사용자 승인 대상)

| 그룹·파일 | 경로 접두사 | 제목 | 한 줄 설명 | 고지 줄 |
|---|---|---|---|---|
| default | `/`, `/privacy`, `/terms`, `/api-docs`, 미등록 | 운빨연구소 | 운세 · 타로 · 꿈 해몽 · 뭐 먹지 · 뽑기 · 날짜 계산 | 없음 |
| lotto | `/lotto` | 로또 | 번호 생성 · 회차별 결과 · 채점 · 통계 | 복권 운영사와 제휴 관계가 없습니다 · 만 19세 이상 이용 |
| compatibility | `/fortune/compatibility` | 궁합 | 띠 궁합 · 별자리 궁합 | 오락·참고용으로 제공합니다 |
| new-year | `/fortune/new-year` | 신년운세 | 띠별 · 별자리별 한 해 흐름 | 오락·참고용으로 제공합니다 |
| fortune | `/fortune`, `/daily-luck` | 운세 | 오늘의 운세 · 띠별 운세 · 별자리 운세 | 오락·참고용으로 제공합니다 |
| tarot | `/tarot` | 타로 | 오늘의 타로 · 3장 타로 | 오락·참고용으로 제공합니다(제안) |
| dream | `/dream` | 꿈 해몽 | 꿈 소재 사전 | 오락·참고용으로 제공합니다(제안) |
| meal | `/meal` | 오늘 뭐 먹지 | 아침 · 점심 · 저녁 메뉴 무작위 룰렛 | 없음 |
| lucky-draw | `/lucky-draw` | 운빨 뽑기 | 사다리 타기 · 돌림판 · 제비뽑기 | 없음 |
| no-son-days | `/no-son-days` | 손 없는 날 | 손 없는 날 달력 · 이사 날짜 | 민속 풍습 기준 참고용(제안) |
| calculator | `/age-calculator`, `/date-calculator`, `/lunar-converter`, `/tti-calculator`, `/star-sign-calculator` | 날짜·나이 계산기 | 만 나이 · 음력 양력 · 띠 · 별자리 · 날짜 | 없음 |

- 근거: `MENU_LIST` 그룹 7개를 기본으로, 계산기는 메뉴상 "날짜·달력" 그룹이지만 plan F-2대로 따로 둔다. 궁합·신년은 운세 하위지만 plan F-2대로 분리한다. 홈은 사이트 기본 이미지와 같은 파일이다. 표에서 긴 접두사가 먼저다.
- 로또 고지는 `COMPLIANCE.md` 11장(비제휴, 이용 연령)을 따른다. 193행의 "로또 문구는 로또 이미지에만" 원칙대로 다른 그룹 문구에는 로또·복권·당첨을 넣지 않는다.
- 운세 고지는 Q3 결정의 "오락·참고용" 한 줄이다. 운세 금칙어(보장, 예측, 확률, 사주 등)를 쓰지 않았다. 신년 이미지는 매년 다시 만들지 않도록 연도를 넣지 않는다(연도는 og:title이 보여 준다).
- 레이아웃: 1200×630, 밝은 배경, 왼쪽에 그룹 메뉴색 띠, 제목·한 줄 설명·고지 줄, 오른쪽 아래 사이트 이름. 이모지(Twemoji 표기 부담), 외부 이미지, 광고 문구는 넣지 않는다. 색은 `styles/tokens.css` 변수를 쓴다.

## PNG 제작 방식

| 안 | 내용 | 판단 |
|---|---|---|
| A 추천 | Playwright(이미 devDependency 1.64.1)로 HTML을 1200×630 화면에 그려 캡처하는 일회성 스크립트. 결과를 `apps/web/public/og/`에 커밋 | 새 라이브러리 없음. 사이트와 같은 Pretendard CDN CSS를 그대로 쓴다. 글꼴 파일을 저장소에 넣지 않는다 |
| B | next/og `ImageResponse`(next 안에 포함) 임시 라우트로 렌더 후 저장 | ttf·otf 파일을 따로 받아야 하고(사이트는 CDN woff2만 쓴다), 라우트를 만들었다 지우는 과정이 번거롭다 |
| C | sharp로 SVG→PNG | `node_modules/.pnpm`에 sharp 0.35.5가 next의 선택 의존으로만 있다. web의 직접 의존이 아니라 쓰려면 의존 추가가 필요하고, SVG 한글은 시스템 글꼴에 기대서 결과가 PC마다 다르다 |

- 빌드 시 생성은 하지 않는다. 배포 빌드 환경에 브라우저가 없고 문구가 바뀔 때만 다시 만들면 된다.
- 스크립트: `apps/web/scripts/og-image/generate.mjs`. 웹 패키지에서 실행해야 Playwright가 풀린다(`pnpm --filter @pickle-eight/web exec node scripts/og-image/generate.mjs`). 하는 일: 상수 파일을 상대 경로로 읽고, `tokens.css`를 `<style>`에 넣고, `layout.tsx` 97행과 같은 Pretendard CSS를 링크하고, 글꼴 로딩이 끝난 뒤 그룹마다 1배율로 캡처해 저장한다. 생성할 때 인터넷이 필요하다.
- 상수 파일 `apps/web/src/constants/og-image.constant.ts`(공용. `code-style.md` 17행에 따라 SEO 상수는 core가 아니라 web): 그룹 키, 접두사 표, 그룹별 문구, 파일 경로, 크기. Node 24의 타입 제거로 스크립트가 직접 읽으므로 이 파일은 import 없이 지울 수 있는 타입 표기만 쓴다. 안 되면 frontend가 보고하고 PM이 정한다.

## 테스트

- `apps/web/unit/seo/og-image.test.ts` 하나에 둔다. 파일 읽기는 `share-scope.test.ts`의 폴더 순회 방식을 따른다.
- AC-3: `apps/web/src` 전체에서 `/api/og-image` 0건, `og-image.svg`는 `lib/seo.ts`의 JSON-LD 로고 1건만.
- AC-4: `src/app` 아래 `page.tsx`를 경로로 바꾸고(대괄호 세그먼트는 임의 값) 모두 `getOgImageGroup`이 null이 아니어야 한다. 예외는 테스트 안에 고정한 `/`, `/privacy`, `/terms`, `/api-docs` 4개. 상수의 그룹 파일이 모두 `public/og/`에 있고, 그 폴더에 상수에 없는 파일이 없다. 미등록 경로는 default PNG 주소를 받는다.
- AC-5(크기): PNG 앞 24바이트를 읽는다. 1~8바이트 PNG 시그니처, 13~16바이트 "IHDR", 17~20바이트 너비, 21~24바이트 높이(빅엔디언 정수)가 1200과 630. `node:fs`만 쓴다. 파일 용량(바이트)은 검사하지 않는다.
- AC-6: 그룹별 금칙 목록을 적용한다. 운세·궁합·신년은 `FORTUNE_FORBIDDEN_TERMS`·패턴에 궁합·신년 추가 목록, 타로 `TAROT_FORBIDDEN_TERMS`, 꿈 `DREAM_FORBIDDEN_TERMS`·`DREAM_LOTTO_TERMS`, 뭐 먹지 `MEAL_FORBIDDEN_TERMS`, 뽑기 `LUCKY_DRAW_FORBIDDEN_WORDS`, 손 없는 날 `NO_SON_DAYS_FORBIDDEN_TERMS`, 그 밖은 `COPY_RULE_COMMON_FORBIDDEN_TERMS`. 로또 외 그룹에 로또·복권·당첨이 없다.
- E2E는 QA가 AC-1, AC-2(`apps/web/e2e/share-og.spec.ts`). og:image 주소 요청이 200이고 content-type이 PNG인지 본다. og:title에 사이트 이름 접미사가 붙는지는 지금 값 기준으로 비교한다(이번 변경 대상 아님).

## 2단계: 신년 상세 공유 버튼

- 문제: `FORTUNE_SHARE_TARGETS`는 kind마다 고정 경로라 상세 24개(띠 12, 별자리 12)의 주소를 담지 못한다. 결정 5가 말한 6~8개 파일은 실제로는 아래 4개 파일과 테스트 1개다.
- `fortune-share.constant.ts`: `FortuneShareKindType`에 `newYear` 추가. 기능명 "신년운세", 대상은 기본 경로 `FORTUNE_ROUTES.newYear`, 공유 문장 "신년운세를 재미로 봤어요.", 파일명 `share-fortune-new-year.png`.
- `fortune-share.util.ts`: 입력에 선택 값 `pathname`을 더하고, 카드 주소는 입력값을 먼저 쓴다.
- `fortune-share.component.tsx`: `useShare`에 넘기는 대상의 경로를 입력값으로 덮어쓴다. 경로 검사는 기존 `buildShareUrl`(`/`로 시작, `?`·`#` 없음)이 한다.
- `new-year-detail/components/root.component.tsx`: 신년 안내 문구 아래, 다른 목록 위에 `FortuneShareComponent`를 둔다. 값은 kind `newYear`, 이름 "{연도}년 {띠·별자리 이름}", 요약 `entry.summary`, 행운 요소 없음, 경로 `getFortuneNewYearDetailPath(year, kind, itemKey)`.
- `unit/share/share-phase2.test.ts`: 입력 키 기대값에 `pathname` 추가, 신년 카드의 주소가 상세 경로인지, 신년 문구가 `FORTUNE_NEW_YEAR_FORBIDDEN_TERMS`를 통과하는지.
- 카드 내용: 기능명, 이름, 요약 한 문장, 기존 고지 `FORTUNE_SHARE_NOTICE`, 표시용 주소. 상세에는 입력이 없으므로 입력값이 들어갈 길이 없다.
- 공유 URL: 상세 canonical과 같은 경로(`buildFortuneNewYearDetailMetadata`가 쓰는 `getFortuneNewYearDetailPath`).
- 클라이언트 섬: `FortuneShareComponent` 하나(공유 패널과 화면 밖 카드). `/fortune/tti` 등과 같은 컴포넌트라 새 클라이언트 코드는 위 수정분뿐이고, 상세 본문은 서버 렌더링 그대로다. `features/fortune` 아래라 `share-scope.test.ts` 허용 범위 안이고 카드 파일 수(9)도 그대로다.
- 1단계와 겹치는 파일이 없다. 1단계는 `fortune-new-year-seo.util.ts`·`fortune-new-year-seo.constant.ts`를, 2단계는 공유 3개 파일과 상세 root를 고친다. 병렬이 가능하지만 plan 결정대로 1단계 다음에 한다.

## 폴더 구조

새 파일·폴더: `apps/web/public/og/`(PNG 11장), `apps/web/scripts/og-image/generate.mjs`, `apps/web/src/constants/og-image.constant.ts`, `apps/web/unit/seo/og-image.test.ts`.

## 데이터 저장 위치

| 데이터 | 위치 | 이유 |
|---|---|---|
| 그룹 표, 이미지 문구 | 코드 상수 | 모두에게 같고 문구 바꿀 때만 바뀐다 |
| 그룹 PNG | 정적 파일(`public/og/`, 커밋) | 요청마다 같은 응답, 서버 실행 비용 0 |
| 신년 공유 카드 | React 메모리(기존 공유와 같음) | 저장하지 않는다. 브라우저 저장소 사용 없음 |

## API 계약

없음. `/api/og-image`는 되살리지 않는다(Q2).

## DB 스키마

없음.

## 프론트 구조

- 페이지: 모든 페이지 서버 렌더링 그대로. 메타데이터만 바뀐다. 2단계에서 신년 상세에 클라이언트 섬 1개.
- 컴포넌트 트리: 1단계 변경 없음. 2단계는 상세 root 안에 `FortuneShareComponent` 하나 추가.
- 상태 위치: 공유 상태는 기존 `useShare` 안.

## SEO

| URL | title | description | JSON-LD | sitemap 등록 |
|---|---|---|---|---|
| 모든 페이지 | 변경 없음 | 변경 없음 | 변경 없음(로고 svg 유지) | 변경 없음 |

og:image만 그룹 PNG로 바뀐다. 배포 뒤 카카오·페이스북 디버거로 재수집을 수동 1회 한다. `seo.md` 10행(`tag`, `getOgTag` 설명)은 규칙 문서라 사용자 승인 뒤 고친다.

## 보안

쿼리를 받지 않는 정적 파일이라 임의 문구 이미지 생성, 금칙어 우회, 쿼리 로그가 없다. 입력값은 OG 주소와 이미지에 들어가지 않는다. 새 시크릿·환경변수 없음(기존 `NEXT_PUBLIC_SITE_URL`만). rate limit 불필요. 공유는 기존 브라우저 전용 흐름이다.

## 상업적 이용·라이선스

| 자료 | 출처 | 라이선스 | 상업적 이용 |
|---|---|---|---|
| Pretendard(이미지에 렌더, 글꼴 파일은 배포 안 함) | orioncactus/pretendard | SIL OFL 1.1 | 가능. `THIRD_PARTY_NOTICES.md`에 OG 이미지 사용 한 줄 추가. 이미지 내장은 `COMPLIANCE.md` 194행 위험 수용(Q6) |
| Playwright(생성 도구, 배포물 아님) | 기존 devDependency | Apache-2.0 | 가능 |
| 이미지 문구·디자인 | 자체 작성 | 자체 저작물 | 가능 |

카카오 SDK·앱 키를 쓰지 않는다(AC-7). AdFit 정책은 plan대로 미확인. `COMPLIANCE.md` 193행은 고정 PNG 설명으로, 186행 공유 목록에 신년 상세를 더한다.

## 담당별 작업 순서

티켓 4개라 dev-lead는 생략한다. db·backend 작업은 없다.
1. frontend T1: 상수, 생성 스크립트, PNG 11장 → 사용자가 이미지 확인
2. frontend T2(T1 상수 필요): `seo.ts`, 직접 호출 10개, `lotto/[draw]`, `layout.tsx`, `tag` 정리, `THIRD_PARTY_NOTICES.md`·`COMPLIANCE.md`
3. frontend T3(T1·T2 뒤): `og-image.test.ts`. 이어서 QA가 AC-1, AC-2
4. frontend T4(2단계): 신년 공유 4개 파일, `share-phase2.test.ts`, `COMPLIANCE.md` 186행

## 파일 충돌 위험

- `lib/share.ts`가 `lib/seo.ts`의 `canonicalUrl`·`SITE_URL`을 쓴다. 이 두 export는 바꾸지 않는다.
- 신년 관련 파일은 아직 커밋 전 작업물이라 다른 세션이 고치면 T2와 충돌한다. `COMPLIANCE.md`는 T2와 T4가 다른 줄을 고치므로 동시에 돌리면 한쪽이 나중에 합친다.

## 사용자 확인

1. 그룹을 `tag`가 아닌 경로로 정한다(추천).
2. `tag` 필드와 전용 상수를 삭제한다(추천) 또는 남긴다. 삭제하면 `seo.md` 10행도 고친다.
3. 이미지 문구 11장 승인. 특히 로또 고지, 운세 고지 문장, 타로·꿈·손 없는 날에 고지 줄을 넣을지.
4. `/daily-luck`을 운세 그룹으로, 신년 이미지는 연도 없이.
5. ui-ux-designer를 생략하고 생성된 PNG를 보고 승인한다.
6. 2단계 버튼 위치(신년 안내 문구 아래)와 카드 이름 "{연도}년 {이름}".
