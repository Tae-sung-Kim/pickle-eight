# 남은 작업 한눈에 (2026-11-30 기준)

배포는 끝났다(사용자 확인 2026-11-30, 시행일 2026-11-30). 수동 확인과 문구 최종 읽기도 끝났다. **급하게 더 만들 코드 작업은 없다.** 오늘 끝낸 것: zod 4, 공용 컴포넌트·copy-rule 합치기(`NoscriptNotice` 3종 포함), 공유 이벤트(`track`)와 `manifest.ts`, 뭐 먹지 메뉴 3차(아침 100·점심 140·저녁 200), 운빨 카드 메뉴 후보 3개, `/meal` 결과 카드와 공유 이미지의 "다른 후보", e2e 큰 spec 합치기. 남은 것은 아래 순서다(커밋·배포는 끝났고 git 상태는 clean).

## 1. 지금 (사용자)

1. 배포 직후: 구글·네이버 sitemap 재수집(`/daily-luck`, `/meal`, `/lucky-draw/*`, `/`, `/lotto`, `/fortune/compatibility*`, `/no-son-days*`), 파비콘 색인 재요청, `/manifest.webmanifest` 응답 확인.
2. AdFit 심사 기준(점술·운세, 뽑기·룰렛 연상, 저녁 야식 카테고리의 술안주 메뉴) 확인. 막히면 수익에 직접 영향이 있다.
3. Vercel 요금제에서 커스텀 이벤트(`track('share', …)`)가 보이는지 확인한다(Pro에서만 보일 수 있음).

## 2. 배포 후 1~2주 관찰 (사용자, 숫자를 가지고 와서 다음 작업을 정한다)

- 검색어별 노출·클릭("로또" 변화, 홈 title에 로또를 다시 넣을지), 광고 eCPM·체류시간, `share` 이벤트 수, `/daily-luck` 페이지뷰와 재방문, `/meal`에서 "다른 후보"가 체류시간을 늘렸는지.
- 이 숫자로 정할 코드 작업: 홈 화면 추가 안내 문구, 결과 화면 "다음 기능" 링크 문구·위치, 운빨 카드 헤더 노출, 손 없는 날 2차(황도 등, 키워드 검색량 먼저), 뭐 먹지 추가 개선. 푸시·회원가입·이메일 구독은 만들지 않기로 했다.

## 3. 후순위 (급하지 않음)
- 새 문구 검수(메뉴 3차, 운빨 카드 메뉴 후보, `/meal` "다른 후보")와 눈으로 볼 것(외국 음식 이름 지도 검색, 점심 140칸 돌림판, 공유 이미지의 긴 이름·후보 칩)은 사용자가 확인 끝냈다(2026-11-30). `copy-log.md`의 "검수 대기" 표시는 "검수 완료"로 바꿨다.

- 공용 합치기에서 남은 것은 손 없는 날 `disclaimer-notice`뿐이다(aside+아이콘이라 모양이 달라 일부러 안 합침). 2026-12-01에 dream·fortune·tarot `disclaimer-notice`, fortune·tarot `result-notice`, lucky-draw `result-notice`도 공용으로 합쳤다.
- e2e 합치기 뒤 남은 주의: `tarot` 질문·위기 흐름이 한 번 간헐 실패했다(재현 안 됨). `lotto` 생성 흐름은 `test.setTimeout(90_000)`을 넣었다. 다시 나오면 원인을 확인한다.
- 보안: Next.js는 `16.4.6`이 최신이라 올릴 게 없다. 남은 audit 1건은 `minimatch`(보통, 개발 환경 전용 `swagger-ui-react` 하위)로 상위 패키지가 고칠 때까지 기록만 한다.
- 다국어(맨 뒤, 리서치부터). 로또 QR은 취소.

## 4. 결정 끝난 것 (다시 묻지 않기)

