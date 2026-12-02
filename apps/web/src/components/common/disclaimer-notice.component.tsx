import type { JSX } from 'react';

import { cn } from '@/lib/utils';

export type DisclaimerNoticePropsType = Readonly<{
  text: string;
  /** 지정하면 가운데 정렬 폭(max-w-2xl)·muted 글자색 모양으로 그린다 */
  align?: 'left' | 'center';
  className?: string;
}>;

/**
 * DisclaimerNoticeComponent
 * - 상시 오락 고지. h1 바로 아래. 서버 컴포넌트.
 */
export function DisclaimerNoticeComponent({
  text,
  align,
  className,
}: DisclaimerNoticePropsType): JSX.Element {
  return (
    <p
      className={cn(
        'rounded-lg border border-border bg-card px-4 py-3 text-sm leading-6',
        align &&
          `mx-auto max-w-2xl break-keep text-muted-foreground ${align === 'center' ? 'text-center' : 'text-left'}`,
        className
      )}
    >
      {text}
    </p>
  );
}
