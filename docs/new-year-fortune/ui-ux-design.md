# 신년운세 UI/UX 디자인 명세
<!-- 길이 상한 100줄. 부산물 문서 금지. -->

입력: `docs/new-year-fortune/plan.md`, `docs/new-year-fortune/design.md`(프론트 구조, SEO, 결정 사항 1~7). 참고: `docs/conventions/design-system.md`, `docs/fortune/ui-ux-design.md`(기록표, 면책 상자, 링크 모양). `ui-ux-pro-max` 참고 안 없음. 새 토큰·디자인 시스템 변경 제안 없음. 작성일 2026-12-08.

## 디자인 방향

"해마다 한 장씩 철하는 연간 기록지". 기존 운세 화면의 종이 위 연구 노트 톤을 그대로 쓰고, 연도 소개와 요약 블록에만 `menu-fortune` 옅은 면을 준다. 붉은색·금색을 쓰면 다른 메뉴와 다른 사이트처럼 보인다.

- 개성은 두 곳에만: 허브 목록의 올해 띠 칸(메뉴색 테두리), 상세의 요약 블록. 나머지(고지 상자, 목록, FAQ, 하단 면책)는 기존 운세 체계를 쓴다.
- 띠·별자리 아이콘과 새 이미지는 만들지 않고 이름과 요약 글자로 보인다(승인된 S7 A, design.md 라이선스 절).

## 색상

| 용도 | 토큰 | 비고 |
|---|---|---|
| 페이지 배경, h1 | `bg-background` (`ContentWrapperComponent type="fortune"`), h1 `text-menu-fortune` | |
| 본문, 요약, 이름 | `text-foreground` | |
| 설명, 고지, 목록 요약, 별자리 기간 | `text-muted-foreground` (`bg-background`·`bg-card` 위에서만) | 종이 약 5.0:1, card 약 5.4:1 |
| 요약 블록 | `bg-menu-fortune/10 border border-menu-fortune/30`, 글자 `foreground` | 약 10.4:1 |
| 올해 띠 칸 | `border-menu-fortune bg-menu-fortune/10`, 칸 안 글자 전부 `foreground` | `muted-foreground`는 `/10` 면에서 약 4.2:1이라 금지 |
| 현재 항목(다른 띠·별자리 목록) | `border-menu-fortune bg-menu-fortune/10 font-semibold text-foreground` | 운세 선택 칩 규칙과 같다 |
| 목록 칸, 고지 상자, 연도 소개 패널 | `bg-card border-border` | 그림자 없음 |
| 링크, 포커스 링 | `text-primary underline underline-offset-4`, `ring-ring` | |

## 타이포그래피·간격

Pretendard Variable. 제목·고지·링크에 `break-keep`. 연도·날짜·기간은 `tabular-nums whitespace-nowrap`.

| 요소 | 굵기 | 크기 | 줄 간격 |
|---|---|---|---|
| h1 | 700 | `TitleWrapperComponent` 그대로 | 기본 |
| h2 | 600 | `text-xl sm:text-2xl` | `leading-tight` |
| h3(항목 이름, FAQ 질문) | 600 | `text-lg` | `leading-snug` |
| 연도 소개 첫 문장, 요약 블록 | 500 | `text-lg sm:text-xl` | `leading-8` |
| 본문(총운, 항목, 소개) | 400 | `text-base` | `leading-7`, `max-w-[68ch]` |
| 목록 칸 이름 / 요약 | 600 / 400 | `text-base` / `text-sm` | `leading-snug` / `leading-6` |
| 고지, 보조 문장 | 400 | `text-sm` | `leading-6` |

- 본문 `mx-auto max-w-4xl px-4`, 섹션 사이 `space-y-10`, 안 `space-y-4`.
- 반경: 목록 칸·고지 상자 `rounded-lg`, 연도 소개 패널·요약 블록 `rounded-panel`, 다른 항목 칩 `rounded-md`. 터치 영역 `min-h-11`, 칸 간격 `gap-3` 이상.

## 화면별 레이아웃

공용 목록 `new-year-list`는 `variant`로 card(허브: 이름 + 요약, 별자리는 기간)와 compact(상세: 이름만)를 낸다. 새 컴포넌트는 없다.

### 허브 (`/fortune/new-year`, `/fortune/new-year/[year]`)

- h1 "2027 신년운세", 설명 "2027년 띠별·별자리별 한 해 흐름을 읽어 봅니다."
- 연도 소개(패널 `bg-card`): 첫 문장 "2027년은 정미(丁未)년, 양띠 해입니다." 보조 두 줄 "띠는 입춘({날짜})을 기준으로 나눕니다." "설날({날짜})을 새해로 보는 방식도 있어, 1월과 2월 초에 태어났다면 띠가 다를 수 있습니다. 헷갈리면 띠 계산기에서 확인해 보세요."(띠 계산기는 링크). 표 범위 밖 연도면 날짜를 괄호째 뺀다.
- h2 "띠별 신년운세" + 목록 12, h2 "별자리별 신년운세" + 목록 12. 지난 연도가 있을 때만 h2 "지난 신년운세" + 링크 줄("2026 신년운세").
- 목록은 1열, sm(640px~) 2열, lg(1024px~) 3열. 올해 띠 칸은 이름 아래 `text-xs` "2027년 띠 해" 한 줄을 더한다(색만으로 구분하지 않기).

### 띠 상세 (`/fortune/new-year/[year]/tti/[slug]`)

