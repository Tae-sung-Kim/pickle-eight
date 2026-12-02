import { MENU_LIST } from '@pickle-eight/core/menu/menu.constant';
import { filterMenuByHrefs } from '@pickle-eight/core/menu/menu-exposure.util';

/** 토스 앱에 노출하는 메뉴. 웹과 달리 허용 목록만 남긴다 (docs/toss-app/plan.md) */
export const TOSS_MENU_HREFS = ['/meal', '/fortune/today'] as const;

export const TOSS_MENU_LIST = filterMenuByHrefs(MENU_LIST, TOSS_MENU_HREFS);
