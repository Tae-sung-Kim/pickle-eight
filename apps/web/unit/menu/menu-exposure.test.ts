import { MENU_LIST } from '@pickle-eight/core/menu/menu.constant';
import { filterMenuByHrefs } from '@pickle-eight/core/menu/menu-exposure.util';
import { describe, expect, it } from 'vitest';

const allHrefs = MENU_LIST.flatMap((g) => g.items.map((i) => i.href));

describe('filterMenuByHrefs', () => {
  it('허용 목록이 없으면 전체를 같은 순서로 돌려준다', () => {
    expect(filterMenuByHrefs(MENU_LIST)).toEqual(MENU_LIST);
  });

  it('허용 항목만 남기고 빈 그룹은 뺀다', () => {
    const out = filterMenuByHrefs(MENU_LIST, ['/meal', '/fortune/today']);
    expect(out.flatMap((g) => g.items.map((i) => i.href)).sort()).toEqual([
      '/fortune/today',
      '/meal',
    ]);
    expect(out.every((g) => g.items.length > 0)).toBe(true);
  });

  it('원래 그룹 순서를 유지한다', () => {
    const out = filterMenuByHrefs(MENU_LIST, allHrefs);
    expect(out.map((g) => g.group)).toEqual(MENU_LIST.map((g) => g.group));
  });

  it('없는 href만 주면 빈 목록이고 원본은 바뀌지 않는다', () => {
    const before = JSON.stringify(MENU_LIST);
    expect(filterMenuByHrefs(MENU_LIST, ['/nope'])).toEqual([]);
    expect(JSON.stringify(MENU_LIST)).toBe(before);
  });
});
