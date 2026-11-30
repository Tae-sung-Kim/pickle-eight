import { type JSX, useId } from 'react';
import { TAROT_ORIENTATION_LABELS } from '@/features/tarot/constants/tarot-notice.constant';
import {
  DAILY_LUCK_TAROT_PATH,
  DAILY_LUCK_TEXTS,
} from '../../constants/daily-luck.constant';
import type { DailyLuckTarotType } from '../../types/daily-luck.type';
import { DailyLuckBlockTitleComponent } from './block-title.component';
import { DailyLuckLinkComponent } from './link.component';

type DailyLuckTarotBlockPropsType = Readonly<{
  /** 저장소를 아직 읽기 전 */
  isLoading: boolean;
  /** 읽은 뒤 카드가 없으면 null */
  tarot: DailyLuckTarotType | null;
}>;

export function DailyLuckTarotBlockComponent({
  isLoading,
  tarot,
}: DailyLuckTarotBlockPropsType): JSX.Element {
  const titleId = useId();
  const texts = DAILY_LUCK_TEXTS.tarot;

  return (
    <section
      aria-labelledby={titleId}
      className="min-w-0 space-y-3 border-t border-border pt-6"
    >
      <DailyLuckBlockTitleComponent
        id={titleId}
        icon="Moon"
        title={texts.title}
      />
      {isLoading ? (
        <div
          aria-hidden="true"
          className="h-20 animate-pulse rounded-md bg-muted motion-reduce:animate-none"
        />
      ) : tarot ? (
        <>
          <p className="text-xl leading-tight font-semibold break-keep text-foreground sm:text-2xl">
            {tarot.name}
            <span className="ml-2 text-sm leading-6 font-normal text-muted-foreground">
              {tarot.isReversed
                ? TAROT_ORIENTATION_LABELS.reversed
                : TAROT_ORIENTATION_LABELS.upright}
            </span>
          </p>
          <p className="max-w-[68ch] text-base leading-7 break-keep text-foreground">
            {tarot.sentence}
          </p>
          <DailyLuckLinkComponent
            href={DAILY_LUCK_TAROT_PATH}
            label={texts.detailLink}
            variant="ghost"
          />
        </>
      ) : (
        <>
          <p className="text-sm leading-6 break-keep text-muted-foreground">
            {texts.empty}
          </p>
          <DailyLuckLinkComponent
            href={DAILY_LUCK_TAROT_PATH}
            label={texts.drawLink}
          />
          <p className="text-sm leading-6 break-keep text-muted-foreground">
            {DAILY_LUCK_TEXTS.shareEmpty}
          </p>
        </>
      )}
    </section>
  );
}
