# 신년운세 설계서
<!-- 길이 상한 150줄. 부산물 문서 금지. -->

입력: `docs/new-year-fortune/plan.md` (결정 사항 3개, 열린 질문 기본안 포함). 참고: `docs/fortune/design.md`(띠·별자리 판정, 면책 상수, copy-rule), 꿈 해몽 `[slug]`, 손 없는 날 `[year]` 패턴. 작성일 2026-12-08.

## 요약
- 입력·API·DB·새 라이브러리가 없는 서버 렌더링 정적 페이지다. 모든 페이지를 `generateStaticParams`와 `dynamicParams = false`로 빌드 때 만든다. 등록되지 않은 연도·slug는 404다.
- 연도 설정 상수 하나(`FORTUNE_NEW_YEAR_CURRENT_YEAR = 2027`)가 허브 기본 연도, 제목·설명·FAQ의 연도와 간지 표기를 정한다.
- 간지·띠는 기존 core 함수를 재사용한다: `getYearPillar`(fortune-saju.util)와 `FORTUNE_SAJU_STEMS`·`FORTUNE_SAJU_BRANCHES`로 "정미(丁未)", `getTtiKeyByYear`로 양띠(goat)를 얻는다. 2027 → 정미년 양띠, 2028 → 무신년 원숭이띠로 맞는 것을 확인했다. 새 계산은 이 둘을 묶는 함수 하나뿐이다.
- slug는 기존 키를 그대로 쓴다. 띠는 `FortuneTtiKeyType`(rat … goat … pig), 별자리는 `FortuneStarSignKeyType`(capricorn … sagittarius). 소문자 영어, 한글 없음.

## 폴더 구조
```
packages/core/src/fortune/
  constants/fortune-route.constant.ts          수정: newYear '/fortune/new-year' 추가
  constants/fortune-new-year.constant.ts       신규: CURRENT_YEAR, 준비 중 플래그, 항목 이름, 메뉴 문구, 신년 안내 문구(문구 풀 import 금지)
  constants/new-year/{tti,star-sign}-2027.constant.ts   신규: 2027 띠 12개, 별자리 12개 문구
  constants/new-year/fortune-new-year-copy.constant.ts  신규: 연도 → 문구 묶음 등록부
  constants/fortune-copy-rule.constant.ts      수정: 신년 추가 금지어 목록
  types/fortune-new-year.type.ts               신규
  utils/fortune-new-year.util.ts               신규: 간지, 공개 연도 목록, 항목 조회·숨김 판정, 띠별 출생 연도
packages/core/src/menu/menu.constant.ts        수정: 운세 그룹에 신년운세 항목(준비 중이면 넣지 않음)
apps/web/src/app/fortune/new-year/
  page.tsx                                     최신 연도 허브 (FortuneNewYearPage)
  [year]/page.tsx                              연도 허브 (FortuneNewYearYearPage)
  [year]/tti/[slug]/page.tsx                   띠 상세 (FortuneNewYearTtiPage)
  [year]/star-sign/[slug]/page.tsx             별자리 상세 (FortuneNewYearStarSignPage)
apps/web/src/features/fortune/
  new-year-hub/components/root.component.tsx   서버. 연도 소개, 띠·별자리 목록, 지난 연도 링크
  new-year-detail/components/root.component.tsx 서버. 띠·별자리 공용 상세 본문(kind props)
  shared/components/new-year-list.component.tsx 서버. 12개 링크 목록(허브 2회, 상세 1회 재사용)
  constants/fortune-new-year-seo.constant.ts   연도를 받는 title·description·keywords·h1 템플릿
  constants/fortune-new-year-faq.constant.ts   연도를 받는 FAQ 템플릿
  utils/fortune-new-year-seo.util.ts           경로, 메타 입력, Breadcrumb, sitemap 경로 목록
apps/web/src/constants/menu-icon.constant.ts   수정: 신년 아이콘 1개(lucide)
apps/web/src/constants/result-next-links.constant.ts 수정: 상세 2개 키 추가
apps/web/src/app/sitemap.ts                    수정: 신년 경로 합치기
apps/web/unit/fortune/fortune-new-year.test.ts, fortune-new-year-copy.test.ts  신규
docs/new-year-fortune/copy-log.md              신규(AC-8, docs/fortune/copy-log.md 형식)
```
- 운세 데이터·고지·금칙은 core, SEO·FAQ는 web이라는 `code-style.md` 구분을 따른다. 신년은 운세 기능의 화면이므로 궁합처럼 `features/fortune/` 안에 둔다(다른 기능 import 없음).
- `fortune-new-year.constant.ts`는 문구 풀을 import하지 않는다. `MENU_LIST`가 이 파일을 읽고 메뉴는 클라이언트 번들에 들어가므로, 문구 약 2만 자가 모든 페이지에 실리는 것을 막기 위해서다. 문구 등록부는 서버 페이지·서버 컴포넌트에서만 import한다.
- `app/fortune/layout.tsx`의 동의 provider가 감싸지만 신년 페이지는 동의 상태를 읽거나 쓰지 않는다.

