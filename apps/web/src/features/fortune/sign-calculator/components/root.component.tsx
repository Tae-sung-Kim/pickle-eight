'use client';

import {
  FORTUNE_CALCULATOR,
  FORTUNE_CALCULATOR_COMMON,
} from '@pickle-eight/core/fortune/constants/fortune-calculator.constant';
import { FORTUNE_STAR_SIGNS } from '@pickle-eight/core/fortune/constants/fortune-star-sign.constant';
import {
  FORTUNE_STAR_SIGN_TIME_QUESTION_TEXTS,
  FORTUNE_TTI_TIME_QUESTION_TEXTS,
} from '@pickle-eight/core/fortune/constants/fortune-time-question.constant';
import type {
  FortuneCalculatorResultType,
  FortuneClockTimeType,
} from '@pickle-eight/core/fortune/types/fortune.type';
import {
  getFortuneStarSignCalculatorResult,
  getFortuneTtiCalculatorResult,
} from '@pickle-eight/core/fortune/utils/fortune-calculator.util';
import { parseDateKey } from '@pickle-eight/core/shared/lib/date';
import { type FormEvent, useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useKoreaDateKey } from '@/features/fortune/hooks/use-korea-date-key.hook';
import { FortuneBirthTimeFormComponent } from '@/features/fortune/shared/components/birth-time-form.component';
import {
  type FortuneSignCalculatorKindType,
  FortuneSignCalculatorResultComponent,
} from './result.component';

type SubmittedType = Readonly<{ birthKey: string; todayKey: string }>;

const pad = (n: number): string => String(n).padStart(2, '0');

/** 시각 질문 설명. 기존 운세 화면과 같은 문구 틀에 경계 시각을 채운다 */
function buildTimeDescription(
  kind: FortuneSignCalculatorKindType,
  birthKey: string,
  boundary: FortuneClockTimeType,
  afterKey: string
): string {
  const birth = parseDateKey(birthKey);
  if (!birth) {
    return '';
  }
  const clock = `${pad(boundary.hour)}:${pad(boundary.minute)}`;
  if (kind === 'tti') {
    const t = FORTUNE_TTI_TIME_QUESTION_TEXTS;
    return `${t.timeIntro} ${t.timeBoundaryTemplate
      .replace('{연도}', String(birth.year))
      .replace('{M}', String(birth.month))
      .replace('{D}', String(birth.day))
      .replace('{HH:mm}', clock)}`;
  }
  const t = FORTUNE_STAR_SIGN_TIME_QUESTION_TEXTS;
  const name = FORTUNE_STAR_SIGNS.find((s) => s.key === afterKey)?.name ?? '';
  return `${t.intro} ${birth.year}년 ${name} 시작 시각은 ${birth.month}월 ${birth.day}일 ${clock}${t.kst}입니다.`;
}

type FortuneSignCalculatorPropsType = Readonly<{
  kind: FortuneSignCalculatorKindType;
}>;

/** 입력값은 메모리에서만 쓴다(저장·전송·URL·로그 없음). name 속성도 두지 않는다 */
export function FortuneSignCalculatorComponent({
  kind,
}: FortuneSignCalculatorPropsType) {
  const view = FORTUNE_CALCULATOR[kind].view;
  const birthId = useId();
  const [birthKey, setBirthKey] = useState('');
  const todayKey = useKoreaDateKey() ?? '';
  const [submitted, setSubmitted] = useState<SubmittedType | null>(null);
  // 경계일에 넣은 시각 또는 '시각 모름'. 다시 제출하면 비운다
  const [time, setTime] = useState<FortuneClockTimeType | 'unknown' | null>(
    null
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted({ birthKey, todayKey });
    setTime(null);
  }

  const clock = time && time !== 'unknown' ? time : null;
  let result: FortuneCalculatorResultType<string> | null = null;
  if (submitted) {
    const calculate =
      kind === 'tti'
        ? getFortuneTtiCalculatorResult
        : getFortuneStarSignCalculatorResult;
    result = calculate(submitted.birthKey, submitted.todayKey, clock);
  }
  const needsTime = result?.ok === true && result.kind === 'need-time';

  return (
    <div className="mx-auto w-full max-w-md">
      <form
        noValidate
        onSubmit={handleSubmit}
        autoComplete="off"
        className="space-y-4"
      >
        <div className="space-y-2">
          <Label htmlFor={birthId}>
            {FORTUNE_CALCULATOR_COMMON.birthLabel}
          </Label>
          <Input
            id={birthId}
            type="date"
            value={birthKey}
            max={todayKey || undefined}
            onChange={(e) => setBirthKey(e.target.value)}
            className="h-11"
          />
        </div>
        <Button type="submit" className="h-11 w-full" disabled={!todayKey}>
          {view.submit}
        </Button>
      </form>
      {submitted &&
        result?.ok === true &&
        result.kind === 'need-time' &&
        time !== 'unknown' && (
          <div className="mt-6 rounded-lg border border-border bg-card p-4">
            <FortuneBirthTimeFormComponent
              key={submitted.birthKey}
              description={buildTimeDescription(
                kind,
                submitted.birthKey,
                result.boundary,
                result.after
              )}
              onSubmit={setTime}
              onUnknown={() => setTime('unknown')}
            />
          </div>
        )}
      <FortuneSignCalculatorResultComponent
        kind={kind}
        result={result}
        isTimeUnknown={needsTime && time === 'unknown'}
        isEarlyYear={
          (parseDateKey(submitted?.birthKey ?? '')?.month ?? 12) <= 2
        }
      />
    </div>
  );
}
