# e2e 큰 spec 합치기 기획서
<!-- 길이 상한 80줄. 부산물 문서 금지. -->

## 목표

같은 화면을 여러 test가 반복해서 여는 구간을 흐름 단위로 합쳐 전체 실행 시간과 test 수를 줄이고, 긴 흐름의 간헐 실패를 줄인다. 검사 범위(단언)는 줄이지 않는다.

## 범위

- 포함: `e2e/lotto.spec.ts`, `e2e/meal.spec.ts`, `e2e/tarot.spec.ts`, `e2e/fortune.spec.ts`, 공용 `e2e/helpers/common.util.ts`, `e2e/helpers/meal.util.ts`(재사용만).
- 제외: 앱 코드(`src/`), `playwright.config.ts`, 다른 spec(lucky-draw 등), `unit/`. 운빨 정리(`docs/archive/e2e-cleanup`, 33→21)처럼 단언을 unit으로 옮기거나 지우지 않는다.

## 기능 목록

| ID | 기능 | 우선순위 (필수/선택) |
|---|---|---|
| F-1 | spec 4개를 흐름 단위로 합치기(lotto → meal → tarot → fortune) | 필수 |
| F-2 | 공통 검사(h1 1개, 메타, JSON-LD)를 spec마다 한 번만 두기 | 필수 |
| F-3 | tarot 재방문 test의 reload 뒤 `waitForHydration` 추가(TODO 13번) | 선택 |

## 유저 스토리

- US-1: QA로서 같은 화면을 한 번만 열어 회귀 시간을 줄이고 싶다. 왜냐하면 test가 많아 실행이 느리고 간헐 실패 조사가 어렵기 때문이다.

## 현황 (합치기 전, 2026-11-30 기준)

| spec | 줄 | test 수 | 대표 중복 패턴 | 합치기 후보 |
|---|---|---|---|---|
| fortune | 671 | 15 (AC-1~15) | 운세 열기·동의 부여 헬퍼 14회 호출, 생년월일 입력 반복, h1·메타 검사 246·637행 | 15 → 8 |
| tarot | 400 | 9 | `openIdle(DAILY_PATH)` 6회, 재방문 test(171행)의 reload 뒤 hydration 대기 없음 | 9 → 5 |
| meal | 328 | 11 | `openPage` 9회, 320px 검사(241행)는 meal에만 있음 | 11 → 6 |
| lotto | 265 | 9 | `page.goto` 5회, 고지 문구 검사 2곳(36·74행), SEO 검사(189행) | 9 → 5 |
| 합계 | 1664 | 44 | | 44 → 24(추정) |

## 합치기 원칙

- 흐름 단위: 같은 화면에서 이어지는 단언은 한 test 안에서 `test.step`으로 묶는다. 새 test 제목에 옛 AC 번호를 모두 넣는다.
- 단언 보존: 옛 test의 단언을 버리지 않는다. 같은 검사가 두 번 있으면 한 곳만 남기고 대응표에 "중복 제거"로 적는다.
- 공통 검사(h1 1개, 메타, JSON-LD, 응답 상태)는 spec당 한 번만 둔다. `waitForHydration`, `watchPageErrors`, `declineCookies`, `recordRequests`, `meal.util.ts`를 재사용하고 새 헬퍼는 최소로 만든다.
- 다른 상태가 필요한 검사(JS 끔, 쿠키 거절, 320px 뷰포트, 고정 시계)는 합치지 않고 별도 test로 둔다.
- `@smoke`: 모바일 프로젝트는 `@smoke`만 돈다. 옛 smoke(fortune 2, tarot 2, meal 1, lotto 1)를 흡수한 새 test에 태그를 유지하고 개수는 6개를 넘기지 않는다.

## 대응표 (옛 test → 새 흐름, 줄 번호는 합치기 전 기준)

