import type { JSX, Ref } from 'react';
import { MENU_ICONS } from '@/constants/menu-icon.constant';

type DailyLuckBlockTitlePropsType = Readonly<{
  id: string;
  /** MENU_ICONS 이름(해당 메뉴의 아이콘) */
  icon: string;
  title: string;
  headingRef?: Ref<HTMLHeadingElement>;
}>;

/** 블록 제목 줄: 아이콘(menu-lucky) + h2. 색은 아이콘에만 쓴다 */
export function DailyLuckBlockTitleComponent({
  id,
  icon,
  title,
  headingRef,
}: DailyLuckBlockTitlePropsType): JSX.Element {
  const Icon = MENU_ICONS[icon];
  return (
    <div className="flex items-center gap-2">
      <Icon aria-hidden="true" className="size-5 shrink-0 text-menu-lucky" />
      <h2
        id={id}
        ref={headingRef}
        tabIndex={headingRef ? -1 : undefined}
        className="rounded-sm text-lg leading-snug font-semibold break-keep text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {title}
      </h2>
    </div>
  );
}
