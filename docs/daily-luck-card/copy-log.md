# 오늘의 운빨 카드 새 문구 로그

상태: 초안, 사용자 검수 완료(2026-11-30) (AI 작성). 위치: `src/features/daily-luck/constants/daily-luck.constant.ts`, `src/constants/home.constant.ts`(`HOME_DAILY_LUCK_LINK`).

- DAILY_LUCK_SEO: title, description, heading, headerDescription, keywords 5개, ogAlt, ogTag
- DAILY_LUCK_TEXTS.tarot: title, empty, drawLink, detailLink
- DAILY_LUCK_TEXTS.fortune: title, selectLabel, placeholder, ttiGroup, starSignGroup, emptyNotice, luckyColor, luckyNumbers, announceSuffix, detailLink
- DAILY_LUCK_TEXTS.meal: title, note, link
- DAILY_LUCK_TEXTS.noSon: yes, no, lunar
- DAILY_LUCK_TEXTS: shareEmpty, loading
- DAILY_LUCK_GUIDE: 제목, 항목 5개(날짜, 타로, 운세와 행운 색·숫자, 손 없는 날, 점심 메뉴 후보)의 본문과 링크 문구 4개
- DAILY_LUCK_SHARE_TARGET.text, DAILY_LUCK_SHARE_FRAME.featureName
- HOME_DAILY_LUCK_LINK: label, description
- 확정 문구(검수 불필요): DAILY_LUCK_NOTICE (plan 확정 결정 6)

## 추가 (초안, 사용자 검수 완료(2026-11-30))

- DAILY_LUCK_GUIDE.note: "각 값을 어떤 기준으로 정하는지 알려 드립니다." (앞서 빠뜨림)
- (끼니 시각대별로 아래 항목 변경, 맨 아래 "메뉴 끼니" 절 참고)
- HOME_DAILY_LUCK_LINK (`src/constants/home.constant.ts`, 홈 요약 카드): label "오늘의 운빨 요약 카드", description "오늘의 날짜, 손 없는 날, 점심 메뉴 후보를 한눈에 봅니다.", tarotButton "타로 뽑으러 가기", fortuneButton "운세 보러 가기", allButton "전체 카드 보기"

## 메뉴 끼니 (초안, 사용자 검수 완료(2026-11-30))

- DAILY_LUCK_TEXTS.meal.titles: "오늘의 아침 메뉴", "오늘의 점심 메뉴", "오늘의 저녁 메뉴" (기존 meal.title 대체)
- DAILY_LUCK_TEXTS.meal.note: "돌림판 결과와 다를 수 있고, 메뉴는 식사 시간대에 따라 바뀌어요" (기존 문구 대체)
- 끼니 기준(한국 시간): 아침 04:00~10:59, 점심 11:00~15:59, 저녁 16:00~03:59

## 홈 손 없는 날 7일 줄 (초안, 사용자 검수 완료(2026-11-30))

- NO_SON_DAYS_VIEW.home (`src/features/no-son-days/constants/no-son-days-view.constant.ts`): upcoming "앞으로 7일 손 없는 날", calendarButton "손 없는 날 달력 보기", separator " · ", date(월, 일, 요일) 형식 "12/2(수)"
- 다음 줄 제목은 기존 NO_SON_DAYS_VIEW.next.heading "다음 손 없는 날" 재사용

## 메뉴 후보 3개 (2026-11-30, 초안, 사용자 검수 완료(2026-11-30))

기획: `docs/daily-luck-meal-picks/plan.md`. 위치: `DAILY_LUCK_TEXTS.meal`(`daily-luck.constant.ts`).

- `candidates`: "후보". 홈 줄은 "오늘의 점심 메뉴 후보: A · B · C"로 조립한다.
- `separator`: " · "
- `primary`: "대표 메뉴", `alternative`: "대안"
- 공유 이미지는 메뉴 이름 칩 3개만 쓰고 라벨을 더하지 않는다.
