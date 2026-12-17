// SessionStart: 첫 응답 전에 caveman skill을 호출하라고 알린다. 규칙 본문은 skill이 준다.
const rule = [
  '[caveman] 첫 응답 전에 Skill 도구로 caveman:caveman을 호출해라. 세션마다 한 번.',
  '사용자와 나누는 대화에만 caveman을 쓴다. 파일 내용(docs/, README, 서비스 문구, agent 프롬프트)은 일반 문장. 코드 주석은 caveman 가능.',
  '사용자가 "normal mode"라 하면 해제. subagent는 skill을 호출하지 않는다.',
].join('\n');

process.stdout.write(
  JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'SessionStart',
      additionalContext: rule,
    },
  })
);
