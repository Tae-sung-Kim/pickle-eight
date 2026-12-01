'use client';

import { type FormEvent, useId } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DATE_TOOLS_RANGE } from '@/features/date-tools/constants/date-tools.constant';
import { DATE_TOOLS_LUNAR } from '@/features/date-tools/constants/date-tools-copy.constant';
import { useLunarForm } from '@/features/date-tools/lunar/hooks/use-lunar-form.hook';
import type { DateToolsDirectionType } from '@/features/date-tools/types/date-tools.type';
import {
  getDateToolsLunarToSolarResult,
  getDateToolsSolarToLunarResult,
} from '@/features/date-tools/utils/date-tools.util';
import { DateToolsLunarFieldsComponent } from './lunar-fields.component';
import { DateToolsLunarResultComponent } from './result.component';

const V = DATE_TOOLS_LUNAR.view;

const DIRECTIONS: ReadonlyArray<
  Readonly<{ value: DateToolsDirectionType; label: string }>
> = [
  { value: 'solar-to-lunar', label: V.solarToLunar },
  { value: 'lunar-to-solar', label: V.lunarToSolar },
];

/** 입력값은 메모리에서만 쓴다(저장·전송·URL·로그 없음). name 속성도 두지 않는다 */
export function DateToolsLunarComponent() {
  const solarId = useId();
  const { state, dispatch } = useLunarForm();
  const { direction, input, submitted } = state;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    dispatch({ type: 'submit' });
  }

  const result = !submitted
    ? null
    : submitted.direction === 'solar-to-lunar'
      ? getDateToolsSolarToLunarResult(submitted.input.solarKey)
      : getDateToolsLunarToSolarResult(
          submitted.input.year,
          submitted.input.month,
          submitted.input.day,
          submitted.input.isLeapMonth
        );

  return (
    <div className="mx-auto w-full max-w-md">
      <fieldset className="mb-4 grid grid-cols-2 gap-2">
        <legend className="sr-only">{V.directionLabel}</legend>
        {DIRECTIONS.map((item) => (
          <Button
            key={item.value}
            type="button"
            variant={direction === item.value ? 'default' : 'outline'}
            aria-pressed={direction === item.value}
            onClick={() =>
              dispatch({ type: 'direction', direction: item.value })
            }
            className="h-11"
          >
            {item.label}
          </Button>
        ))}
      </fieldset>
      <form
        noValidate
        onSubmit={handleSubmit}
        autoComplete="off"
        className="space-y-4"
      >
        {direction === 'solar-to-lunar' ? (
          <div className="space-y-2">
            <Label htmlFor={solarId}>{V.solarLabel}</Label>
            <Input
              id={solarId}
              type="date"
              value={input.solarKey}
              min={DATE_TOOLS_RANGE.solarMin}
              max={DATE_TOOLS_RANGE.solarMax}
              onChange={(e) =>
                dispatch({ type: 'input', patch: { solarKey: e.target.value } })
              }
              className="h-11"
            />
          </div>
        ) : (
          <DateToolsLunarFieldsComponent
            input={input}
            onChange={(patch) => dispatch({ type: 'input', patch })}
          />
        )}
        <Button type="submit" className="h-11 w-full">
          {V.submit}
        </Button>
      </form>
      <DateToolsLunarResultComponent result={result} />
    </div>
  );
}
