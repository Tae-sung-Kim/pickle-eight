# 화면 간 값 전달 설계서
<!-- 길이 상한 150줄. 부산물 문서 금지. -->

입력: `docs/screen-handoff/plan.md` (열린 질문 1~6은 사용자가 추천안으로 확정)

## 폴더 구조

- 새 파일: `src/lib/screen-handoff.ts`(공용 메모리 저장소), `src/components/common/screen-handoff-link.component.tsx`(공용 클라이언트 링크)
- 나머지는 기존 파일 수정. 새 화면·새 라우트 없음. 테스트는 `unit/screen-handoff/screen-handoff.test.ts`, `e2e/screen-handoff.spec.ts`
- 전제: 날짜 계산기(`src/features/date-tools/date/`)와 띠·별자리 계산기(`src/features/fortune/sign-calculator/`)는 미커밋 상태지만 작업 트리에 있는 그대로 쓴다.

## 공용 모듈

`src/lib/screen-handoff.ts` (lib 단일 모듈이라 접미사 예외). React 밖 모듈 변수 슬롯 하나 `{ target, value }`만 둔다.

- 값 타입 `ScreenHandoffType`: `key`(문자열)와 선택 항목 `isEarlyYear`(불리언)만. 생년월일·시각 필드는 타입에 두지 않는다.
- `setScreenHandoff(target, value | null)`: target은 도착 경로(링크 href와 같은 문자열). 슬롯을 덮어쓴다. null이면 비운다.
- `takeScreenHandoff(target, keys)`: 슬롯을 읽고 **항상 비운다**. target이 같고 key가 `keys`(도착 화면의 허용 목록) 안에 있을 때만 `{ key, isEarlyYear }`를 돌려주고, 아니면 null. isEarlyYear는 true일 때만 true. 반환 key 타입은 keys의 원소 타입으로 좁힌다.
- 호출 위치 규칙: set은 클릭 핸들러에서만, take는 도착 컴포넌트의 마운트 effect에서만 부른다. 렌더 중 호출 금지(서버 렌더에서 모듈 변수가 요청 사이에 공유되는 것과 StrictMode 이중 렌더를 둘 다 피한다).
- StrictMode: take effect는 `useRef` 가드로 한 번만 실행한다. 이중 effect 실행 때 ref와 state가 유지되므로 첫 실행에서 받은 값이 남고, 두 번째 실행은 아무것도 하지 않는다(가드가 없으면 두 번째 take가 직후에 set한 값을 지울 수 있다. 아래 ②).
- 동의 게이트: 궁합·운세 Panel은 동의 후에만 마운트되므로 take도 그때 일어난다. 동의 화면은 같은 SPA 안에서 sessionStorage만 바꾸고 새로고침하지 않으므로(`features/fortune`에 reload·router 호출 없음 확인) 슬롯이 그대로 남는다.
- 소멸: 새로고침·새 탭(모듈 재평가), take(도착), 다른 도착 화면의 take(target 불일치로 비움).

`ScreenHandoffLinkComponent`('use client'): next/link Link 속성에 `handoff: ScreenHandoffType | null`을 더한다. 클릭 시 기존 onClick을 먼저 부르고, handoff가 있고 수정키·가운데 클릭이 아니면 `setScreenHandoff(href, handoff)`. href·텍스트·class는 그대로라 서버 HTML이 바뀌지 않는다. 서버 컴포넌트에서도 직렬화 가능한 handoff만 넘기면 쓸 수 있다.

## 연결별 변경

