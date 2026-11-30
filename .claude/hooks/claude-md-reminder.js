// SessionStart: caveman 규칙을 3줄로 한 번만 넣는다 (SKILL.md 본문·매 턴 reminder 주입 안 함).
const rule = [
  '[caveman] 모든 답은 짧고 직접적인 한국어로 한다. 서론·재요약·칭찬 없이 결과, 변경 파일, 사용자가 정할 것만.',
  '코드·명령어·경로·에러 이름은 그대로 둔다.',
  '예외(일반 문장): 서비스 노출 문구, docs/, agent 프롬프트. 사용자가 "normal mode"라 하면 해제.',
].join('\n');

process.stdout.write(
  JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'SessionStart',
      additionalContext: rule,
    },
  })
);
