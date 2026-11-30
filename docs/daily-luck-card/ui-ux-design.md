# 오늘의 운빨 카드 UI/UX 디자인 명세
<!-- 길이 상한 100줄. 부산물 문서 금지. -->

입력: `docs/daily-luck-card/plan.md`(AC 번호만), `docs/daily-luck-card/design.md`(우선). 참고 안(ui-ux-pro-max)은 받지 않았다. 사용자 결정: 운세 칸은 띠·별자리 선택과 동의 뒤에만, 공유는 타로를 뽑은 뒤에만, 운세 칸은 선택됐을 때만 카드에 포함, FAQ 없음, 헤더 메뉴 없음.

## 변경 기록 (개정 2)

1. 색: 블록별 4색 제목·왼쪽 세로선·큰 제목을 없앴다. 카드 전체 색은 `menu-lucky` 하나, 블록은 구분선과 메뉴 아이콘으로 나눈다.
2. 링크 2개("오늘의 타로 뽑으러 가기", "돌림판으로 다시 뽑기")를 밑줄 텍스트에서 기존 `Button` outline 모양으로 바꿨다.
3. "타로를 뽑으면 이미지로 저장할 수 있어요" 안내를 카드 밖에서 타로 블록 안(미뽑기 상태)으로 옮겼다.
4. "값 기준 안내"를 `CollapsibleComponent`로 접는다(서버 HTML 유지). 카드 안 블록은 접지 않는다.
5. 공유 이미지도 한 색 규칙으로 맞췄다(행 왼쪽 선 제거, 구분선 통일).

## 디자인 방향

"오늘 하루치 연구 기록 한 장". 종이 위에 같은 틀의 블록을 쌓고 색은 가지색 하나만 쓴다. 이유: 블록마다 색을 주면 위계가 단조롭다. 위계는 색이 아니라 크기(타로 값이 가장 큼)와 구분선으로 만든다. 개성은 화면이 곧 공유 카드 미리보기라는 한 곳에만 둔다.

## 색상

| 용도 | 토큰 | 이유 |
|---|---|---|
| 카드 패널, 구분선, 보조 글자 | `card`, `border`, `muted-foreground` | tti 패널(`rounded-panel border bg-card p-5 sm:p-8`)과 같다 |
| 블록 아이콘, 선택된 띠·별자리 항목(`bg-menu-lucky/10`) | `menu-lucky` 하나 | 카드 강조색 하나. 공유 카드 accent `lucky`와 같은 색 |
| 블록 제목, 값 글자 | `foreground` | 제목은 색 없이 크기로만 위계를 만든다 |
| 링크 버튼, 포커스 링 | `Button` outline 기본 토큰, `ring` | 메뉴와 상관없이 기본 규칙 |
| 공유 카드 | `share-card-*`, accent `lucky` | 고정 색, 다크 모드 무관 |

새 토큰: 없음.

## 타이포그래피

Pretendard 하나, 숫자 `tabular-nums`, 행운 숫자만 `font-mono`.

| 요소 | 크기 | 줄 간격 |
|---|---|---|
| 블록 제목 (h2) | `text-lg` semibold(기존 큰 제목에서 축소) | leading-snug |
| 타로 카드 이름 | `text-xl sm:text-2xl` semibold | leading-tight |
| 운세 선택 이름, 메뉴 이름 | `text-lg` semibold | leading-snug |
| 본문(요약) | `text-base`, 최대 `68ch` | leading-7 |
| 보조(방향, 안내, 고지) | `text-sm` muted | leading-6 |

## 간격·그리드

- 한 열, 데스크톱도 `max-w-2xl` 가운데. 블록 사이 `border-t border-border pt-6`과 `space-y-6`, 블록 안 `space-y-3`. 모바일 `p-5`, `sm:p-8`.
- 터치 대상 `min-h-11`. 320px 가로 스크롤 없음(`min-w-0 break-keep`).

## 화면별 레이아웃 (`/daily-luck`)

1. `PageHeaderComponent`: breadcrumb 홈 > 오늘의 운빨 카드, H1, 소개 한 문장.
2. 카드 패널 한 장, 위에서 아래로: 날짜 줄(한국 날짜 + 손 없는 날 여부, 범위 밖이면 여부만 뺌) / 타로 / 운세(선택 입력, 동의 게이트, 결과, 행운 색·숫자 한 줄) / 메뉴 / 고지 한 줄(`border-t pt-4 text-sm muted`, 패널 맨 아래).
3. 공유 영역: 패널 바로 아래. 타로를 뽑았을 때만 `SharePanelComponent`, 아니면 그리지 않는다.
4. 값 기준 안내: `CollapsibleComponent level={2}`, 기본 접힘, 접혀도 보이는 `note`는 한 줄. 맨 아래.

