# 이사 손 없는 날 설계서
<!-- 길이 상한 150줄. 부산물 문서 금지. -->

입력: `docs/no-son-days-2/plan.md` (결정 절까지 승인, 2026-12-01)
참고: `docs/archive/no-son-days/design.md` 7~9장(343~442행), `docs/conventions/code-style.md`, `seo.md`, `data-storage.md`

## 0. 사용자 결정 요청

### D-1. 이사 검색어("이사 길일", "이사하기 좋은 날")와 1차 금지어 검사
기획은 "좋은 날"을 title·keywords에만 쓰라고 하고(검색 노출 절), AC-6은 1차 금지어 검사 통과를 요구한다. 1차 금지어 목록에 `좋은 날`, `길일`이 있어 둘이 부딪힌다.

| 안 | 내용 | 장점 | 단점 |
|---|---|---|---|
| A (추천) | 검사 예외를 `MOVING.seo.title`과 `MOVING.seo.keywords[*]` 두 위치의 두 구절("이사 길일", "이사하기 좋은 날")로만 둔다. description·본문·FAQ는 그대로 검사 | 기획 검색 노출 절과 맞음. 본문 단정 표현은 계속 막힘 | 테스트에 위치 한정 예외가 생김 |
| B | 두 구절을 쓰지 않는다. title·keywords는 "이사 날짜", "이사 손없는날"만 | 검사 규칙 변경 없음 | 핵심 검색어 일치가 줄어듦 |

### D-2. 구조화 데이터
| 안 | 내용 | 장점 | 단점 |
|---|---|---|---|
| A (추천) | BreadcrumbList + FAQPage(`jsonLdFaq`, 화면에 보이는 FAQ 3개와 같은 문장) | 사이트 19개 페이지와 같은 패턴. 결정 1 "FAQ로 허브와 겹침을 줄인다"와 맞음 | FAQ 리치 결과는 Google이 제한적으로만 보여 줌 |
| B | BreadcrumbList만 (1차와 같음) | 가장 단순 | FAQ가 구조화 데이터로 전달되지 않음 |

## 1. 폴더 구조
새 파일 4개, 이동 1개. 계산은 기존 `no-son-days.util.ts`에 함수 하나만 더한다.

```
src/app/no-son-days/moving/page.tsx                                     (새) NoSonDaysMovingPage
src/features/no-son-days/moving/components/root.component.tsx           (새) NoSonDaysMovingComponent, 서버
src/features/no-son-days/moving/components/upcoming-list.component.tsx  (새) NoSonDaysMovingUpcomingListComponent, 클라이언트
src/features/no-son-days/constants/no-son-days-moving.constant.ts       (새) NO_SON_DAYS_MOVING, 이사 문구 전부
src/features/no-son-days/hub/hooks/use-korea-today.hook.ts → shared/hooks/ (이동, 내용 그대로)
```

고칠 파일: `no-son-days.util.ts`(함수 추가), `no-son-days.type.ts`(타입 추가), `no-son-days-route.constant.ts`(경로·앵커 상수), `no-son-days-seo.util.ts`·`shared/components/breadcrumb.component.tsx`·`app/no-son-days/[year]/page.tsx`(breadcrumb 인자), `shared/components/rule-guide.component.tsx`(section id), `hub/components/root.component.tsx`·`year/components/root.component.tsx`(링크), `hub/components/today-calendar.component.tsx`(훅 경로), `src/constants/menu.constant.ts`, `src/constants/menu-icon.constant.ts`, 테스트 3개(11장).

- `[year]`와 `moving`은 형제 라우트다. Next.js는 정적 세그먼트를 먼저 고르고 `[year]`는 `dynamicParams = false`라 충돌이 없다.
- 일일 운세의 `getDailyLuckUpcomingNoSon`(7일 창 방식)은 기획 범위 밖이라 새 함수로 바꾸지 않는다.

## 2. 데이터 저장 위치
| 데이터 | 위치 | 이유 |
|---|---|---|
| 손 없는 날 목록 | 계산값 (기존 음력 표 + 새 함수) | 1차 계산 그대로. 새 데이터 없음 |
| 이사 문구(제목, 설명, FAQ, 일정 고지, SEO, 링크 라벨)와 목록 개수 6 | 코드 상수 `no-son-days-moving.constant.ts` | 모두에게 같고 거의 안 바뀜. AC-6 "상수 파일 한 곳", 결정 3 |
| 사용자 데이터 | 없음 | 입력·저장 키 없음 (AC-7) |

## 3. API 계약
없음.

## 4. DB 스키마
없음.