- FAQ 삭제 후보 D-6, D-14, D-16은 이미 삭제돼 있다. 운빨 카드 문체는 사이트 규칙(짧은 화면 메시지·공유 문구는 해요체, 안내·고지는 합니다체)과 같아서 통일하지 않는다. `/meal` 입력란 순서는 의도대로다(사용자 확인). `/meal` 공유 이미지에는 카테고리 칩·점심운·날씨를 넣지 않고 대안 메뉴만 넣는다(사용자 결정, 개인 정보·지역 노출 방지와 공유 메시지 단순화).
- 하네스를 다른 프로젝트에 옮기는 안내는 이 저장소에 두지 않는다(사용자 결정, 이식 문서를 일부러 삭제함).

# 다음 기능 (리서치 → 기획 순서로 진행)

우선순위(2026-11-24 사용자 지정): 궁합 테스트 → 공유 기능(끝남) → 나머지. 다국어는 맨 뒤. 2026-11-30 점검: 새로 시작할 후보는 아래 2번(손 없는 날 2차)뿐이다(3번 로또 QR은 취소, 4번 메뉴 추가는 3차까지 끝남). 문구 검수·수동 확인·배포·날씨 출시 차단 항목은 모두 끝났다.

1. 공유 기능 후속: 타로 공유는 2026-11-26에 개발했다(`docs/share-tarot/`). 궁합 공유 연결은 2026-11-26에 끝났다(`docs/share-compatibility/`). 제외 유지: 사주, 꿈 해몽, 로또 기록·채점·분석·시뮬레이터.
2. 손 없는 날 달력 2차 후보(큰 작업이다. 후보 4종이 성격이 달라 전체 흐름을 거치므로 가장 작은 것부터 하나씩 쪼개서 진행한다. 건제12신은 출처마다 기준이 달라 기준 결정이 먼저이고, 생기복덕·생년월일은 입력이 생겨 개인정보 부담이 커지며, 공휴일은 특일 API 키와 출처 표기가 필요하다. `docs/research/auspicious-days.md` 참고): 황도·건제12신·생기복덕·생년월일 기능, 공휴일, 길일(이사·결혼·개업) 달력. 이름 궁합은 보류.
3. 로또 QR 코드: 하지 않기로 했다(사용자 결정 2026-11-30). 이 사이트는 운빨 서비스가 중심이고 로또 비중이 낮으며, 내 번호 저장이 이미 있고 공식 서비스가 더 잘 제공한다. 라이브러리·카메라 권한 헤더·약관 변경 비용도 크다.
4. 뭐먹지 메뉴를 더 늘리려면 새 기획이 필요하다. 2026-11-30 기준 아침 100, 점심 140, 저녁 200개다(`docs/archive/menu-add/plan.md`, `docs/archive/menu-add-2/plan.md`, 3차는 `docs/archive/menu-meals/copy-log.md`). 그 밖에 이 사이트에 맞는 메뉴를 계속 추가한다.
5. 홈 재구성 후속(`docs/home-reposition/`):
   - 푸터·헤더 로고가 로또 공 모양(`lotto-ball`, 숫자 8)이다. 홈 톤에 맞게 바꿀지 별도 작업으로 정한다.
   - PC 헤더 1024px·1280px에서 드롭다운(특히 운빨 뽑기)이 화면 안에 열리는지 브라우저로 확인한다. 헤더 메뉴가 한 줄이고 넘치지 않는 것은 손 없는 날 e2e로 확인했다(7그룹).