## 라우트 모양 (사용자 선택)
| | 안 A (추천): `/fortune/new-year/[year]/tti/[slug]` | 안 B: `/fortune/new-year/[year]/[slug]` (`tti-goat`, `star-sign-aries`) |
|---|---|---|
| URL 예 | `/fortune/new-year/2027/tti/goat` | `/fortune/new-year/2027/tti-goat` |
| 구조 | 기존 `/fortune/tti`, `/fortune/compatibility/tti`와 같은 단어 순서 | 폴더 하나 줄지만 slug 파싱(접두사 분리)이 생긴다 |
| 확장 | 나중에 다른 종류를 폴더로 추가 | slug 규칙이 늘어난다 |

## 데이터 저장 위치
| 데이터 | 위치 | 이유 |
|---|---|---|
| 연도 설정, 준비 중 플래그, 안내 문구 | 코드 상수(core) | 모두에게 같고 1년에 한 번 바뀜 |
| 연도별 띠·별자리 문구 | 코드 상수(core, 연도별 파일) | 검수된 확정 문구. 접속 시 AI 호출 없음(plan) |
| SEO·FAQ 템플릿 | 코드 상수(web) | `code-style.md`상 SEO·FAQ는 web |
| 사용자 데이터 | 없음 | 입력이 없다 |

## 문구 타입과 숨김 기준
- 항목 한 개(띠 하나 또는 별자리 하나): 한 줄 요약(필수), 총운(필수), 재물·애정·직장·건강(선택). 항목 키는 기존 `FortuneCategoryKeyType`(total, money, love, work, health)을 재사용한다. 요약은 허브 목록 한 줄과 meta description에 쓴다.
- 연도 묶음: 띠 키 → 항목(일부만 있어도 됨), 별자리 키 → 항목. 등록부는 연도 숫자 → 묶음.
- 숨김: 요약이나 총운이 비어 있으면(공백 제거 후) 그 상세는 만들지 않고(404) 허브 목록·sitemap에서 뺀다. 선택 항목이 비면 그 절만 숨긴다.
- 공개 연도: 등록부에 있고 CURRENT_YEAR 이하인 연도. CURRENT_YEAR보다 뒤인 연도는 미리 넣어도 빌드되지 않는다.
- 준비 중(AC-5): `MENU_LIST`의 `comingSoon`은 그룹 단위라 운세 그룹 전체를 숨기게 된다. 그래서 신년 설정에 준비 중 플래그를 둔다. 켜져 있으면 메뉴 항목 없음, sitemap 제외, 페이지는 빌드하되 noindex(운빨 뽑기 선례)로 사용자·QA가 미리 볼 수 있다.
- 문구 본문에는 연도 숫자와 간지를 쓰지 않는다. 연도 표기는 제목·소개 템플릿만 만든다(AC-6 보장).

## API 계약
없음.

## DB 스키마
없음.