## 5. 계산 함수 계약 (확정)
`no-son-days.util.ts`에 추가: `getUpcomingNoSonDays(from: CalendarYmdType, count: number): NoSonUpcomingDaysType`

| 항목 | 규칙 |
|---|---|
| 반환 타입 | `no-son-days.type.ts`에 `NoSonUpcomingDaysType` 추가. 필드 `days: readonly NoSonDayInfoType[]`(날짜 오름차순), `isRangeEnd: boolean` |
| 당일 포함 | `from`이 손 없는 날이면 `days[0]`이 `from`이다 (결정 3) |
| 탐색 범위 | `from`과 2026-01-01 중 늦은 날부터 2049-12-31까지 하루씩. `count`개를 채우면 멈춘다. 날짜 정보는 기존 `infoFromJdn`을 쓴다 |
| 범위 끝 | 2049-12-31까지 `count`개를 못 채우면 있는 만큼 돌려주고 `isRangeEnd = true` (AC-4) |
| `from`이 2050년 이후 | `days = []`, `isRangeEnd = true` |
| `from`이 2025년 이전 | 2026-01-01부터 센다. 운영에서는 생기지 않지만 null 없이 처리 |
| `count` | 호출부는 상수 6만 넘긴다. 1 이상 정수를 전제로 하고 따로 검사하지 않는다 |

## 6. 프론트 구조
- 페이지 `/no-son-days/moving`: 서버 컴포넌트, `revalidate = 3600`(허브와 같음). `getKoreaYmd()`로 서버 기준 오늘을 구해 넘긴다.
- 오늘 보정: ISR 캐시는 방문이 뜸하면 하루 넘게 낡아 지난 날짜가 목록에 남을 수 있다. 허브처럼 목록 컴포넌트만 클라이언트로 두고 `useKoreaToday`로 마운트 후 보정한다. 훅은 두 화면이 쓰므로 `shared/hooks/`로 옮긴다(code-style 위치 규칙). 첫 렌더는 서버 값이라 목록이 서버 HTML에 들어간다(AC-5).
- 컴포넌트 트리 (배치·모양은 ui-ux-design.md가 정한다):
  - `NoSonDaysMovingPage` (서버, app): `ContentWrapperComponent type=NO_SON_DAYS`
    - `JsonLdComponent` BreadcrumbList (+ D-2 A안이면 FAQPage)
    - `NoSonDaysBreadcrumbComponent` 홈 / 손 없는 날 달력 / 이사 날짜
    - `TitleWrapperComponent` h1 하나, 바로 아래 `NoSonDaysDisclaimerNoticeComponent` (재사용, AC-1)
    - `NoSonDaysMovingComponent` (서버, moving/root), props `serverToday`
      - `NoSonDaysMovingUpcomingListComponent` (클라이언트), props `serverToday`. h2 목록 제목, 항목마다 양력·요일·음력(`NO_SON_DAYS_VIEW.dateLine` 재사용, 윤달 "윤"). 첫 항목이 오늘이면 `NO_SON_DAYS_VIEW.calendar.legend.today`("오늘") 표시. `isRangeEnd`면 범위 끝 안내
      - 일정 고지 문장 (목록 바로 아래)
      - 이사 관례 설명 (h2) + 허브 계산 설명 앵커 링크 `/no-son-days#<rule-guide id>` (F-2)
      - FAQ (h2, 질문 3개)
      - `NoSonDaysBottomNoticeComponent` (재사용, 하단 고지 + 출처, F-3)
- 상태: 오늘은 훅(첫 렌더 서버 값), 목록은 `getUpcomingNoSonDays(today, listCount)`를 렌더링 중 계산. 저장 상태·React Query·zustand·Context 없음.
- 광고: 레이아웃 배너만(1차 연도 화면과 같음). `AdFitSlotComponent` 추가 없음.
- breadcrumb: `buildNoSonDaysBreadcrumb` 인자를 `year?: number`에서 마지막 항목 `current?: { name, pathname }`로, 컴포넌트 props를 `year`에서 마지막 라벨 `current?: string`으로 바꾼다. 연도 화면은 지금과 같은 값(JSON-LD "{year}년 손 없는 날", 화면 "{year}년")을 넘긴다. 기존 호출부는 연도 page 하나다.
- 내부 링크: 허브 root(연도 링크 아래)와 연도 root(`backToHub` 링크 옆)에 이사 페이지 링크 1개씩. 이사 페이지에서는 허브 계산 설명 앵커 1개. 연도 페이지로 가는 링크는 넣지 않는다.
- 메뉴: `손 없는 날` 그룹 items에 1개 추가(href `/no-son-days/moving`, label "이사 날짜", icon `Truck`, `colorClass` 기존과 같음, description·example은 이사 문구). `menu-icon.constant.ts`에 lucide `Truck` 등록. 그룹 수 7 유지(AC-7).