6. 뭐 먹지 지도 검색 메모: 처음에는 "내 위치 공유로 주변 검색"을 원했으나 카카오·네이버·구글 웹 검색 URL이 좌표 기준 주변 검색을 공식 지원하지 않아 동네 이름 입력으로 정했다(2026-11-24). 위치 권한은 쓰지 않는다. 나중에 지도 서비스가 웹 URL 좌표 검색을 지원하면 좌표 방식을 다시 검토한다.
7. 다국어 지원 검토: 일단 영어만. 맨 마지막에 진행한다. 리서치부터 시작한다.
   - 어떤 메뉴가 영어 사용자에게 의미가 있는지 나눈다. 한국 전용(로또, 사주, 한국식 메뉴, 카카오·네이버 지도)과 그대로 쓸 수 있는 것(운빨 뽑기, 타로 등)을 구분한다.
   - 주소 구조(`/en` 하위 경로 등), `hreflang`·sitemap·메타데이터, 라이브러리 선택(Next.js App Router i18n, 예: `next-intl`)과 새 라이브러리 라이선스 문서 갱신 여부를 조사한다.
   - 약관·방침·법적 고지(영어판), 광고(AdFit은 국내 중심이라 영어 방문자용 광고 정책), 번역 품질과 문구 검수 방식, 서비스 문구 금지어 검사(`copy-rule`)의 영어판 필요 여부를 확인한다.

# 나중에 확인할 일

0. 2050년이 가까워지면 음력 표(`src/constants/lunar-table.constant.ts`, 1919~2049)를 한국천문연구원 자료로 늘린다. 만 나이·변환기·손 없는 날이 이 표에 묶여 있다.
1. README 정리: 기능을 추가할 때마다 계속 갱신한다.
2. SEO 확인: 구글, 네이버 URL 관리. 점심 공개 후 sitemap 등록을 다시 본다.
3. 전체적인 문구 정리.
4. 타로, 운세: 개발 완료 후 전체적으로 검증이 필요하다.
5. 루트 404 화면(`src/app/not-found.tsx`)에 꿈 해몽 허브 링크 추가 검토. 사이트 전체 화면이라 사용자 승인이 필요하다.
6. 루트 `src/app/loading.tsx` 스트리밍 영향 점검 (전 페이지 영향, 별도 작업으로 로또 포함 검토 필요)
   - JS를 끄면 본문이 `hidden` 영역에 남아 보이지 않는다. 서버 HTML에는 본문이 있다(2026-11-05 알려진 한계 수용, `docs/tarot/status.md`).
   - 없는 주소(404)에서 로드 직후 h1이 잠깐 2개로 잡혔다가 1개로 돌아온다(모바일에서 간헐적, 운영 빌드 확인).
7. 기존 e2e 중복 정리: QA 범위 규칙은 2026-11-24에 `CLAUDE.md`, `.claude/agents/qa.md`, `.claude/agents/planner.md`에 반영했다. 운빨 뽑기 e2e는 새 규칙으로 정리했다(33개에서 21개).
   - 큰 spec(`fortune`, `tarot`, `meal`, `lotto`)은 2026-11-30에 흐름 단위로 합쳤다(`docs/archive/e2e-merge/plan.md`). 합친 흐름은 `expect.soft`를 쓴다. 합치다 `lotto` 생성 흐름에 `test.setTimeout(90_000)`을 넣었고, `tarot` 질문·위기 흐름이 한 번 간헐 실패했다(`requests` 4건, 재현 안 됨). 다시 나오면 원인을 확인한다.
   - 같은 화면을 여러 테스트가 반복해서 여는 곳, 공통 검사(h1, 메타, 320px)가 페이지마다 반복되는 곳을 흐름 단위로 합친다.
   - 점심 e2e가 전체 병렬 실행에서만 가끔 실패했다(qa 실행에서 한 번, 단독 실행과 이후 전체 실행은 통과). 다시 나오면 원인을 확인한다.
   - `e2e/meal-location.spec.ts`의 "AC-1, 2, 3, 7, 8" 흐름이 리뷰 수정 직후 여러 spec을 같이 돌릴 때 2번 실패했다(오류 내용은 못 잡음). 단독 실행과 반복 54회(워커 6개)는 모두 통과했다. 다시 나오면 원인(입력 blur 반영, 서버 부하)을 확인한다.
   - `docs/_templates/plan.md`의 AC 표에는 검증 층 태그(`[E2E]`, `[단위]`, `[정적]`) 열이 아직 없다. 넣을지 정한다(규칙 문서라 승인 필요).
