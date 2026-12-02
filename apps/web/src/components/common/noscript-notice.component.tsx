import type { JSX } from 'react';

import { cn } from '@/lib/utils';

export type NoscriptNoticePropsType = Readonly<{
  text: string;
  className?: string;
}>;

/**
 * NoscriptNoticeComponent
 * - JS가 꺼진 경우 동작하지 않는 이유를 알린다. 서버 컴포넌트.
 */
export function NoscriptNoticeComponent({
  text,
  className,
}: NoscriptNoticePropsType): JSX.Element {
  return (
    <noscript>
      <p
        className={cn(
          'rounded-lg border border-border bg-card p-4 text-sm leading-6 text-foreground',
          className
        )}
      >
        {text}
      </p>
    </noscript>
  );
}