## 프론트 구조
- 페이지: 네 라우트 모두 서버 컴포넌트. `'use client'` 없음(F-5를 넣는 경우만 공유 섬 하나).
- 허브(`/fortune/new-year`, `/fortune/new-year/[year]`): h1 "{연도} 신년운세" → 상시 면책(`DisclaimerNoticeComponent` + `FORTUNE_DISCLAIMER_TEXT`) → 연도 소개("{연도}년은 {간지}년, {띠} 해입니다", 입춘 기준 한 줄, 설날 기준 안내 한 줄) → 띠 목록 12 → 별자리 목록 12 → 지난 연도 링크(있을 때만) → `FaqComponent` → `CrisisResultNoticeComponent`(`FORTUNE_RESULT_DISCLAIMER_TEXT`).
- 띠 상세: h1 "{연도}년 {띠 이름} 운세" → 상시 면책 → 요약 → 띠 소개(해당 띠 출생 연도 목록, 1920년~기준 연도, 입춘 기준이며 1~2월생은 띠 계산기 `/tti-calculator` 링크) → 총운·4항목 → 신년 안내 문구 → 다른 띠 목록(현재 항목 표시) → `ResultNextLinksComponent` → FAQ → 하단 면책.
- 별자리 상세: 같은 구조(h1 → 상시 면책 → 요약 → 별자리 소개 → 총운·4항목 → ...). 소개는 `FORTUNE_STAR_SIGN_GUIDE_RANGES`의 일반 기간과 경계일은 별자리 계산기 `/star-sign-calculator` 링크(`FORTUNE_CALCULATOR_PATHS`).
- 입춘 날짜는 `getSolarTermTime`, 설날 날짜는 `getSeollalDate`로 만든다. 표 범위 밖 연도(입춘 2029년 이후)면 날짜 문장만 빼고 기준 설명은 남긴다.
- 재사용: `ContentWrapperComponent`, `TitleWrapperComponent`, `DisclaimerNoticeComponent`, `FaqComponent`, `CrisisResultNoticeComponent`, `JsonLdComponent`, `ResultNextLinksComponent`, `FORTUNE_ZODIAC`, `FORTUNE_STAR_SIGNS`, `FORTUNE_BREADCRUMB_GROUP`. 운세의 `FortuneDetailNoticeComponent`는 생년월일 입력 안내라 쓰지 않는다.
- 상태: 없음. 모든 값은 params와 상수에서 계산한다.

## SEO
| URL | title 초안 | description 초안 | JSON-LD | sitemap |
|---|---|---|---|---|
| `/fortune/new-year` | 2027 신년운세 - 띠별·별자리 2027년 운세 | 2027년은 정미년 양띠 해입니다. 12띠와 12별자리의 2027년 총운·재물·애정·직장·건강 흐름을 무료로 볼 수 있습니다. 오락·참고용 콘텐츠입니다. | Breadcrumb(홈 > 운세 > 신년운세), FAQ | 등록(`MENU_LIST` 경유) |
| `/fortune/new-year/2027` (최신 연도) | 위와 같음 | 위와 같음 | 위와 같음 | 제외(canonical이 허브) |
| `/fortune/new-year/{지난 연도}` | {연도} 신년운세 - … | 같은 템플릿 | Breadcrumb, FAQ | 등록 |
| `/fortune/new-year/2027/tti/goat` | 2027 양띠 운세 - 정미년 양띠 신년운세 | 2027년 양띠의 총운과 재물·애정·직장·건강 흐름. {요약} 오락·참고용 콘텐츠입니다. | Breadcrumb(… > 신년운세 > 양띠), FAQ 1~2문항(출생 연도, 띠 기준) | 등록 |
| `/fortune/new-year/2027/star-sign/aries` | 2027 양자리 운세 - 2027년 별자리 신년운세 | 2027년 양자리의 총운과 … {요약} 오락·참고용 콘텐츠입니다. | Breadcrumb, FAQ 1문항(기간) | 등록 |