8. API 요청 제한 보강: 트래픽이 늘거나 CSV 내보내기 남용이 보이면 검토한다.
   - 지금은 서버 메모리(Map)로 세서 Vercel 인스턴스끼리 공유되지 않는다 (`src/app/api/lotto/draws/route.ts`, `export/route.ts`).
   - 순서: Vercel Firewall rate limit 규칙(코드 변경 없음, 요금제 확인) → 안 되면 Upstash Redis + `@upstash/ratelimit`.
9. 전체적인 불필요한 파일 및 코드 확인
   - 2026-11-30: 뭐 먹지·운빨 뽑기의 `status`, `noscript-notice`, `disclaimer-notice`를 `src/components/common/`으로, 두 copy-rule의 공통 금지어를 `src/constants/copy-rule-common.constant.ts`로 합쳤다. 남은 것: 손 없는 날 `disclaimer-notice`(aside+아이콘이라 모양이 다름). fortune·tarot·dream의 `NoscriptNotice` 3종도 공용으로 합쳤다.
   - 난수는 합치지 않는다. 운빨 뽑기는 `Math.random` 대체가 없어야 해서(`COMPLIANCE.md`) `src/lib/random.ts`와 따로 둔 것이다. 합치려면 `lib/`에 대체 없는 함수를 새로 만들어야 한다.
   - `docs/archive/lucky-draw/qa-report.md` 등에 남은 옛 실패 기록과 임시 문구를 정리한다.
   - 운세 `fortune-lunar.util.ts`와 공용 `src/lib/lunar-calendar.ts`의 중복이 남았는지 한 번 본다(2026-11-25에 달 길이·연도 행 함수는 공용으로 바꿨다).
10. 돌림판 결과 가리기의 한계: 칸 글자는 숨기지만 칸 경계선과 바늘 위치로 칸을 셀 수 있다. FAQ에 한계를 적었다. 더 막으려면 설계부터 다시 봐야 한다.

# 배포 후 확인할 일

기능별로 아직 남은 것만 적는다. 실기기·브라우저 수동 확인과 문구 최종 읽기는 모두 끝났다(사용자 확인 2026-11-30). 옛 목록은 `git show <정리 커밋 바로 앞 커밋>:docs/TODO.md`로 본다.