- h1 "2027년 양띠 운세", 설명 "정미년 양띠의 한 해 흐름입니다." 이어서 상시 면책.
- 요약 블록(h2 없음, `<p>`): 허브 목록 한 줄과 같은 글. 상시 면책 바로 아래, 소개 앞.
- 띠 소개 h2 "양띠는 몇 년생인가요?" 본문: 출생 연도를 쉼표로 이은 한 문단(1920년~기준 연도), 입춘 기준 한 줄, 1~2월생은 띠 계산기 링크.
- h2 "총운" 본문. h2 "항목별 흐름" 아래 h3 재물·애정·직장·건강. md 이상은 `grid-cols-[8rem_minmax(0,1fr)] gap-x-8`, 행 `border-t border-border py-5`(운세 결과 기록표와 같은 틀). 모바일은 한 열.
- 신년 안내(제목 없음): `rounded-lg border border-border bg-card p-4 text-sm` + 앞에 `Info` 16px `aria-hidden`. 문구(design.md 결정 6) "이 내용은 띠마다 서비스가 쓴 일반적인 한 해 흐름이며, 생년월일로 계산한 결과가 아닙니다. 같은 띠에는 같은 내용이 보입니다."
- h2 "다른 띠의 2027년 운세" + compact 목록 12(현재 띠 포함, 표시). 모바일 3열, sm 4열, lg 6열. 이어서 `ResultNextLinksComponent`, FAQ, 하단 면책.

### 별자리 상세 (`.../star-sign/[slug]`)

- 띠 상세와 같은 순서(h1 → 면책 → 요약 → 소개 → ...). h1 "2027년 양자리 운세", 설명 "양자리의 2027년 한 해 흐름을 읽어 봅니다."
- 소개 h2 "양자리는 언제 태어난 별자리인가요?" 본문: 일반 기간 "3월 21일~4월 19일"(`FORTUNE_STAR_SIGN_GUIDE_RANGES`), 경계일 출생은 별자리 계산기 링크 한 줄.
  안내 문구는 "띠"를 "별자리"로 바꾼 같은 문장. 다른 목록 h2 "다른 별자리의 2027년 운세".

### 기존 화면의 신년 링크 한 줄

- 대상: `/fortune/tti`, `/fortune/star-sign`, 궁합 화면(`FortuneTodayLinkComponent`·`FortuneCompatibilityLinkComponent`와 같은 줄 틀 재사용).
- 모양: 안내 한 줄(`text-sm text-muted-foreground`) 아래 링크 한 줄(`text-primary underline underline-offset-4`, `min-h-11`). 위치: 기존 링크 묶음의 마지막 줄, 가이드 위. 결과 입력 영역 안에는 넣지 않는다.
- 문구: 안내 "한 해의 흐름은 신년운세에서 볼 수 있습니다." 링크 "2027 신년운세 보기"(`/fortune/new-year`). 궁합 화면 안내는 "각자의 한 해 흐름은 신년운세에서 볼 수 있습니다."
- 준비 중이면 세 화면 모두 숨긴다(메뉴·sitemap과 같은 기준).

## 컴포넌트 상태

- 목록 칸(card): `border-border bg-card`. hover `border-primary`(배경·글자색 그대로). focus `ring-2 ring-ring ring-offset-2 ring-offset-background`. 항목이 없으면 칸 대신 목록과 h2를 숨긴다.
- 현재 항목 칩(compact): 링크 아님, `aria-current="true"`, 포커스 대상 아님.
- 항목 절(재물 등): 문구가 비면 그 절만 숨기고, 넷 모두 비면 h2 "항목별 흐름"도 숨긴다.
- 문구 없는 띠·별자리: 상세는 404, 허브·다른 목록에서 칸을 뺀다. 빈 칸이나 "준비 중" 칸을 두지 않는다.
- 두 목록이 모두 비는 허브: `text-sm text-muted-foreground` 한 줄 "지금 볼 수 있는 신년운세가 없습니다."(방어용)
- 준비 중 noindex 미리보기: h1 위에 `rounded-lg border border-border bg-card px-4 py-3 text-sm text-foreground` 한 줄 "준비 중인 미리 보기 화면이며 검색에는 노출되지 않습니다." 준비 중이 꺼지면 사라진다. "준비 중" 배지는 쓰지 않는다(`SECTION_BADGE_COLOR.fortune` 대비 미달, fortune ui 명세 Q4).

## 인터랙션·애니메이션

목록 칸 hover·focus 테두리 색 전환만 있다(기존 `MenuListComponent`와 같은 방식). `transition-colors` 150ms, `motion-reduce:transition-none`. 진입 페이드와 그 밖의 모션은 없다.

## 접근성

- 명도 대비: 색상 표의 조합만 쓴다. `muted-foreground`는 `bg-menu-fortune/10` 위에 쓰지 않는다. 올해 띠·현재 항목은 테두리 + 글자("2027년 띠 해", `aria-current`)로 색 외 단서를 둔다. 다크 모드는 쓰지 않는다(`dark:` 없음).
- 키보드: 탭 순서는 화면 순서(소개 링크, 목록 칸 12, 목록 칸 12, FAQ). 현재 항목 칩은 탭 정지가 아니다. FAQ는 `<details>`.
- 라벨: h1 하나. 목록은 `<section aria-labelledby>` 안 `<ul>`·`<li>`·`<Link>`, 링크 이름은 보이는 글자(이름 + 요약). 아이콘은 `aria-hidden`. 소개·기간 문장은 서버 HTML이라 JS 없이 읽힌다.

## 결정 사항 (2026-12-08 사용자 승인)

1. 허브 목록: B안. 1열·2열·3열, 이름 + 요약.
2. 진입 페이드: 없음.
3. 상세 순서: 요약 블록을 띠·별자리 소개 앞(상시 면책 바로 아래)으로 올린다. design.md에 반영함.
4. 준비 중 미리보기 문구와 기존 화면 신년 링크 문구: 위 문구 그대로 승인.
