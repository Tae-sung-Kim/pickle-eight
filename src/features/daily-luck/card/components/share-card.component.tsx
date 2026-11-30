import type { JSX } from 'react';
import { TAROT_ORIENTATION_LABELS } from '@/features/tarot/constants/tarot-notice.constant';
import { cn } from '@/lib/utils';
import { DAILY_LUCK_TEXTS } from '../../constants/daily-luck.constant';
import type { DailyLuckShareBodyType } from '../../types/daily-luck.type';
import { formatDailyLuckDate } from '../../utils/daily-luck.util';

/**
 * 공유 카드 본문(440x410). 화면 밖 카드 호스트 안에만 놓는다.
 * 버튼·링크·이미지·광고·제목 태그 없음. 운세 칸은 값이 있을 때만 그린다.
 */
export function DailyLuckShareCardComponent({
  body,
}: Readonly<{ body: DailyLuckShareBodyType }>): JSX.Element {
  const { tarot, fortune, isNoSonDay, mealKey, mealNames } = body;
  return (
    <div
      className={cn(
        'flex h-[410px] w-[440px] flex-col justify-center divide-y divide-share-card-border',
        fortune ? 'gap-3' : 'gap-6'
      )}
    >
      <p className={'text-xl leading-snug font-bold'}>
        {formatDailyLuckDate(body.dateKey)}
        {isNoSonDay === null
          ? null
          : ` · ${isNoSonDay ? DAILY_LUCK_TEXTS.noSon.yes : DAILY_LUCK_TEXTS.noSon.no}`}
      </p>
      <div className={'pt-3'}>
        <p className="text-2xl leading-tight font-bold">{tarot.name}</p>
        <p className="text-base leading-6 text-share-card-muted">
          {tarot.isReversed
            ? TAROT_ORIENTATION_LABELS.reversed
            : TAROT_ORIENTATION_LABELS.upright}
        </p>
        <p
          className={cn(
            'mt-1 leading-snug',
            fortune ? 'line-clamp-2 text-lg' : 'line-clamp-4 text-xl'
          )}
        >
          {tarot.sentence}
        </p>
      </div>
      {fortune ? (
        <div className={'pt-3'}>
          <p className="text-base leading-6 font-semibold">{fortune.name}</p>
          <p className="line-clamp-2 text-base leading-snug">
            {fortune.summary}
          </p>
          <p className="mt-1 text-base leading-6 text-share-card-muted">
            {`${DAILY_LUCK_TEXTS.fortune.luckyColor} ${fortune.color} · ${DAILY_LUCK_TEXTS.fortune.luckyNumbers} ${fortune.numbers.join(', ')}`}
          </p>
        </div>
      ) : null}
      {mealNames.length > 0 ? (
        <div className={'pt-3'}>
          <p className="text-lg leading-snug font-semibold">
            {DAILY_LUCK_TEXTS.meal.titles[mealKey]}
          </p>
          <ul className="mt-1 flex flex-wrap gap-2">
            {mealNames.map((name) => (
              <li
                key={name}
                className="max-w-full truncate rounded-full border border-menu-lucky px-3 py-1 text-base leading-6 font-semibold text-menu-lucky"
              >
                {name}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