| # | 출발 (변경 요지) | 도착 (변경 요지) |
|---|---|---|
| ① | `sign-calculator/components/result.component.tsx`: 운세 Link를 ScreenHandoffLink로, `FortuneCompatibilityLinkComponent`에 handoff 전달. 결과가 single일 때만 `{ key }`, 띠는 `isEarlyYear` 포함. 시각 모름(후보 2개)은 handoff null(어느 쪽인지 추측하지 않는다). `root.component.tsx`가 제출한 birthKey의 월이 1~2이면 isEarlyYear를 prop으로 넘긴다 | 운세: tti·star-sign `panel.component.tsx` / 궁합: 두 궁합 `panel.component.tsx` (아래 공통) |
| ② | tti·star-sign `panel.component.tsx`: 펼친 키가 바뀌는 곳(칩 클릭, 찾기 결과, 도착 take 직후)에서 `setScreenHandoff(궁합 경로, key 또는 null)`. 페이지의 서버 링크(`app/fortune/tti/page.tsx:86`, `star-sign/page.tsx:88`)는 그대로 둔다. isEarlyYear는 넘기지 않는다 | 궁합 panel |
| ③ | `daily-luck/card/components/link.component.tsx`: Link를 ScreenHandoffLink로, `handoff` prop(기본 null) 추가. `fortune-block.component.tsx`가 `{ key: selection.key }` 전달 | tti·star-sign 운세 panel |
| ④ | `dream/constants/dream-route.constant.ts`에 `DREAM_TTI_KEY_BY_SLUG`(11개: cow→ox, sheep→goat, chicken→rooster, 나머지 같은 이름) 추가. `tti-link.component.tsx`(서버 유지)가 ScreenHandoffLink에 매핑 key를 넘긴다. 매핑 없으면 null | tti 운세 panel |
| ⑤ | `shared/components/compatibility-result.component.tsx`: earlyYear 타입에 선택 `handoff` 추가, Link를 ScreenHandoffLink로. `compatibility-tti/.../panel.component.tsx`가 1~2월 사람의 key(첫 사람 우선) 전달 | tti 운세 panel |
| ⑥ | `daily-luck/card/components/meal-block.component.tsx`: 링크 두 곳에 `mealKey ? { key: mealKey } : null` | `meal/roulette/components/root.component.tsx` |
| ⑦ | `date-tools/date/components/diff.component.tsx`: `DateToolsDateNextLinkComponent`에 `dateKey` prop, 있으면 href 끝에 `?date=`. 기간 결과의 링크는 제거(결정 5). `shift.component.tsx`가 `result.dateKey` 전달 | `no-son-days/hub/components/today-calendar.component.tsx` 외 (아래) |

도착 공통: 마운트 effect에서 ref 가드 후 take 한 번. 허용 key 목록은 각 화면의 기존 상수(`FORTUNE_ZODIAC`, `FORTUNE_STAR_SIGNS`, `MEAL_LIST`)에서 뽑는다. take가 null이면 지금과 같은 빈 상태.
- 운세 panel: 받은 key로 펼침 상태를 칩 선택과 같게 바꾸고(count+1), ②의 궁합 슬롯도 같은 key로 set한다.
- 뭐 먹지: 기존 `setMeal(key)` 한 번. 필터는 사용자가 그 끼니를 직접 고른 것과 같은 기본 동작(`SET_MEAL`)을 따르고, 같은 끼니면 아무 일도 없다.
- 띠 운세 도착(①·⑤)에는 1~2월 여부를 넘기지 않는다. 띠 운세 목록이 입춘 기준 안내(`FORTUNE_CALC_BASIS_TTI`)를 누구에게나 항상 보여 주고, 표시 여부로 갈리는 구조가 없다.

## 궁합 key 시작 (F-3)

`use-compatibility-flow.hook.ts`:
- 액션 `START_FIRST { key, isEarlyYear }` 추가. `step === 'first'`이고 `person.step === 'input'`(에러 없음)일 때만 `{ step: 'second', first: { key, isEarlyYear, otherKey: null }, person: 초기값 }`로 간다. 그 밖의 상태에서는 무시한다.
- 훅은 `startFirst(key, isEarlyYear)`를 반환한다. 첫 사람은 생년월일 제출을 거치지 않으므로 연령 확인이 생략되고, 두 번째 사람은 기존 SUBMIT 흐름(연령 확인 포함) 그대로다.
- 결과의 입춘 안내는 기존 `first.isEarlyYear || second.isEarlyYear` 조건 그대로라 AC-4가 추가 코드 없이 맞는다. "다시 입력"(RESET)은 빈 첫 단계로 돌아간다.
- 두 궁합 panel은 take 결과로 `startFirst`를 부른다. 별자리는 isEarlyYear false.