## 7. 문구 상수와 copy-rule
`NO_SON_DAYS_MOVING` 한 객체에 `view`(h1·설명·목록 제목·범위 끝 안내·링크 라벨), `guide`(관례 설명), `faq`(3쌍), `schedule`(일정 고지), `seo`, `listCount`를 둔다. 경로 `NO_SON_DAYS_MOVING_PATH`와 계산 설명 앵커 id는 `no-son-days-route.constant.ts`에 둔다. 고지는 1차 `NO_SON_DAYS_NOTICE`를 그대로 쓴다(AC-6 네 요지).

초안 (최종 문구는 ui-ux 단계에서 다듬되 아래 규칙을 지킨다):
- h1 "이사 날짜 손 없는 날", 설명 "오늘부터 가까운 손 없는 날 6일을 양력 날짜와 음력 날짜로 보여 줍니다."
- 목록 제목 "다가오는 손 없는 날", 범위 끝 "표시 범위(2049년 12월 31일) 안에서는 여기까지입니다."
- 일정 고지 "실제 이사 날짜는 업체 일정과 계약 조건에 따라 달라질 수 있으니 업체와 확인해 정해 주세요." (결정 5)
- 관례 설명 "이사 날짜를 정할 때 손 없는 날을 고르는 것은 오래 이어져 온 민간 풍습입니다. 방향을 옮겨 다니며 사람의 일을 방해한다고 여긴 존재가 없는 날이라는 이야기에서 나왔다고 전해집니다. 날짜 계산 기준은 손 없는 날 달력의 계산 설명에서 볼 수 있습니다."
- FAQ 1 "이사할 때 손 없는 날은 언제인가요?" / "음력 날짜의 끝자리가 9 또는 0인 날(음력 9일, 10일, 19일, 20일, 29일, 30일)입니다. 위 목록에서 오늘부터 가까운 날을 양력으로 볼 수 있습니다."
- FAQ 2 "왜 이사할 때 손 없는 날을 보나요?" / "민간 풍습으로 전해지는 관례입니다. 과학적으로 검증된 것이 아니므로 참고로만 보고 일정과 형편에 맞게 정해 주세요."
- FAQ 3 "손 없는 날이 아니면 이사하면 안 되나요?" / "그렇지 않습니다. 손 없는 날은 풍습에 따른 참고 기준이며, 다른 날을 피해야 한다는 뜻이 아닙니다."
- copy-rule: `NO_SON_DAYS_FORBIDDEN_TERMS`를 그대로 쓴다. 검사는 공백을 지운 문자열도 보므로 "이사 업체"는 `이사업체`로 걸린다. 일정 고지·FAQ는 "업체"만 쓴다. "예약", "복", "보장", "좋다", "가장 싼" 같은 효과·가격 표현을 쓰지 않고, 손 없는 날이 아닌 날을 "나쁜 날"로 부르지 않는다.

## 8. SEO
| URL | title | description | JSON-LD | sitemap 등록 |
|---|---|---|---|---|
| `/no-son-days/moving` | 이사 손 없는 날 - 이사하기 좋은 날, 다가오는 손없는날 목록 (D-1 B안이면 "이사 날짜 손 없는 날 - 다가오는 손없는날 목록") | 이사 날짜를 고를 때 많이 찾는 손 없는 날을 오늘부터 가까운 순서로 6일, 양력·요일·음력 날짜와 함께 보여 줍니다. 이사에 손 없는 날을 보는 민간 풍습과 계산 기준도 정리했습니다. | BreadcrumbList (홈 > 손 없는 날 달력 > 이사 날짜). D-2 A안이면 FAQPage 추가 | 등록. `MENU_LIST` 항목으로 자동 포함, 우선순위 0.9(기존 정규식). `sitemap.ts` 수정 없음 |

- `buildMetadata()` 사용, `pathname` `/no-son-days/moving`. `ogImage` `{ alt: '이사 날짜 손 없는 날' }`, tag는 `getOgTag`가 메뉴 항목 라벨을 찾는다.
- keywords: 이사 날짜, 이사 손없는날, 이사 손 없는 날, 이사 길일, 이사하기 좋은 날 (D-1 B안이면 뒤 두 개 제외). 허브 title과 겹치지 않는다.
- 서버 HTML: 고지, 목록(서버 기준 오늘), 관례 설명, FAQ, 하단 고지. 클라이언트에서만: 오늘 보정. h1 하나, 목록·관례·FAQ 제목은 h2. `comingSoon` 없음.

