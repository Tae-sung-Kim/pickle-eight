import { FORTUNE_DISCLAIMER_TEXT } from '@pickle-eight/core/fortune/constants/fortune-notice.constant';
import { FORTUNE_ROUTES } from '@pickle-eight/core/fortune/constants/fortune-route.constant';
import { getKoreaDateKey } from '@pickle-eight/core/shared/lib/date';
import type { JSX } from 'react';
import { ScreenHandoffLinkComponent } from '@/components/common/screen-handoff-link.component';
import { buildTtiPreviewLines } from '@/features/fortune/utils/tti-preview.util';

const PREVIEW_TEXTS = {
  title: '오늘의 띠별 한 줄 운세',
  linkSuffix: '자세히 보기',
} as const;

/**
 * 동의 게이트 밖 서버 컴포넌트. 입력·저장 없이 KST 오늘 날짜로 12띠 한 줄을 서버 HTML에 낸다.
 * 날짜를 서버가 매 요청 계산하므로 페이지는 동적 렌더여야 한다(page.tsx의 dynamic).
 */
export function FortuneTtiPreviewComponent(): JSX.Element {
  const lines = buildTtiPreviewLines(getKoreaDateKey());

  return (
    <section
      aria-labelledby="tti-preview-title"
      className="space-y-3 rounded-panel border border-border bg-card p-5 sm:p-8"
    >
      <h2
        id="tti-preview-title"
        className="text-xl leading-tight font-semibold break-keep text-foreground sm:text-2xl"
      >
        {PREVIEW_TEXTS.title}
      </h2>
      <p className="text-sm leading-6 break-keep text-muted-foreground">
        {FORTUNE_DISCLAIMER_TEXT}
      </p>
      <ul>
        {lines.map((line) => (
          <li
            key={line.key}
            className="space-y-1 border-t border-border py-3 first:border-t-0"
          >
            <p className="text-base leading-7 break-keep text-foreground">
              <strong className="font-semibold">{line.name}</strong>{' '}
              {line.summary}
            </p>
            <ScreenHandoffLinkComponent
              href={FORTUNE_ROUTES.tti}
              handoff={{ key: line.key }}
              aria-label={`${line.name} ${PREVIEW_TEXTS.linkSuffix}`}
              className="inline-flex min-h-11 items-center rounded-sm text-sm font-medium text-menu-fortune underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              {PREVIEW_TEXTS.linkSuffix}
            </ScreenHandoffLinkComponent>
          </li>
        ))}
      </ul>
    </section>
  );
}