- 메타는 모두 `buildMetadata()`. `ogImage.tag`는 "신년운세"로 준다(상세는 메뉴에 없어 생략하면 사이트명이 된다). keywords는 plan "검색 노출" 키워드를 연도 템플릿으로.
- canonical 중복: 경로 함수 하나가 "연도가 CURRENT_YEAR면 `/fortune/new-year`, 아니면 `/fortune/new-year/{연도}`"를 돌려주고 메타 pathname, Breadcrumb, 목록 링크가 모두 이 함수를 쓴다. 최신 연도 URL은 허브로 canonical이 가고 sitemap에서 빠진다. 연도가 바뀌면 지난 연도 URL은 자동으로 자기 canonical이 된다. 대안(최신 연도 URL을 307 redirect)은 연도마다 대상이 바뀌는 임시 redirect라 쓰지 않는다.
- sitemap: 허브는 `MENU_LIST` 항목으로 들어가고, `app/sitemap.ts`에 손 없는 날처럼 `getNewYearPaths()`(지난 연도 허브 + 공개 연도 상세 전부, 준비 중이면 빈 목록)를 합친다. 연도가 추가되면 자동으로 늘어난다.
- 메뉴 등록: 운세 그룹에 항목 하나(href `/fortune/new-year`, 라벨 "{CURRENT_YEAR} 신년운세"). 홈 그룹 카드, PC·모바일 메뉴, `/fortune` 허브 목록과 ItemList JSON-LD, OG 태그에 자동으로 나온다. 상세 24개는 메뉴에 넣지 않는다. sitemap 중복은 기존 `Set`이 제거한다.
- 내부 링크: 신년 → 기존은 `RESULT_NEXT_LINK_TARGETS`에 띠 상세 키(→ `/fortune/tti`, `/fortune/compatibility`)와 별자리 상세 키(→ `/fortune/star-sign`, `/fortune/compatibility`)를 더해 재사용한다. 기존 → 신년은 메뉴 등록으로 홈과 `/fortune`이 해결된다. `/fortune/tti`, `/fortune/star-sign`, 궁합 화면에 링크를 더하는 것은 plan 범위 밖이라 질문 4로 둔다.
- h1은 `TitleWrapperComponent` 하나. 본문 전부 서버 HTML.

## 보안
- 입력이 없고 params는 등록된 연도·slug 목록과 대조한 뒤에만 쓴다(`dynamicParams = false` + 조회 실패 시 `notFound()`).
- 문구는 React 텍스트로만 렌더링한다. HTML 문자열 삽입 없음(JSON-LD는 기존 컴포넌트).
- 시크릿·환경변수·브라우저 저장소·rate limit 대상 없음.

## 상업적 이용·라이선스
| 자료 | 출처 | 라이선스 | 상업적 이용 |
|---|---|---|---|
| 신년 문구 | AI 초안 + 사용자 검수, 자체 작성 | 자체 | 가능. 타 사이트 문장 참조 금지, 대표 문장 웹 검색 점검을 copy-log에 기록(한계 명시) |
| 입춘·설날 날짜 | 기존 KASI 공공데이터 표 | `THIRD_PARTY_NOTICES.md`에 이미 표기 | 가능(기존과 같음) |
| 아이콘 | lucide-react(기존 의존성) | ISC | 가능 |

- 개인정보 처리 없음. 새 라이브러리·폰트·이미지 없음. 법률 검토는 plan대로 운영자 위험 수용(`docs/fortune/plan.md` 결정 10).

## 테스트
- `apps/web/unit/fortune/fortune-new-year.test.ts` (AC-6 외): 2027 → 정미·goat, 2028 → 무신·monkey. SEO·FAQ·소개 템플릿에 2028을 넣으면 결과에 2028과 "무신"이 들어가고 2027이 없다. `source-scan.util`로 신년 web 파일과 core 신년 설정 외 파일에 "2027" 리터럴이 없음을 확인한다. 문구 본문에 4자리 연도·간지가 없다. 숨김 판정(필수 누락 시 제외, 선택 누락 시 절만 숨김), CURRENT_YEAR 경로 함수, 준비 중이면 sitemap 경로가 빈 목록.
- `apps/web/unit/fortune/fortune-new-year-copy.test.ts` (AC-7): 등록부 모든 문구와 신년 SEO·FAQ·안내 문구를 `unit/helpers/copy-check.util.ts`(`collectTexts`, `findForbidden`, `checkHabnidaStyle`)로 검사한다. 기준은 `FORTUNE_FORBIDDEN_TERMS`, `FORTUNE_FORBIDDEN_PATTERNS`(확정 어미), `FORTUNE_SAJU_REDUNDANT_TERMS`, 건강 항목에만 `FORTUNE_HEALTH_TERMS`, 그리고 copy-rule에 새로 두는 `FORTUNE_NEW_YEAR_FORBIDDEN_TERMS`("확률", "사주"). 기존 목록에 "확률" 단독이 없고 신년 화면은 사주 방식 안내가 없어 "사주"를 아예 쓰지 않으므로 신년 전용 목록으로 둔다. 금지어 "토정비결"·"예측"도 걸리므로 FAQ에 쓰지 않는다.
- 기존 `result-next-links.test.ts`는 새 키 2개를 자동으로 검사한다. E2E(AC-1~3)는 QA 담당.