## 9. 보안
- RLS 해당 없음. 새 환경변수·`NEXT_PUBLIC_` 없음. 입력란·경로 파라미터 없음.
- XSS: 화면 문자열은 상수와 계산 숫자뿐. `dangerouslySetInnerHTML`은 기존 `JsonLdComponent`만.
- API 남용: API 없음, ISR로 요청마다 서버 계산이 돌지 않는다. 브라우저 저장소 사용 없음.

## 10. 상업적 이용·라이선스
| 자료 | 출처 | 라이선스 | 상업적 이용 |
|---|---|---|---|
| 음양력 표 | 1차와 같은 한국천문연구원 음양력 정보(공공데이터포털) | 1차 검토 그대로 | 1차 결정 따름 (결정 7) |
| `Truck` 아이콘 | lucide-react (설치됨) | ISC | 가능. 라이선스 문서 갱신 불필요 |
| 이사 관례 문구 | 자체 작성 | 민속 관념, 저작권 대상 아님. 업체 달력 문장 복사 금지 | 가능 |

- 개인정보 처리 없음. 약관·방침·COMPLIANCE 변경 없음(AC-7). 업체 링크·배너 없음. AdFit 점술 심사 기준은 배포 전 PM 확인(기획).

## 11. 테스트 위치
- 단위 `unit/no-son-days/no-son-days-rule.test.ts`에 추가 (AC-3, AC-4): 2026-12-01 기준 6개·오름차순·모두 손 없는 날, 기준일이 손 없는 날이면 첫 칸이 기준일, 기준일이 손 없는 날이 아니면 첫 칸이 `getNoSonTodayStatus`의 다음 날과 같음, 2049년 12월 하순 기준 6개 미만·`isRangeEnd` 참, 2050-01-01 기준 빈 목록·참.
- 단위 `unit/no-son-days/no-son-days-copy.test.ts` 수정 (AC-6): 검사 대상에 `MOVING` 추가, D-1 A안이면 위치 한정 예외 두 구절. 기존 그룹 수 1 검사는 그대로 통과한다.
- E2E `e2e/no-son-days.spec.ts`에 추가 (AC-1, AC-2): `page.clock`으로 날짜 고정 후 h1 아래 고지, 목록 6개와 음력 표기, 320px 가로 스크롤 없음, 2049-12-25 고정 시 범위 끝 안내, 헤더 메뉴 "이사 날짜"로 이동. 기존 헤더 한 줄 검사도 통과해야 한다.
- 정적 (AC-5, AC-7): QA가 page 코드에서 `buildMetadata`, h1 수, JSON-LD, `comingSoon` 부재, 입력란·저장 키 부재를 확인.

## 12. 담당별 작업 순서
- db: 없음.
- backend: 없음.
- frontend: 아래 작업 순서 전부.

## 13. 파일 충돌 위험
- `menu.constant.ts`, `menu-icon.constant.ts`: 동시에 진행 중인 `docs/date-tools/`, `docs/dream-expand/`가 메뉴를 건드리면 충돌한다. 메뉴 수정은 한 기능씩 한다.
- `no-son-days.util.ts`, `no-son-days.type.ts`: `features/daily-luck`이 import한다. 기존 함수는 바꾸지 않고 추가만 한다.
- 훅 이동과 `today-calendar.component.tsx` import, breadcrumb 인자 변경과 `[year]/page.tsx`·`breadcrumb.component.tsx`·`no-son-days-seo.util.ts`는 각각 한 작업에서 같이 고친다.
- `e2e/no-son-days.spec.ts`, `unit/no-son-days/*`: 1차 테스트와 같은 파일. 기존 테스트를 지우지 않는다.

## 작업 순서
티켓 4개, frontend 단독(DB·백엔드 없음). 위에서 아래 순서로 한다.
1. 계산: `getUpcomingNoSonDays`와 `NoSonUpcomingDaysType` 추가, 단위 테스트(11장 rule).
2. 문구: `no-son-days-moving.constant.ts`, 경로·앵커 상수, copy 테스트 수정(D-1 결과 반영).
3. 화면: 훅 이동, breadcrumb 인자 변경, rule-guide id, moving page·root·목록 컴포넌트, 메타·JSON-LD(D-2 결과 반영). 1·2 뒤.
4. 연결: 메뉴 항목·아이콘, 허브·연도 링크. 3 뒤. 끝나면 사용자 화면 확인 후 QA가 E2E 추가.
