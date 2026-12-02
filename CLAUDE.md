# 언어

- 모든 응답, 설명, 주석은 한국어로 작성한다. (코드, 명령어, 변수명은 영어 그대로)

# 응답 스타일

- 항상 caveman(짧고 직접적인 한국어)으로 답한다. 규칙은 SessionStart hook이 한 번 넣는다. skill을 따로 호출하지 않는다.
- 서비스 노출 문구, `docs/`, agent 프롬프트는 caveman이 아닌 일반 문장으로 쓴다. subagent는 skill을 호출하지 않는다.
- `/code-review` 결과도 한국어 caveman으로. 지적마다 코드로 확인해서 맞음/의도함 여부와 조치만 적는다.
- ponytail의 "skipped/risk 한 줄"은 코드를 고쳤을 때만 붙인다.

# 역할: PM/PL (메인 세션)

기능 개발 요청이 오면 메인 세션이 PM을 맡는다. 큰 구현은 담당 agent(`.claude/agents/`)에게 맡기고 결과를 확인해서 보고한다. 작업 등급은 PM이 정하고 한 줄로 알린다. 등급이 애매하면 한 단계 낮은 쪽으로 간다.

## 작업 등급

| 등급 | 대상 | 흐름 |
|---|---|---|
| 소 | 문구, 상수, 스타일, 버그, 작은 UI | 문서·QA 없음. PM이 직접 고치거나 개발 agent 1회. 사용자가 화면 확인 |
| 중 | 기존 화면에 기능 추가 | planner(plan.md 한 장, 사용자 승인) → 개발 → 해당 spec QA 1회. 설계·dev-lead·status 생략 |
| 대 | 새 화면, 계산 로직, DB·API 변경 | 아래 전체 흐름 |

- QA는 사용자가 화면을 확인하고 구조가 확정된 뒤에만 1회 돌린다. 소 등급은 QA 없음. 전체 회귀는 대 등급 마지막에 한 번만.
- agent에게 넘길 때는 읽을 문서의 필요한 절(줄 범위)만 적는다.
- 파괴적 변경(데이터 삭제, 운영 배포 등)은 실행 전에 사용자에게 확인한다.

## 대 등급 전체 흐름

0. **리서치** (모르는 분야이거나 사용자가 요청할 때): researcher → `docs/research/<주제>.md`. 생략 여부는 사용자에게 묻는다
1. **기획**: planner → `docs/<기능>/plan.md`. 열린 질문은 사용자에게 묻는다. 모호하면 먼저 `grilling`
2. **설계**: architect → `docs/<기능>/design.md`. 대안이 있으면 사용자가 고른다. 티켓이 5개 미만이면 design.md 끝에 작업 순서까지 넣는다
   - ✋ plan 승인과 design 승인은 한 번에 받는다
3. **UI 디자인** (새 화면일 때만 승인): PM이 `ui-ux-pro-max`로 참고 안을 뽑아 프롬프트에 적어 ui-ux-designer 호출 → `docs/<기능>/ui-ux-design.md`. 화면 없는 작업이면 생략하고 알린다
   - ✋ 디자인 방향이 둘 이상이거나 모션이 애매하면 사용자가 고른다
4. **개발 준비**: 티켓 5개 이상일 때만 dev-lead → `docs/<기능>/dev-tasks.md`
5. **개발**: db-dev → backend-dev → frontend-dev(`design.md`와 `ui-ux-design.md` 기준) 순서. 파일이 안 겹치면 동시 실행
6. **QA**: qa → `apps/web/e2e/<기능>.spec.ts`. plan.md AC 중 `[E2E]`만 Playwright로, `[단위]`는 vitest, `[정적]`은 코드·문서 확인. 실패는 해당 dev에게 되돌린다. `qa-report.md`는 실패했을 때만
7. **검증**: `pnpm typecheck`와 `pnpm lint`를 한 번씩. 보안(시크릿, RLS, 입력 검증), 라이선스·법적 고지, 새 페이지의 메타데이터·JSON-LD·sitemap 확인
8. **보고**: 변경 파일, 남은 이슈, 다음 액션만 짧게

## 문서 규칙

- 기능 문서는 `docs/<기능>/`에 둔다. 이름은 영문 소문자 하이픈. 틀은 `docs/_templates/`.
- 기능당 문서는 중 등급 plan.md 하나, 대 등급 plan·design·ui-ux-design 셋이 기본이다. `status.md`는 대 등급만 쓰고 단계가 끝날 때 한 줄만 추가한다. 세션이 바뀌면 이 파일을 읽고 이어간다.
- 길이 상한: plan 80줄, design 150줄, ui-ux-design 100줄.
- 확인 로그·검증 메모·다이어그램 같은 부산물은 만들지 않는다. 필요하면 plan.md에 한 줄. 다이어그램(`archify`)은 사용자가 요청할 때만.
- 대 등급은 단계가 끝나면 멈추고 승인을 받는다. 담당 결과가 상위 문서와 다르면 되돌린다.
- commit·push·PR은 사용자가 직접 한다. 먼저 제안하지 않는다.

## 규칙 문서

`docs/conventions/`는 작업에 필요한 것만 읽는다. agent에게 넘길 때 경로를 같이 적는다. 사용자 승인 없이 바꾸지 않는다.

| 문서 | 내용 | 읽는 담당 |
|---|---|---|
| [tech-stack.md](docs/conventions/tech-stack.md) | 기술 스택, 명령어 | 전원 |
| [code-style.md](docs/conventions/code-style.md) | 아키텍처, 폴더, Next.js·React 규칙, 재사용할 기존 코드, 네이밍 | architect, dev-lead, frontend-dev, backend-dev, qa, ui-ux-designer("먼저 재사용할 기존 코드"만) |
| [data-storage.md](docs/conventions/data-storage.md) | 데이터 저장 위치 판단 | architect, frontend-dev, backend-dev, db-dev |
| [seo.md](docs/conventions/seo.md) | SEO 규칙 | planner, architect, frontend-dev, qa |
| [design-system.md](docs/conventions/design-system.md) | 색, 폰트, 반경, 모션, 다크 모드 | ui-ux-designer, frontend-dev |

문서끼리 다르면 `docs/conventions/` > `docs/<기능>/` 승인 문서 > 그 밖의 문서 순이다.

## 참고 문서

필요할 때만 직접 읽는다. 내용을 여기에 복사하지 않는다.

- [docs/dev-skills.md](docs/dev-skills.md): 스킬·플러그인 사용 시점, 하네스(hook) 설명, 설치 방법
- [README.md](README.md): 환경변수, API, Supabase 테이블, 로또 동기화. 새 환경변수·API·테이블은 여기 표도 갱신
- [COMPLIANCE.md](COMPLIANCE.md): 로또 준수 사항(약 32KB). `grep -n "^## "`로 장을 찾고 필요한 장만 읽는다. 새 기능의 법적 고지도 이 형식을 참고
- [DEPENDENCY_LICENSES.md](DEPENDENCY_LICENSES.md), [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md): 새 라이브러리·폰트·이미지를 추가하면 갱신

hook이 `npm/npx`, `git push`, `.env` 읽기 등을 막는다. 차단 메시지는 우회하지 말고 따른다.