## 담당별 작업 순서
- db: 없음.
- backend(core): 타입, 설정 상수(CURRENT_YEAR 2027, 준비 중 켬), 경로, 신년 util, copy-rule 추가, 문구 파일 틀(빈 항목)과 등록부.
- frontend(web): SEO·FAQ 상수와 seo util, 네 라우트와 컴포넌트, `MENU_LIST` 항목·아이콘·result-next-links·sitemap, 단위 테스트 2개. backend가 끝난 뒤 시작한다.
- 문구(PM 진행): 2027 띠·별자리 24개 AI 초안 → 사용자 검수 → `docs/new-year-fortune/copy-log.md` 기록. backend 틀이 나온 뒤 frontend와 동시에 진행한다.

## 파일 충돌 위험
- `packages/core/src/menu/menu.constant.ts`, `apps/web/src/app/sitemap.ts`, `apps/web/src/constants/result-next-links.constant.ts`, `menu-icon.constant.ts`: 다른 기능 작업과 겹치기 쉽다. 한 담당(frontend)만 고친다.
- `fortune-route.constant.ts`, `fortune-copy-rule.constant.ts`: 기존 운세 테스트가 import한다. 추가만 하고 기존 값은 바꾸지 않는다.
- 문구 파일(`new-year/*-2027.constant.ts`)은 문구 작업과 코드 작업이 동시에 고치지 않게 틀을 먼저 만들고 넘긴다.

## 결정 사항 (2026-12-08 사용자 승인)
1. 라우트: 안 A. `/fortune/new-year/[year]/tti/[slug]`.
2. 출시 목표: 2026-12-24 공개(늦어도 2027-01-01). 설은 2027-02-07이며(`getSeollalDate` 값, 합삭이 한국 시간 2월 7일 00:56) `getSeollalDate(2027)`로 단위 테스트에서 확인한다.
3. 문구 분량: 기본안. 요약 1문장(40~60자), 총운 3~4문장(약 250자), 재물·애정·직장·건강 각 2~3문장(약 120자). 상세 한 장 약 750자.
4. 기존 화면 링크: `/fortune/tti`, `/fortune/star-sign`, 궁합 화면에 신년 링크 한 줄을 넣는다. SEO 절의 "범위 밖" 문장은 이 결정으로 대체한다. frontend는 해당 화면의 기존 하단 링크 컴포넌트·상수를 먼저 확인해 재사용하고, 없으면 최소 한 줄만 더한다.
5. 공유 F-5: 1차 제외.
6. 새 고지 문구 승인: "이 내용은 띠(별자리)마다 서비스가 쓴 일반적인 한 해 흐름이며, 생년월일로 계산한 결과가 아닙니다. 같은 띠(별자리)에는 같은 내용이 보입니다." 보장 부정 고지는 금지어 "보장"을 피하려고 기존 `FORTUNE_RESULT_DISCLAIMER_TEXT`로 대신한다.
7. 상세 순서: 요약을 소개 앞으로(ui-ux-design 결정, 2026-12-08 승인).

## 작업 순서
티켓 4개(core 데이터·util, 문구 작성·검수, web 화면·SEO, 단위 테스트)라 dev-lead를 생략한다.
1. DB: 없음.
2. 백엔드(core): 위 backend 항목.
3. 문구와 프론트(web): 위 두 항목을 동시에 진행한다.
4. 사용자 화면 확인 → 준비 중 끔 → QA(E2E AC-1~3) → typecheck·lint.
