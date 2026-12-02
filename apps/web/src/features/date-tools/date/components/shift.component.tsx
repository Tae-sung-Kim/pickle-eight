'use client';

import { parseDateKey } from '@pickle-eight/core/shared/lib/date';
import { type FormEvent, useEffect, useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DATE_TOOLS_DATE } from '@/features/date-tools/constants/date-tools-copy.constant';
import type { DateToolsShiftDirectionType } from '@/features/date-tools/types/date-tools.type';
import { getDateToolsShiftResult } from '@/features/date-tools/utils/date-tools.util';
import { useKoreaDateKey } from '@/features/fortune/hooks/use-korea-date-key.hook';
import {
  NO_SON_DAYS_MAX_YEAR,
  NO_SON_DAYS_MIN_YEAR,
} from '@/features/no-son-days/constants/no-son-days-route.constant';
import { DateToolsDateNextLinkComponent } from './diff.component';

const V = DATE_TOOLS_DATE.view;

type SubmittedType = Readonly<{
  baseKey: string;
  daysText: string;
  direction: DateToolsShiftDirectionType;
}>;

/** 입력값은 메모리에서만 쓴다(저장·전송·URL·로그 없음). name 속성도 두지 않는다 */
export function DateToolsDateShiftComponent() {
  const baseId = useId();
  const daysId = useId();
  const [baseKey, setBaseKey] = useState('');
  const [daysText, setDaysText] = useState('');
  const [direction, setDirection] =
    useState<DateToolsShiftDirectionType>('after');
  const todayKey = useKoreaDateKey();
  const ready = todayKey !== null;
  const [submitted, setSubmitted] = useState<SubmittedType | null>(null);

  // 서버 HTML과 달라지지 않도록 오늘 날짜는 마운트 후에 채운다
  useEffect(() => {
    if (todayKey) setBaseKey((prev) => prev || todayKey);
  }, [todayKey]);

  // 공유 링크 ?base=&days=&dir=(before|after)는 일반 날짜라 열자마자 조회한다
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const base = query.get('base');
    const days = query.get('days');
    if (!base || !days) return;
    const dir = query.get('dir') === 'before' ? 'before' : 'after';
    setBaseKey(base);
    setDaysText(days);
    setDirection(dir);
    setSubmitted({ baseKey: base, daysText: days, direction: dir });
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted({ baseKey, daysText, direction });
  }

  const result = submitted
    ? getDateToolsShiftResult(
        submitted.baseKey,
        submitted.daysText,
        submitted.direction
      )
    : null;
  const resultDate = result?.ok ? parseDateKey(result.dateKey) : null;
  const resultText =
    result?.ok && resultDate
      ? V.dateText(
          resultDate.year,
          resultDate.month,
          resultDate.day,
          V.weekdays[result.weekdayIndex]
        )
      : null;

  return (
    <div>
      <form
        noValidate
        onSubmit={handleSubmit}
        autoComplete="off"
        className="space-y-4"
      >
        <div className="space-y-2">
          <Label htmlFor={baseId}>{V.baseLabel}</Label>
          <Input
            id={baseId}
            type="date"
            value={baseKey}
            onChange={(e) => setBaseKey(e.target.value)}
            className="h-11"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor={daysId}>{V.daysLabel}</Label>
          <div className="flex items-center gap-2">
            <Input
              id={daysId}
              type="text"
              inputMode="numeric"
              value={daysText}
              onChange={(e) => setDaysText(e.target.value)}
              className="h-11"
            />
            <span className="text-sm text-foreground">{V.daysUnit}</span>
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-sm leading-none font-medium">{V.directionLabel}</p>
          <div className="grid grid-cols-2 gap-2">
            {(['after', 'before'] as const).map((value) => (
              <Button
                key={value}
                type="button"
                variant={direction === value ? 'default' : 'outline'}
                aria-pressed={direction === value}
                onClick={() => setDirection(value)}
                className="h-11"
              >
                {V[value]}
              </Button>
            ))}
          </div>
        </div>
        <Button type="submit" className="h-11 w-full" disabled={!ready}>
          {V.shiftSubmit}
        </Button>
      </form>
      <div
        aria-live="polite"
        className="mt-6 rounded-lg border border-border bg-card p-5 text-center"
      >
        {result === null && (
          <p className="text-sm text-muted-foreground">{V.shiftIdle}</p>
        )}
        {result?.ok === false && (
          <p className="text-sm text-destructive">
            {DATE_TOOLS_DATE.errors.shift[result.error]}
          </p>
        )}
        {resultText && submitted && (
          <>
            <p className="text-2xl font-bold text-menu-no-son-days">
              {resultText}
            </p>
            <p className="mt-2 text-sm text-foreground">
              {V.shiftText(
                submitted.baseKey,
                Number(submitted.daysText.trim()),
                V[submitted.direction],
                resultText
              )}
            </p>
          </>
        )}
      </div>
      {/* 손 없는 날 달력은 2026~2049만 지원한다. 밖이면 링크를 뺀다 */}
      {resultText &&
        result?.ok &&
        resultDate &&
        resultDate.year >= NO_SON_DAYS_MIN_YEAR &&
        resultDate.year <= NO_SON_DAYS_MAX_YEAR && (
          <DateToolsDateNextLinkComponent dateKey={result.dateKey} />
        )}
    </div>
  );
}
