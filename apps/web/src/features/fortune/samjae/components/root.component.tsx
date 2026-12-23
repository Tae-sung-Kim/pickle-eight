'use client';

import type { FortuneTtiKeyType } from '@pickle-eight/core/fortune/types/fortune.type';
import dynamic from 'next/dynamic';
import { type JSX, type ReactNode, useState } from 'react';
import { SAMJAE_VIEW } from '@/features/fortune/constants/fortune-samjae-view.constant';
import { useKoreaDateKey } from '@/features/fortune/hooks/use-korea-date-key.hook';
import { FortuneSamjaePickerComponent } from '@/features/fortune/samjae/components/picker.component';
import { FortuneSamjaeResultComponent } from '@/features/fortune/samjae/components/result.component';
import { FortuneConsentGateComponent } from '@/features/fortune/shared/components/consent-gate.component';

// 생년월일 달력 표는 동의 뒤에만 내려받는다(띠별 운세 root와 같은 방식)
const FortuneTtiFinderComponent = dynamic(
  () =>
    import('@/features/fortune/shared/components/tti-finder.component').then(
      (module) => module.FortuneTtiFinderComponent
    ),
  { ssr: false }
);

// Tailwind가 클래스를 찾도록 12개를 글자 그대로 둔다. 선택 띠 행 면과 "내 띠" 글자를 켠다
const ROW_HIGHLIGHT: Readonly<Record<FortuneTtiKeyType, string>> = {
  rat: 'data-[tti=rat]:[&_[data-row=rat]]:bg-menu-fortune/10 data-[tti=rat]:[&_[data-row=rat]_[data-mine]]:inline',
  ox: 'data-[tti=ox]:[&_[data-row=ox]]:bg-menu-fortune/10 data-[tti=ox]:[&_[data-row=ox]_[data-mine]]:inline',
  tiger:
    'data-[tti=tiger]:[&_[data-row=tiger]]:bg-menu-fortune/10 data-[tti=tiger]:[&_[data-row=tiger]_[data-mine]]:inline',
  rabbit:
    'data-[tti=rabbit]:[&_[data-row=rabbit]]:bg-menu-fortune/10 data-[tti=rabbit]:[&_[data-row=rabbit]_[data-mine]]:inline',
  dragon:
    'data-[tti=dragon]:[&_[data-row=dragon]]:bg-menu-fortune/10 data-[tti=dragon]:[&_[data-row=dragon]_[data-mine]]:inline',
  snake:
    'data-[tti=snake]:[&_[data-row=snake]]:bg-menu-fortune/10 data-[tti=snake]:[&_[data-row=snake]_[data-mine]]:inline',
  horse:
    'data-[tti=horse]:[&_[data-row=horse]]:bg-menu-fortune/10 data-[tti=horse]:[&_[data-row=horse]_[data-mine]]:inline',
  goat: 'data-[tti=goat]:[&_[data-row=goat]]:bg-menu-fortune/10 data-[tti=goat]:[&_[data-row=goat]_[data-mine]]:inline',
  monkey:
    'data-[tti=monkey]:[&_[data-row=monkey]]:bg-menu-fortune/10 data-[tti=monkey]:[&_[data-row=monkey]_[data-mine]]:inline',
  rooster:
    'data-[tti=rooster]:[&_[data-row=rooster]]:bg-menu-fortune/10 data-[tti=rooster]:[&_[data-row=rooster]_[data-mine]]:inline',
  dog: 'data-[tti=dog]:[&_[data-row=dog]]:bg-menu-fortune/10 data-[tti=dog]:[&_[data-row=dog]_[data-mine]]:inline',
  pig: 'data-[tti=pig]:[&_[data-row=pig]]:bg-menu-fortune/10 data-[tti=pig]:[&_[data-row=pig]_[data-mine]]:inline',
};

export type FortuneSamjaeComponentPropsType = Readonly<{
  baseYear: number;
  /** 서버가 그린 12띠 표. 선택 띠를 data-tti로 알려 CSS로 행을 강조한다 */
  children: ReactNode;
}>;

/** 삼재 계산기 클라이언트 경계. 선택 띠 하나만 상태로 둔다(저장·전송 없음) */
export function FortuneSamjaeComponent({
  baseYear,
  children,
}: FortuneSamjaeComponentPropsType): JSX.Element {
  const [selected, setSelected] = useState<FortuneTtiKeyType | null>(null);
  const todayKey = useKoreaDateKey();

  return (
    <div
      data-tti={selected ?? undefined}
      className={`space-y-8 ${selected ? ROW_HIGHLIGHT[selected] : ''}`}
    >
      <FortuneSamjaePickerComponent
        selected={selected}
        onSelect={setSelected}
      />
      <FortuneSamjaeResultComponent selected={selected} baseYear={baseYear} />
      <section className="space-y-3">
        <h2 className="text-xl leading-snug font-semibold text-foreground">
          {SAMJAE_VIEW.finderTitle}
        </h2>
        <FortuneConsentGateComponent>
          <FortuneTtiFinderComponent
            todayKey={todayKey}
            onFound={setSelected}
          />
        </FortuneConsentGateComponent>
      </section>
      {children}
    </div>
  );
}
