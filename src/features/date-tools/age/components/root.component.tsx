'use client';

import { type FormEvent, useEffect, useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DATE_TOOLS_AGE } from '@/features/date-tools/constants/date-tools-copy.constant';
import { getDateToolsAgeResult } from '@/features/date-tools/utils/date-tools.util';
import { useKoreaDateKey } from '@/features/fortune/hooks/use-korea-date-key.hook';
import { DateToolsAgeResultComponent } from './result.component';

const V = DATE_TOOLS_AGE.view;

type SubmittedType = Readonly<{
  birthKey: string;
  baseKey: string;
  todayKey: string;
}>;

/** 입력값은 메모리에서만 쓴다(저장·전송·URL·로그 없음). name 속성도 두지 않는다 */
export function DateToolsAgeComponent() {
  const birthId = useId();
  const baseId = useId();
  const [birthKey, setBirthKey] = useState('');
  const [baseKey, setBaseKey] = useState('');
  const todayKey = useKoreaDateKey() ?? '';
  const [submitted, setSubmitted] = useState<SubmittedType | null>(null);

  // 서버 HTML과 달라지지 않도록 기준일 기본값은 마운트 후 오늘로 채운다
  useEffect(() => {
    if (todayKey) setBaseKey((prev) => prev || todayKey);
  }, [todayKey]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted({ birthKey, baseKey, todayKey });
  }

  const result = submitted
    ? getDateToolsAgeResult(
        submitted.birthKey,
        submitted.baseKey,
        submitted.todayKey
      )
    : null;

  return (
    <div className="mx-auto w-full max-w-md">
      <form
        noValidate
        onSubmit={handleSubmit}
        autoComplete="off"
        className="space-y-4"
      >
        <div className="space-y-2">
          <Label htmlFor={birthId}>{V.birthLabel}</Label>
          <Input
            id={birthId}
            type="date"
            value={birthKey}
            max={todayKey || undefined}
            onChange={(e) => setBirthKey(e.target.value)}
            className="h-11"
          />
        </div>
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
        <Button type="submit" className="h-11 w-full" disabled={!todayKey}>
          {V.submit}
        </Button>
      </form>
      <DateToolsAgeResultComponent
        result={result}
        baseKey={submitted?.baseKey ?? ''}
      />
    </div>
  );
}
