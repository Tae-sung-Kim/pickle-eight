import type { JSX } from 'react';
import { ScreenHandoffLinkComponent } from '@/components/common/screen-handoff-link.component';
import { Button } from '@/components/ui/button';
import type { ScreenHandoffType } from '@/lib/screen-handoff';

type DailyLuckLinkPropsType = Readonly<{
  href: string;
  label: string;
  /** outline: 행동 버튼, ghost: 글자만 있는 "자세히 보기" */
  variant?: 'outline' | 'ghost';
  /** 도착 화면에 넘길 값. 없으면 null */
  handoff?: ScreenHandoffType | null;
}>;

export function DailyLuckLinkComponent({
  href,
  label,
  variant = 'outline',
  handoff = null,
}: DailyLuckLinkPropsType): JSX.Element {
  return (
    <Button
      asChild
      variant={variant}
      size={variant === 'ghost' ? 'sm' : 'default'}
      className={variant === 'ghost' ? 'min-h-11' : 'min-h-11 w-full sm:w-auto'}
    >
      <ScreenHandoffLinkComponent href={href} handoff={handoff}>
        {label}
      </ScreenHandoffLinkComponent>
    </Button>
  );
}
