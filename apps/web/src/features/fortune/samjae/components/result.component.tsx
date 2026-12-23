import { FORTUNE_ZODIAC } from '@pickle-eight/core/fortune/constants/fortune-zodiac.constant';
import type { FortuneTtiKeyType } from '@pickle-eight/core/fortune/types/fortune.type';
import { getTtiKeyByYear } from '@pickle-eight/core/fortune/utils/fortune-tti.util';
import type { JSX } from 'react';
import {
  SAMJAE_PHASE_NAMES,
  SAMJAE_PHASES,
} from '@/features/fortune/constants/fortune-samjae.constant';
import { SAMJAE_VIEW } from '@/features/fortune/constants/fortune-samjae-view.constant';
import {
  getSamjaeCycle,
  getSamjaePhase,
} from '@/features/fortune/utils/fortune-samjae.util';
import { cn } from '@/lib/utils';

export type FortuneSamjaeResultComponentPropsType = Readonly<{
  selected: FortuneTtiKeyType | null;
  baseYear: number;
}>;

const FADE_CLASS =
  'animate-in fade-in-0 duration-200 motion-reduce:animate-none';

const zodiacName = (year: number): string =>
  FORTUNE_ZODIAC.find((z) => z.key === getTtiKeyByYear(year))?.name ?? '';

function ResultBody({
  selected,
  baseYear,
}: Readonly<{ selected: FortuneTtiKeyType; baseYear: number }>): JSX.Element {
  const cycle = getSamjaeCycle(selected, baseYear);
  const cards = [
    {
      year: baseYear,
      label: SAMJAE_VIEW.thisYear,
      topic: SAMJAE_VIEW.thisYearTopic,
    },
    {
      year: baseYear + 1,
      label: SAMJAE_VIEW.nextYear,
      topic: SAMJAE_VIEW.nextYearTopic,
    },
  ].map((card) => {
    const phase = getSamjaePhase(selected, card.year);
    const own = getSamjaeCycle(selected, card.year);
    return {
      ...card,
      text: phase
        ? SAMJAE_VIEW.inPhase(
            card.topic,
            SAMJAE_PHASE_NAMES[phase],
            SAMJAE_VIEW.phaseOrder[phase],
            own.nal
          )
        : SAMJAE_VIEW.notPhase(card.topic, own.deul, SAMJAE_PHASE_NAMES.deul),
    };
  });

  return (
    <div className={cn('space-y-4', FADE_CLASS)}>
      <div className="grid gap-3 sm:grid-cols-2">
        {cards.map((card) => (
          <div
            key={card.year}
            className="space-y-1 rounded-panel border border-border bg-card p-4"
          >
            <p className="text-sm text-muted-foreground">
              <span className="font-mono font-medium">{card.year}</span>{' '}
              {card.label} · {zodiacName(card.year)}
            </p>
            <p className="text-lg leading-snug font-semibold break-keep text-foreground">
              {card.text}
            </p>
          </div>
        ))}
      </div>
      <h3 className="text-xl leading-snug font-semibold text-foreground">
        {SAMJAE_VIEW.stepTitle}
      </h3>
      <ul className="grid grid-cols-3 gap-2">
        {SAMJAE_PHASES.map((phase) => {
          const year = cycle[phase];
          // 올해·내년이 이 구간 안에 있을 때만 태그가 붙는다
          const tag = cards.find((card) => card.year === year)?.label;
          return (
            <li
              key={phase}
              className={cn(
                'rounded-lg border-2 p-3 text-center text-sm',
                tag
                  ? 'border-menu-fortune font-semibold text-foreground'
                  : 'border-border text-muted-foreground'
              )}
            >
              <span className="block break-keep">
                {SAMJAE_PHASE_NAMES[phase]}
              </span>
              <span className="block font-mono text-base font-medium">
                {year}
              </span>
              {tag ? <span className="block break-keep">{tag}</span> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** 올해·내년 판정 카드와 3년 구간 스텝. 영역은 항상 두고 내용만 바꾼다(aria-live). 띠를 key로 줘 바뀔 때마다 페이드를 다시 건다 */
export function FortuneSamjaeResultComponent({
  selected,
  baseYear,
}: FortuneSamjaeResultComponentPropsType): JSX.Element {
  return (
    <div aria-live="polite">
      {selected ? (
        <ResultBody key={selected} selected={selected} baseYear={baseYear} />
      ) : (
        <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
          {SAMJAE_VIEW.empty}
        </p>
      )}
    </div>
  );
}
