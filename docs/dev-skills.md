# 개발 도구 스킬·플러그인 설치

앱 코드와 무관한 개발 도구다. 스킬 파일은 용량이 커서 git에 올리지 않는다(`.gitignore`에 `.claude/skills/`, `.agents/`, `skills-lock.json`). 새 PC에서는 아래를 다시 실행한다. 사용 시점은 [CLAUDE.md](../CLAUDE.md)의 "스킬·플러그인 사용 시점"을 따른다.

## 스킬 (프로젝트 설치)

`--global`은 붙이지 않는다. 붙이면 `~/.agents/skills/`에 깔려 Claude Code가 읽지 못한다. `npx`는 hook이 막으므로 `pnpm dlx`를 쓴다.

```bash
# grill-me는 grilling을 호출하므로 둘 다 설치한다
pnpm dlx skills@latest add mattpocock/skills --skill grill-me --skill grilling --agent claude-code --copy --yes

# archify (archify-pr은 선택)
pnpm dlx skills@latest add https://archify.si --skill archify --skill archify-pr --agent claude-code --copy --yes
```

- grill-me는 사용자 전용이다. 직접 `/grill-me`를 입력해야 한다. 모델이 자동으로 부르는 쪽은 `grilling`이다.
- 설치 직후 스킬이 안 보이면 Claude Code를 재시작한다.

## 플러그인 (사용자 전역)

`/plugin`에서 마켓플레이스를 추가해 설치한다. 설정은 `~/.claude/settings.json`에 있다.

| 플러그인 | 마켓플레이스 저장소 |
|---|---|
| `ponytail` | `DietrichGebert/ponytail` |
| `ui-ux-pro-max` | `nextlevelbuilder/ui-ux-pro-max-skill` |

## 스킬·플러그인 사용 시점 (메인 세션만)

subagent는 skill을 못 부른다. PM이 호출하고 결과 중 필요한 부분만 agent에게 넘긴다. 소 등급에서는 쓰지 않는다.

| 도구 | 시점 | 쓰는 법 |
|---|---|---|
| `grilling` (`/grill-me`) | 대 등급 기획 전, 요구사항이 모호하거나 사용자가 요청할 때 | 결정 사항을 정리해 planner 입력에 넣는다. planner 열린 질문과 겹치면 이쪽 우선 |
| `ui-ux-pro-max` | ui-ux-designer를 부르기 전, 등급 상관없이 항상 | 참고 안(팔레트·폰트·UX 가이드)만 뽑아 designer 프롬프트에 직접 적어 넘긴다. `frontend-design`과 보완 관계. 우선순위는 conventions > frontend-design > 참고 안 |
| `archify` | 사용자가 다이어그램을 요청할 때만 | 자동 생성 안 한다. 결과 html은 용량이 커서 커밋 대상이 아니다 |
| `archify-pr` | 사용자가 PR 설명을 요청할 때만 | commit·push·PR은 사용자가 직접 한다 |
| `code-review` | 사용자가 요청할 때 | 결과는 한국어 caveman으로, 지적마다 코드로 확인해 맞음/의도함과 조치만 적는다 |
| `ponytail:ponytail-review`, `ponytail-audit` | 사용자가 요청할 때만 | 자동 병행 안 한다 |

- `/grill-me` 세션: 사용자가 "확정"하기 전에는 코드·문서·agent 호출을 하지 않는다. 확정 후 기능 개발이면 결정을 planner 입력으로 넘긴다. 기능 이름은 영문 소문자 하이픈으로 정해 사용자에게 확인한다.
- ponytail은 코딩 방식이다. 개발 agent는 frontmatter `skills: ponytail:ponytail`로 쓰고, 메인 세션은 플러그인 hook으로 적용된다. "끝에 skipped/risk 한 줄" 규칙은 코드를 고쳤을 때만 적용한다. 단순 질문·보고에는 붙이지 않는다.

## 하네스 (hook으로 강제)

`.claude/settings.json`과 `.claude/hooks/`에서 코드로 강제한다. 차단 메시지가 나오면 우회하지 말고 메시지대로 고치거나 사용자에게 묻는다.

- `claude-md-reminder.js`: 세션 시작에 caveman 규칙 3줄을 넣는다
- `guard-bash.js`: npm/yarn/npx, 강제 재귀 삭제, `supabase db push`, `git push`, 작업을 지우는 git 명령, 운영 배포, `.env` 읽기 차단
- `guard-files.js`: `.env` 수정, 기존 마이그레이션 수정, agent 범위 밖 파일 수정, agent의 `docs/conventions/`·`docs/_templates/` 수정 차단
- `format.js`: 파일 수정 직후 Biome 자동 정리
- `design-guard.js`: tsx 수정 직후 디자인 규칙 검사
- `verify.js`: 코드가 바뀐 채로 끝내려 하면 Biome 검사, 실패하면 종료를 막는다
