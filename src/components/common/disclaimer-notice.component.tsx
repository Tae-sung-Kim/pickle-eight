import type { JSX } from 'react';

import { cn } from '@/lib/utils';

export type DisclaimerNoticePropsType = Readonly<{
  text: string;
  className?: string;
}>;

/**
 * DisclaimerNoticeComponent
 * - 상시 오락 고지. h1 바로 아래. 서버 컴포넌트.
 */
export function DisclaimerNoticeComponent({
  text,
  className,
}: DisclaimerNoticePropsType): JSX.Element {
  return (
    <p
      className={cn(
        'rounded-lg border border-border bg-card px-4 py-3 text-sm leading-6',
        className
      )}
    >
      {text}
    </p>
  );
}