## 손 없는 날 `?date=` (F-2)

- 기존 date-tools 쿼리 패턴과 같다: 마운트 후 effect에서 `window.location.search`를 읽는다. 서버는 쿼리를 보지 않으므로 허브의 ISR(`revalidate = 3600`)과 서버 HTML이 그대로다.
- 검증: `no-son-days.util.ts`에 `parseNoSonDateParam(값)` 추가. `@/lib/date`의 `parseDateKey`(형식·실존 날짜) 후 2026~2049 범위 밖이면 null.
- `today-calendar.component.tsx`: 받은 날짜가 있으면 initialMonth를 그 달로 계산해 넘긴다. 기존 `syncToday` 보정 effect가 처음 달 변경을 받아 커서를 옮기므로 `use-calendar-month.hook.ts`는 고치지 않는다.
- "그 날 표시": `calendar.component.tsx`·`calendar-grid.component.tsx`에 선택 prop `markedKey` 추가. 그 칸에 `ring-primary` 테두리와 sr 문구, 범례 한 줄(표시가 있을 때만). 문구는 `no-son-days-view.constant.ts`에 추가하고 기존 금지어 검사를 통과해야 한다.
- 연도 화면·이사 화면은 쿼리를 읽지 않는다.

## 데이터 저장 위치

| 데이터 | 위치 | 이유 |
|---|---|---|
| 띠·별자리 key, 1~2월 여부, 끼니 key | 모듈 메모리(React 밖 변수) | AC-5·AC-6: 새로고침하면 사라져야 하고 저장소 사용 금지 |
| 손 없는 날 날짜 | URL 쿼리 `?date=` | 일반 날짜(개인정보 아님), plan 범위 |
| 꿈 소재 → 띠 key 매핑 | 코드 상수 | 모두에게 같은 고정 데이터 |

sessionStorage·localStorage·쿠키·IndexedDB·Supabase는 쓰지 않는다.

## API 계약

없음.

## DB 스키마

없음.

## 프론트 구조

- 페이지: 서버 컴포넌트 page.tsx는 변경 없음. 바뀌는 것은 클라이언트 컴포넌트와 공용 링크.
- 컴포넌트 트리: 출발 링크 → ScreenHandoffLinkComponent(클릭 시 set) → 도착 root → (동의 게이트) → Panel(마운트 effect에서 take).
- 상태 위치: 넘기는 값은 모듈 슬롯, 도착 뒤에는 각 화면의 기존 state(useReducer·useState)로 옮긴다.

## SEO

| URL | title | description | JSON-LD | sitemap 등록 |
|---|---|---|---|---|
| `/fortune/tti`, `/fortune/star-sign`, `/fortune/compatibility/*`, `/meal`, `/dream/[slug]`, `/no-son-days`, 계산기 3종 | 변경 없음 | 변경 없음 | 변경 없음 | 변경 없음 |

- 서버 HTML의 링크 href는 모두 그대로(쿼리·해시 없음, AC-81 유지). 예외는 클라이언트에서만 그리는 날짜 이동 결과의 `/no-son-days?date=` 하나. canonical은 `/no-son-days` 그대로라 쿼리 주소가 따로 색인되지 않는다.

## 보안

- 시크릿·환경변수·서버 코드 변경 없음. 네트워크 요청 추가 없음.
- 입력 검증: 메모리 값은 도착 화면의 허용 key 목록으로만 통과(모르는 key는 빈 상태, AC-8). `date`는 형식·실존·범위 검증 후에만 사용하고 화면에는 숫자로 다시 만든 값만 쓴다.
- XSS: 쿼리 값을 HTML로 넣지 않는다. href는 계산 결과의 `YYYY-MM-DD` 문자열로만 만든다.
- 개인정보: 넘기는 값은 key·1~2월 여부·끼니·일반 날짜뿐. 개인정보처리방침 174~183행("생년월일 미저장")은 저장소를 쓰지 않으므로 수정 불필요.
- rate limit: 해당 없음(API 없음).

