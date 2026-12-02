import type { MenuGroupType } from '#core/menu/menu.type';

/**
 * 앱마다 보여줄 메뉴만 남긴다. 허용 href 목록이 없으면 전체를 그대로 돌려준다.
 * 허용 항목만 남기고, 항목이 없어진 그룹은 뺀다. 순서는 유지한다.
 */
export function filterMenuByHrefs(
  menu: readonly MenuGroupType[],
  allowedHrefs?: readonly string[]
): MenuGroupType[] {
  if (!allowedHrefs) return [...menu];
  const allowed = new Set(allowedHrefs);
  return menu
    .map((g) => ({ ...g, items: g.items.filter((i) => allowed.has(i.href)) }))
    .filter((g) => g.items.length > 0);
}