1. 지도 링크(카카오맵, 네이버지도, 구글 지도) 이용 정책. 구글 Maps 약관 3.2.2와 네이버 웹 검색 링크는 공식 근거를 못 찾았다.
2. 법률 검토는 위험 수용 상태다(뭐 먹지, 운빨 뽑기, 궁합, 동네 이름 입력, 공유, 손 없는 날). 필요해지면 전문가 검토를 받는다(`COMPLIANCE.md`).
3. 네이버 검색광고 키워드 도구로 검색량을 조회하고 title·keywords를 조정한다: 점심·저녁·아침 메뉴 추천·오늘 뭐 먹지·메뉴 룰렛(바꾸면 301·sitemap·재수집 다시), 사다리타기·돌림판·제비뽑기·순서 정하기, 띠 궁합·별자리 궁합, 손없는날·손없는날 달력·2027 손없는날, 오늘의 운빨 카드.
4. 배포 뒤 Vercel 미리보기 배포가 검색에서 제외되는지 확인한다.
5. AdFit: 심사 기준(점술·운세, 뽑기·룰렛 연상, 저녁 야식 카테고리의 술안주 메뉴) 확인. 문제가 되면 `meal-menu-dinner.constant.ts`에서 야식 카테고리를 뺀다. 하단 광고 단위가 로컬에서 안 채워진 문제는 시간이 지나도 그대로면 고객센터에 문의한다. 삼성 인터넷 상단 광고 고정은 실기기 확인 전이다(안 되면 `fixed`→`sticky` 검토). 배포 뒤 결과 화면 링크가 광고 근처 오클릭을 유도하지 않는지 한 번 본다.
6. 1~2주 뒤 "로또" 검색어 클릭이 크게 줄었으면 홈 title에 로또를 다시 넣을지 정한다(`docs/home-reposition/`).
7. 만 19세 문구 근거 법령, Vercel Web Analytics 쿠키 미사용 여부를 사업자 문서로 확인한다. 동의 넛지 변형(gratitude, ad-slot) 문구는 검토하지 않았다.
8. 운빨 카드(`docs/daily-luck-card/`): 저녁 후보에 야식(술안주 포함)이 나올 수 있다. 헤더 메뉴 노출은 며칠 써 본 뒤 재방문이 많으면 다시 정한다.
9. 운영 빌드에서 JS를 끈 상태의 "펼치기"(text-slim)와 `<summary>` 안 heading의 스크린리더 읽힘.
10. 공유: 모바일에서 파일 공유가 안 되는 환경인데 이미지 준비 중이면 공유 버튼이 반응 없는 경우가 있다(`use-share.hook.ts`). `share-guide.component.tsx`의 `biome-ignore`(role="textbox") 1건은 더 나은 방식이 있으면 바꾼다. 운세 쪽 위기 안내·죽음 풀이 결과 감지 코드가 없어 공유 버튼 숨김은 넣지 않았다.
11. 궁합: 띠 원진 6쌍(용-닭, 뱀-원숭이는 출처마다 다름)은 현재 여러 사이트가 쓰는 쪽이다.
12. 손 없는 날: 외부 출처 `lifedestiny.co.kr` 날짜가 음력 끝자리 규칙과 맞지 않는다(원인 미확정, 참고하지 않음, `docs/archive/no-son-days/verification.md`).
13. `waitForHydration`이 reload 뒤에 빠진 e2e: `compatibility.spec.ts`(305, 415행), `lucky-draw.spec.ts`(741행), `tarot.spec.ts`(176행). 간헐 실패가 나오면 같은 한 줄을 붙인다.
15. 문서에 남은 옛 내용: `docs/archive/meal-location/ui-ux-design.md`의 옛 입력란 위치(맨 위 변경 기록이 우선), `docs/archive/share-tarot/ui-ux-design.md`의 옛 3장 요약 기준(구현은 line-clamp-2).

# 문서 정리 규칙 (2026-11-24)