- 블록 제목 줄: 아이콘(`aria-hidden`, `size-5`, `text-menu-lucky`) + h2. 아이콘은 `MENU_ICONS`의 해당 메뉴(손 없는 날, 타로, 운세, 뭐 먹지) 것을 그대로 쓴다. 이유: 색 대신 아이콘으로 구분하고 메뉴와 같은 그림을 쓴다.
- 행운 숫자는 로또 공처럼 보이지 않게 둥근 배경 없이 "3, 7" 글자.
- 운세 선택: `Select` 하나(그룹 "띠" 12, "별자리" 12), 제목 아래. 값은 상태에만 둔다. 고르면 같은 자리에서 동의 게이트가 열리고 동의 후 결과가 아래에 나온다. 다시 고르면 결과가 바뀐다. 선택 해제는 없다.
- 링크 버튼: `Button asChild variant="outline"` + `next/link`, `className="min-h-11 w-full sm:w-auto"`. 이유: 눌러야 하는 곳처럼 보이되 채운 primary는 아낀다. 타로·운세의 "자세히 보기"는 `variant="ghost" size="sm"` + `min-h-11`(글자만, 새 아이콘 없음). 광고 오클릭 방지로 버튼과 광고 슬롯 간격은 기존 레이아웃을 유지한다.

### 빈 상태

문구는 제안이며 상수로 옮겨 copy 테스트를 통과해야 한다.

| 블록 | 상태 | 표시 |
|---|---|---|
| 타로 | 미뽑기 | "오늘의 카드를 아직 뽑지 않았어요." + outline 버튼 "오늘의 타로 뽑으러 가기"(`/tarot/daily`) + muted 한 줄 "타로를 뽑으면 카드를 이미지로 저장할 수 있어요." |
| 타로 | 있음 | 이름, 정·역방향, 첫 문장, ghost "자세히 보기" |
| 운세 | 미선택 | Select와 "띠나 별자리를 고르면 오늘의 운세가 나와요." |
| 운세 | 선택, 동의 전 | Select 아래에 기존 `FortuneConsentGateComponent` 그대로 |
| 운세 | 동의 후 | 총운 요약, 행운 색·숫자, ghost "자세히 보기" |
| 메뉴 | 후보 있음 | 메뉴 이름 → muted "돌림판 결과와 다를 수 있어요" → outline 버튼 "돌림판으로 다시 뽑기"(`/meal`) |
| 메뉴 | 후보 없음 | 블록·안내 숨김, 버튼만 남김 |
| 날짜 키 null | 값 칸 | `animate-pulse` 스켈레톤, 높이 유지 |

안내 위치 이유(변경 3): 공유가 막힌 원인이 타로이므로 행동 버튼 바로 아래에 둔다.

## 공유 카드 이미지 (540x675 확인)

틀은 `ShareCardFrameComponent`(머리 배지가 유일한 색, `lucky`). 본문 약 440x410px. `w-full` 세로 스택, 행 사이 `border-t border-share-card-border`, 행별 색·왼쪽 선 없음. 행 이름은 16px muted, 아이콘·제목 태그·링크·모션 없음, 글자 16px 이상.

- 운세 있음: 날짜+손 없는 날(20px bold) / 타로(이름 24px bold, 방향 16px, 첫 문장 18px 최대 2줄) / 운세(선택 이름, 요약 최대 2줄, 행운 색·숫자 한 줄) / 메뉴(이름 18px, 후보 없으면 삭제). 합계 약 340px.
- 운세 없음: 운세 행만 빼고 타로 첫 문장 20px 최대 4줄, 행 간격 `gap-6`. 자리 표시 문구 없음.
- 손 없는 날 범위 밖이면 여부 없이 날짜만.

## 컴포넌트 상태

링크 버튼은 Button 기본(hover `bg-accent`, focus ring). Select hover는 `border-menu-lucky/60`, focus는 `ring-2 ring-ring`. 값 기준 안내는 기존 접힘 동작. 공유 패널은 기존 상태 그대로. disabled·에러 상태 없음(순수 계산, 서버 호출 없음). 로딩·빈 상태는 위 표.

## 인터랙션·애니메이션

스켈레톤(`animate-pulse` + `motion-reduce:animate-none`, 로딩 표시 경우)과 기존 Select 열림(tw-animate-css, 오버레이 경우)만 쓴다. `<details>` 접기는 기존 컴포넌트 그대로. 그 외 없음: 값이 바로 나오는 정보 화면이고 타로 뒤집기는 `/tarot/daily` 연출이라 중복하지 않는다.

## 접근성

- 명도 대비: `menu-lucky`는 종이 배경 4.5:1 이상. muted 글자는 `text-sm` 이상. 공유 카드는 고정 색.
- 키보드: DOM 순서 = 화면 순서. Select는 Radix 기본 키. "동의하고 시작" 직후에만 운세 h2로 포커스 이동(tti root와 같음).
- 라벨: 블록은 `section aria-labelledby`. 아이콘은 `aria-hidden`, 블록 의미는 h2 글자가 전달. 버튼 글자가 목적지를 설명한다. `aria-live="polite" sr-only`에 운세 선택·결과 변경 때만 알림. 손 없는 날 여부는 글자로 전달.

## 기존 디자인 시스템 변경 제안 / 열린 질문

없음.
