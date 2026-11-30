import type { JSX } from 'react';

export type NoscriptNoticePropsType = Readonly<{
  text: string;
}>;

/**
 * NoscriptNoticeComponent
 * - JS가 꺼진 경우 동작하지 않는 이유를 알린다. 서버 컴포넌트.
 */
export function NoscriptNoticeComponent({
  text,
}: NoscriptNoticePropsType): JSX.Element {
  return (
    <noscript>
      <p className="rounded-lg border border-border bg-card p-4 text-sm leading-6 text-foreground">
        {text}
      </p>
    </noscript>
  );
}