- 기능이 끝나면 PM이 그 기능의 `dev-tasks.md`를 `docs/archive/<기능>/`으로 옮긴다. `qa-report.md`는 배포 전 수동 확인이 끝난 뒤 옮긴다. 지우지 않는다.
- 2026-11-24에 `docs/lunch/`, `fortune-v2/`, `tarot-v2/`, `e2e-cleanup/` 전체와 끝난 기능의 `dev-tasks.md`, `qa-report.md`를 `docs/archive/`로 옮겼다(archive 제외 3.7MB에서 2.5MB로). 2026-11-25에는 `no-son-days`의 `dev-tasks.md`를 옮겼다.
- 아직 큰 문서: `docs/fortune/`(약 800KB: `design.md` 170KB, `ui-ux-design.md` 171KB, `plan.md` 147KB, `copy-log.md` 173KB). agent에게 넘길 때 읽을 절(줄 범위)만 적는다. 문서 길이 상한 규칙(예: 600줄 초과 시 절별 분리)은 규칙 문서라 사용자 승인이 필요하다.
- `docs/fortune/`처럼 거대한 `design.md`, `ui-ux-design.md`, `plan.md`는 요약본(결정과 AC만)과 상세본으로 나눌지 검토한다.
- 2026-11-26: 끝난 기능 8개(`compatibility`, `share`, `no-son-days`, `lucky-draw`, `meal-location`, `menu-meals`, `dream`, `tarot`)의 `design.md`, `ui-ux-design.md`를 `docs/archive/<기능>/`로 옮기고 링크를 고쳤다(약 1MB). agent가 같은 긴 문서를 반복해서 읽던 것(token-optimizer 리포트 기준 약 439만 토큰 중 상위)을 줄이려는 조치다. 후속 작업(공유 3차, 손 없는 날 2차 등)이 시작되면 필요한 절만 줄 범위로 읽는다. `home-reposition`(후속 항목이 TODO에 있음)과 `fortune`(큼, 사용 중)은 옮기지 않았다.
- 2026-11-30: 하네스 정리(2026-11-29)에서 `meal-weather`, `text-slim`, `result-next-links`, `site-polish`, `swagger-docs`, `roulette-common`의 `status.md`·`qa-report.md` 등이 지워졌다. 필요하면 `git show 176b4a5:docs/<기능>/<파일>`로 본다. 빈 `docs/text-audit/`는 지웠다.
- 2026-11-30: 배포 뒤 TODO를 정리했다(끝난 배포 전 구역 삭제). 끝난 기능의 `design.md`·`ui-ux-design.md`(`meal-weather`, `daily-luck-card`, `share-tarot`)와 `meal-weather`의 `grid-check.md`·`source-check.md`는 `docs/archive/`로 옮겼다.
- 2026-12-01: 부산물 정리. `REFACTORING.md`(옛 진행표)를 지웠다. plan.md만 남은 폴더 11개(`result-next-links`, `roulette-common`, `site-polish`, `swagger-docs`, `text-slim`, `e2e-merge`, `home-no-son`, `share-phase2`, `menu-add`, `menu-add-2`, `daily-luck-meal-picks`)와 끝난 기능의 `copy-log.md`·`verification.md`(compatibility, daily-luck-card, meal-location, meal-weather, menu-meals, no-son-days)를 `docs/archive/`로 옮기고 코드·문서의 경로를 고쳤다. `docs/archive/` 안 옛 문서의 `docs/<기능>/` 링크는 당시 기록이라 그대로 둔다. `fortune`, `tarot`, `dream`의 `copy-log.md`는 아직 쓰는 폴더라 두었다.
- 2026-12-01 컴포넌트 합치기(사용자가 화면 확인함): 안 쓰던 `coming-soon.component`와 `use-capture.hook`을 지웠다. fortune·tarot `result-notice`는 `src/components/common/crisis-result-notice.component.tsx`로, dream·fortune·tarot `disclaimer-notice`와 lucky-draw `result-notice`는 공용 `DisclaimerNoticeComponent`(`align` prop)로 합쳤다. 띠·별자리 궁합 `root`는 `features/fortune/shared/components/compatibility-root.component.tsx`를 같이 쓴다. 영향 e2e 5개 spec 54건과 vitest 1098건 통과.
- 합치지 않기로 한 것(2026-12-01 검토): share-card 9종(레이아웃이 다름), dream·tarot `crisis-notice`(동작 다름), dream·no-son-days `breadcrumb`(데이터 방식 다름), fortune `tti`·`star-sign` 및 두 궁합의 `panel`·`guide`(문구와 입력이 다름), `lucky-draw`·`meal` `spin-panel`(마크업 다름, 한쪽을 다시 고칠 때 같이 본다). 12줄 이하 파일 24개는 `constants`·`types` 분리 규칙에 따른 것이라 그대로 둔다.
- 2026-12-01 방문자 늘리기 작업(사용자가 문구·화면·법령 근거를 확인함): 꿈 소재 120개에서 180개로(`docs/dream-expand/plan.md`, 이력은 `docs/dream/copy-log.md`), 만 나이 계산기 `/age-calculator`와 음력↔양력 변환기 `/lunar-converter`(`docs/date-tools/`, 헤더 그룹 이름을 "날짜·달력"으로 바꿈), 손 없는 날 2차 중 이사 날짜 `/no-son-days/moving`(`docs/no-son-days-2/`). 건제12신·황도·결혼·개업 길일은 하지 않았다(출처 기준 결정이 먼저).
