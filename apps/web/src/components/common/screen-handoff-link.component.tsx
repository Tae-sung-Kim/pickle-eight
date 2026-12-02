'use client';

import Link from 'next/link';
import type { ComponentProps, JSX } from 'react';
import { type ScreenHandoffType, setScreenHandoff } from '@/lib/screen-handoff';

type ScreenHandoffLinkPropsType = Omit<ComponentProps<typeof Link>, 'href'> &
  Readonly<{
    href: string;
    handoff: ScreenHandoffType | null;
  }>;

/** 클릭하면 도착 화면용 값을 메모리 슬롯에 둔다. 서버 HTML(href·텍스트)은 일반 Link와 같다 */
export function ScreenHandoffLinkComponent({
  handoff,
  onClick,
  href,
  ...props
}: ScreenHandoffLinkPropsType): JSX.Element {
  return (
    <Link
      {...props}
      href={href}
      onClick={(event) => {
        onClick?.(event);
        const isPlain =
          event.button === 0 &&
          !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
        if (handoff && isPlain) {
          setScreenHandoff(href, handoff);
        }
      }}
    />
  );
}