## 상업적 이용·라이선스

| 자료 | 출처 | 라이선스 | 상업적 이용 |
|---|---|---|---|
| 없음(새 라이브러리·폰트·이미지·데이터 없음) | - | - | - |

## 테스트 계획

- 단위 `unit/screen-handoff/screen-handoff.test.ts`: take 후 재take null, target 불일치·모르는 key는 null이고 슬롯 비움, isEarlyYear 강제 불리언, `START_FIRST` 정상·무시 상태, `parseNoSonDateParam`(형식 오류, 2월 30일, 범위 밖), 꿈 `isTtiAnimal` 11개가 모두 매핑되고 값이 `FORTUNE_ZODIAC` key인지.
- E2E `e2e/screen-handoff.spec.ts`: AC-1~7. AC-5는 주소·storage·cookie·요청 URL에 생년월일 문자열이 없음을 확인. AC-6 새로고침·뒤로 가기.
- 기존 수정: `e2e/date-tools.spec.ts:450`의 `/no-son-days$` 기대값을 `?date=` 포함으로, 기간 결과에 링크가 없음을 반영.
- 정적: AC-9는 서버 링크 href와 page.tsx 무변경을 코드로 확인.

## 담당별 작업 순서

- db: 없음
- backend: 없음
- frontend: 아래 작업 순서 T1~T4

## 파일 충돌 위험

- `src/features/fortune/tti/components/panel.component.tsx`, `star-sign/components/panel.component.tsx`: ②의 출발과 ①③④⑤의 도착이 겹친다. 한 담당이 한 번에 고친다.
- `compatibility-link.component.tsx`: 운세 page(서버)와 계산기 결과(클라이언트) 양쪽에서 쓴다. handoff는 선택 prop이라 page는 안 고친다.
- `daily-luck/card/components/link.component.tsx`: tarot-block도 쓴다. 기본값 null로 동작 유지.
- `diff.component.tsx`·`shift.component.tsx`·`e2e/date-tools.spec.ts`: date-tools-2 미커밋 작업과 같은 파일. 그 작업이 끝난 상태 위에서 고친다.

## 위험

- ②는 선택만 해도 슬롯에 값이 들어간다. 궁합 링크를 누르지 않고 다른 길로(메뉴 등) 같은 SPA 안에서 궁합에 가면 마지막 선택이 채워질 수 있다. 다른 도착 화면을 거치면 지워지고, 새로고침·직접 주소에서는 생기지 않는다(AC-6·7 충족). 문제가 되면 궁합 링크를 클라이언트로 바꿔 클릭 때만 확정하는 방식으로 올린다.
- 도착 값은 마운트 effect에서 적용되므로 빈 상태가 한 프레임 보일 수 있다.
- 궁합 key 시작은 첫 사람 연령 확인을 건너뛴다(AC-1 승인 사항).

## 작업 순서

티켓 4개라 dev-lead 생략. DB·백엔드 없음.
1. T1 공용: `src/lib/screen-handoff.ts`, `screen-handoff-link.component.tsx`, 단위 테스트 일부.
2. T2 운세·궁합(T1 뒤): compat 훅 `START_FIRST`, 운세 panel 2개, 궁합 panel 2개, compatibility-link·compatibility-result, 계산기 result·root (①②⑤).
3. T3 조합·꿈·뭐 먹지(T1 뒤, T2와 병렬): daily-luck link·fortune-block·meal-block, dream 매핑·tti-link, meal root (③④⑥).
4. T4 날짜(T1과 무관, 병렬 가능): date-tools diff·shift, no-son-days util·today-calendar·calendar·grid·view 문구 (⑦).
5. QA: 단위 → `e2e/screen-handoff.spec.ts`, `e2e/date-tools.spec.ts` 수정.
