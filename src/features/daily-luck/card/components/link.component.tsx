import Link from 'next/link';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';

type DailyLuckLinkPropsType = Readonly<{
  href: string;
  label: string;
  /** outline: 행동 버튼, ghost: 글자만 있는 "자세히 보기" */
  variant?: 'outline' | 'ghost';
}>;

export function DailyLuckLinkComponent({
  href,
  label,
  variant = 'outline',
}: DailyLuckLinkPropsType): JSX.Element {
  return (
    <Button
      asChild
      variant={variant}
      size={variant === 'ghost' ? 'sm' : 'default'}
      className={variant === 'ghost' ? 'min-h-11' : 'min-h-11 w-full sm:w-auto'}
    >
      <Link href={href}>{label}</Link>
    </Button>
  );
}