| spec | 새 흐름 ← 옛 test |
|---|---|
| lotto (5) | 생성 ← 36(@smoke)·107·150 / 채점 저장 ← 116 / 핫·콜드 ← 158 / 고지·FAQ ← 74·220 / 옛 URL·SEO ← 143·189 |
| meal (6) | 기본 추천 ← AC-1·6·8·10·12·23·24(40), AC-7 회전 중(84), AC-17~19 지도(204) / 끼니 변경 ← 66·127 / 조건 없음 ← 103 / 저장·권한·키보드 ← 142·164 / 320px·레이아웃 ← 241 / 주소·SEO ← 262·292 |
| tarot (5) | 오늘의 타로 ← 145·171·211 / 날짜 경계 ← 191 / 3장 ← 252 / 질문·위기 ← 284·317 / JS 끔·SEO ← 350·367 |
| fortune (8) | 허브·동의 ← AC-1·2 / 입력 오류·연령 ← AC-3·4 / 음력·저장소 ← AC-5·6 / 띠·별자리 ← AC-7·8·9 / 사주 결과 ← AC-10·11·12 / 시계 2029 ← AC-13 / JS 끔 ← AC-14 / 메타·sitemap ← AC-15 |

단언 한 줄 단위 상세 대응은 파일로 만들지 않고, QA 보고에 spec별 `expect` 줄 수 전후 비교와 함께 적는다.

## 진행 순서

1. 합치기 전에 4개 spec을 `pnpm exec playwright test e2e/<기능>.spec.ts --project=desktop`으로 한 번씩 돌려 실행 시간과 통과 여부를 기준값으로 적는다.
2. lotto → meal → tarot → fortune 순서로 한 spec씩 합친다.
3. spec 하나를 합친 뒤 그 spec만 desktop 실행과 mobile(`--project=mobile`, `@smoke`만) 실행을 한다. 실패하면 그 spec만 고친다.
4. 4개 모두 끝나면 `pnpm e2e:all`로 전체를 한 번 돌린다.

## 완료 조건 (AC)

- AC-1 [정적]: 대응표의 옛 test 44개가 모두 새 흐름 한 곳 이상에 있다. 누락 0. 중복 제거한 단언은 대응표에 적혀 있다.
- AC-2 [정적]: 고지·면책·상담전화·기준 안내 단언(fortune AC-12·14, lotto 36·74·220, meal 고지 문구)이 새 test에 그대로 남아 있다.
- AC-3 [E2E]: 4개 spec의 desktop 전체와 mobile `@smoke`가 통과한다. 전체 `e2e:all`도 한 번 통과한다.
- AC-4 [E2E]: QA 보고에 test 수(44 → 목표 24 안팎)와 spec별 실행 시간을 기준값과 나란히 적는다.
- AC-5 [정적]: 공통 검사(`toHaveCount(1)` h1, 메타, JSON-LD)가 spec 안에서 한 번만 나온다.

## 예외·빈 상태

- 흐름이 길면 실패 위치가 흐려진다. `test.step` 이름으로 어느 단계인지 보이게 한다.
- 고정 시계(fortune AC-13, 입춘 경계), 쿠키 거절, JS 끔은 상태가 달라 합치지 않는다.

## 검색 노출

- 없음. 내부 테스트 정리이며 앱 화면·문구·메타를 바꾸지 않는다.

## 법적·정책 요구사항

- 개인정보 수집: 없음. 테스트 생년월일은 기존처럼 가상 값을 쓴다.
- 고지 문구: 합친 뒤에도 기존 고지 단언이 남아야 한다(AC-2). 새 문구는 만들지 않는다.
- 상업적 이용 주의: 없음.

## 위험

- 간헐 실패 원인 후보: 전체 병렬(워커 3개)에서 점심 test가 가끔 실패(TODO 7번), tarot 재방문 reload 뒤 hydration 미대기(TODO 13번), `retries` 설정 없음.
- 긴 흐름은 timeout에 걸리기 쉽다. fortune은 120초, meal은 90초로 이미 올려 둔 상태다.

## 결정 사항 (2026-11-30, 사용자 승인)

1. 합친 흐름에서는 `expect.soft`를 쓴다(실패해도 뒤 단언을 계속 본다).
2. 320px 검사는 fortune·tarot·lotto에 넣지 않는다(검사 범위 확대는 이번에 하지 않는다).
3. 단언을 unit으로 옮기지 않는다. 삭제·이관은 0이다.
