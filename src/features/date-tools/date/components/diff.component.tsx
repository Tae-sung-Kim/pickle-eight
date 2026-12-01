'use client';

import Link from 'next/link';
import { type FormEvent, useEffect, useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DATE_TOOLS_DATE } from '@/features/date-tools/constants/date-tools-copy.constant';
import { getDateToolsDiffResult } from '@/features/date-tools/utils/date-tools.util';
import { useKoreaDateKey } from '@/features/fortune/hooks/use-korea-date-key.hook';

const V = DATE_TOOLS_DATE.view;

/** 결과 아래 손 없는 날 달력 링크. dateKey(계산 결과 YYYY-MM-DD)가 있으면 ?date=로 그 날을 표시한다 */
export function DateToolsDateNextLinkComponent({
  dateKey,
}: Readonly<{ dateKey?: string }>) {
  return (
    <div className="mt-4 text-center sm:flex sm:flex-wrap sm:items-baseline sm:justify-center sm:gap-x-2">
      <p className="text-sm leading-6 break-keep text-muted-foreground">
        {V.nextLinkIntro}
      </p>
      <Link
        href={dateKey ? `${V.nextLinkHref}?date=${dateKey}` : V.nextLinkHref}
        className="inline-flex min-h-11 items-center rounded-sm text-base font-medium break-keep text-primary underline underline-offset-4 hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
      >
        {V.nextLinkLabel}
      </Link>
    </div>
  );
}

type SubmittedType = Readonly<{ startKey: string; endKey: string }>;

/** 입력값은 메모리에서만 쓴다(저장·전송·URL·로그 없음). name 속성도 두지 않는다 */
export function DateToolsDateDiffComponent() {
  const startId = useId();
  const endId = useId();
  const [startKey, setStartKey] = useState('');
  const [endKey, setEndKey] = useState('');
  const todayKey = useKoreaDateKey();
  const ready = todayKey !== null;
  const [submitted, setSubmitted] = useState<SubmittedType | null>(null);

  // 서버 HTML과 달라지지 않도록 오늘 날짜는 마운트 후에 채운다
  useEffect(() => {
    if (!todayKey) return;
    setStartKey((prev) => prev || todayKey);
    setEndKey((prev) => prev || todayKey);
  }, [todayKey]);

  // 공유 링크 ?start=&end=는 일반 날짜라 열자마자 조회한다
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const start = query.get('start');
    const end = query.get('end');
    if (!start || !end) return;
    setStartKey(start);
    setEndKey(end);
    setSubmitted({ startKey: start, endKey: end });
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted({ startKey, endKey });
  }

  const result = submitted
    ? getDateToolsDiffResult(submitted.startKey, submitted.endKey)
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
          <Label htmlFor={startId}>{V.startLabel}</Label>
          <Input
            id={startId}
            type="date"
            value={startKey}
            onChange={(e) => setStartKey(e.target.value)}
            className="h-11"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor={endId}>{V.endLabel}</Label>
          <Input
            id={endId}
            type="date"
            value={endKey}
            onChange={(e) => setEndKey(e.target.value)}
            className="h-11"
          />
        </div>
        <Button type="submit" className="h-11 w-full" disabled={!ready}>
          {V.diffSubmit}
        </Button>
      </form>
      <div
        aria-live="polite"
        className="mt-6 rounded-lg border border-border bg-card p-5 text-center"
      >
        {result === null && (
          <p className="text-sm text-muted-foreground">{V.diffIdle}</p>
        )}
        {result?.ok === false && (
          <p className="text-sm text-destructive">
            {DATE_TOOLS_DATE.errors.diff[result.error]}
          </p>
        )}
        {result?.ok === true && result.days < 0 && (
          <p className="text-base font-semibold text-menu-no-son-days">
            {V.reverseText(-result.days)}
          </p>
        )}
        {result?.ok === true && result.days >= 0 && (
          <>
            <p className="text-3xl font-bold text-menu-no-son-days">
              {V.excludeText(result.days)}
            </p>
            <p className="mt-2 text-sm text-foreground">
              {V.includeText(result.days)}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
