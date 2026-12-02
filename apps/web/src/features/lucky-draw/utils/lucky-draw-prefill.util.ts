import { LUCKY_DRAW_ROULETTE_RULE } from '../constants/lucky-draw-limit.constant';

/** 넘어온 이름 목록을 돌림판 입력 텍스트로. 빈 값·15자 초과·중복(동명 메뉴)은 빼고 28줄까지만 둔다 */
export function buildLuckyDrawRoulettePrefill(
  names: readonly string[]
): string {
  const { maxCount, maxLength } = LUCKY_DRAW_ROULETTE_RULE;
  const lines = names
    .map((n) => n.trim())
    .filter((n) => n && n.length <= maxLength);
  return [...new Set(lines)].slice(0, maxCount).join('\n');
}
