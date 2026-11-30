import type { ReactNode } from 'react';
import { FortuneConsentProvider } from '@/features/fortune/shared/components/consent.provider';

type DailyLuckLayoutPropsType = Readonly<{
  children: ReactNode;
}>;

/** 운세 이용 동의를 /fortune과 같은 sessionStorage 키로 같이 쓰려고 감싼다 */
export default function DailyLuckLayout({
  children,
}: DailyLuckLayoutPropsType) {
  return <FortuneConsentProvider>{children}</FortuneConsentProvider>;
}
