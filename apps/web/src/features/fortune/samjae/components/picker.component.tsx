import { FORTUNE_ZODIAC } from '@pickle-eight/core/fortune/constants/fortune-zodiac.constant';
import type { FortuneTtiKeyType } from '@pickle-eight/core/fortune/types/fortune.type';
import { Check } from 'lucide-react';
import { type JSX, useId } from 'react';
import { SAMJAE_VIEW } from '@/features/fortune/constants/fortune-samjae-view.constant';

export type FortuneSamjaePickerComponentPropsType = Readonly<{
  selected: FortuneTtiKeyType | null;
  onSelect: (key: FortuneTtiKeyType) => void;
}>;

/** 12띠 단일 선택. 숨긴 native radio라 Tab 진입 1회, 화살표 이동·선택이 기본 동작이다 */
export function FortuneSamjaePickerComponent({
  selected,
  onSelect,
}: FortuneSamjaePickerComponentPropsType): JSX.Element {
  const name = useId();
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="space-y-3">
      <h2
        id={titleId}
        className="text-xl leading-snug font-semibold text-foreground"
      >
        {SAMJAE_VIEW.pickerTitle}
      </h2>
      <div
        role="radiogroup"
        aria-label={SAMJAE_VIEW.pickerLegend}
        className="grid grid-cols-4 gap-2 sm:grid-cols-6"
      >
        {FORTUNE_ZODIAC.map((zodiac) => (
          <label key={zodiac.key} className="relative">
            <input
              type="radio"
              name={name}
              value={zodiac.key}
              checked={selected === zodiac.key}
              onChange={() => onSelect(zodiac.key)}
              className="peer sr-only"
            />
            <span className="flex h-11 items-center justify-center gap-1 rounded-lg border-2 border-border bg-card px-1 text-sm font-medium break-keep text-foreground transition-colors duration-150 hover:bg-muted peer-checked:border-menu-fortune peer-checked:bg-menu-fortune/10 peer-checked:font-semibold peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background motion-reduce:transition-none">
              {selected === zodiac.key ? (
                <Check aria-hidden="true" className="size-4 shrink-0" />
              ) : null}
              {zodiac.name}
            </span>
          </label>
        ))}
      </div>
    </section>
  );
}
