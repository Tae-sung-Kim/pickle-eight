import { FORTUNE_STAR_SIGNS } from '@pickle-eight/core/fortune/constants/fortune-star-sign.constant';
import { FORTUNE_ZODIAC } from '@pickle-eight/core/fortune/constants/fortune-zodiac.constant';
import { type JSX, useEffect, useId, useRef } from 'react';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useFortuneConsent } from '@/features/fortune/hooks/use-fortune-consent.hook';
import { FortuneConsentGateComponent } from '@/features/fortune/shared/components/consent-gate.component';
import { DAILY_LUCK_TEXTS } from '../../constants/daily-luck.constant';
import type {
  DailyLuckFortuneType,
  DailyLuckSelectionType,
} from '../../types/daily-luck.type';
import {
  parseDailyLuckSelection,
  toDailyLuckSelectValue,
} from '../../utils/daily-luck.util';
import { DailyLuckBlockTitleComponent } from './block-title.component';
import { DailyLuckLinkComponent } from './link.component';

type DailyLuckFortuneBlockPropsType = Readonly<{
  selection: DailyLuckSelectionType | null;
  onSelect: (selection: DailyLuckSelectionType) => void;
  /** 선택 전, 날짜 키 null이면 null */
  fortune: DailyLuckFortuneType | null;
}>;

/**
 * 운세 블록: 선택 입력 -> 동의 게이트 -> 결과. 선택값은 저장하지 않는다.
 * 동의 화면에서 "동의하고 시작"을 누른 직후에만 제목으로 포커스를 옮긴다(tti root와 같다).
 */
export function DailyLuckFortuneBlockComponent({
  selection,
  onSelect,
  fortune,
}: DailyLuckFortuneBlockPropsType): JSX.Element {
  const titleId = useId();
  const selectId = useId();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { status } = useFortuneConsent();
  const previousStatusRef = useRef(status);
  const texts = DAILY_LUCK_TEXTS.fortune;

  useEffect(() => {
    if (previousStatusRef.current === 'required' && status === 'granted') {
      titleRef.current?.focus();
    }
    previousStatusRef.current = status;
  }, [status]);

  function handleValueChange(value: string): void {
    const next = parseDailyLuckSelection(value);
    if (next) {
      onSelect(next);
    }
  }

  return (
    <section
      aria-labelledby={titleId}
      className="min-w-0 space-y-3 border-t border-border pt-6"
    >
      <DailyLuckBlockTitleComponent
        id={titleId}
        icon="Star"
        title={texts.title}
        headingRef={titleRef}
      />
      <div className="space-y-2">
        <Label htmlFor={selectId}>{texts.selectLabel}</Label>
        <Select
          value={selection ? toDailyLuckSelectValue(selection) : ''}
          onValueChange={handleValueChange}
        >
          <SelectTrigger
            id={selectId}
            className="min-h-11 w-full hover:border-menu-lucky/60 data-[state=open]:border-menu-lucky sm:max-w-xs"
          >
            <SelectValue placeholder={texts.placeholder} />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>{texts.ttiGroup}</SelectLabel>
              {FORTUNE_ZODIAC.map((item) => (
                <SelectItem
                  key={item.key}
                  value={toDailyLuckSelectValue({ kind: 'tti', key: item.key })}
                  className="min-h-11 data-[state=checked]:bg-menu-lucky/10"
                >
                  {item.name}
                </SelectItem>
              ))}
            </SelectGroup>
            <SelectGroup>
              <SelectLabel>{texts.starSignGroup}</SelectLabel>
              {FORTUNE_STAR_SIGNS.map((item) => (
                <SelectItem
                  key={item.key}
                  value={toDailyLuckSelectValue({
                    kind: 'star-sign',
                    key: item.key,
                  })}
                  className="min-h-11 data-[state=checked]:bg-menu-lucky/10"
                >
                  {item.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      {selection === null ? (
        <p className="text-sm leading-6 break-keep text-muted-foreground">
          {texts.emptyNotice}
        </p>
      ) : (
        <FortuneConsentGateComponent>
          {fortune ? (
            <div className="space-y-3">
              <p aria-live="polite" className="sr-only">
                {`${fortune.name}${texts.announceSuffix}`}
              </p>
              <p className="text-lg leading-snug font-semibold break-keep text-foreground">
                {fortune.name}
              </p>
              <p className="max-w-[68ch] text-base leading-7 break-keep text-foreground">
                {fortune.summary}
              </p>
              <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm leading-6">
                <div>
                  <dt className="text-muted-foreground">{texts.luckyColor}</dt>
                  <dd className="text-base font-semibold text-foreground">
                    {fortune.color}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">
                    {texts.luckyNumbers}
                  </dt>
                  <dd className="font-mono text-base font-semibold text-foreground tabular-nums">
                    {fortune.numbers.join(', ')}
                  </dd>
                </div>
              </dl>
              <DailyLuckLinkComponent
                href={fortune.detailPath}
                label={texts.detailLink}
                variant="ghost"
                handoff={selection ? { key: selection.key } : null}
              />
            </div>
          ) : null}
        </FortuneConsentGateComponent>
      )}
    </section>
  );
}
