import { FORTUNE_TODAY_GUIDE } from '@pickle-eight/core/fortune/constants/fortune-guide.constant';
import type { JSX } from 'react';
import { CollapsibleComponent } from '@/components/common/collapsible.component';

/**
 * FortuneTodayGuideComponent
 * - 오늘의 운세 사용법·결과 읽는 법. h2 + 단락. 서버 컴포넌트.
 * - 본문은 fortune-guide.constant.ts(C-3b가 채움). 비어 있으면 아무것도 그리지 않는다.
 */
export function FortuneTodayGuideComponent(): JSX.Element | null {
  if (FORTUNE_TODAY_GUIDE.length === 0) return null;

  return (
    <section className="space-y-6">
      {FORTUNE_TODAY_GUIDE.map((section) => (
        <CollapsibleComponent
          key={section.heading}
          heading={section.heading}
          level={2}
        >
          {section.paragraphs.map((paragraph) => (
            <p
              key={paragraph}
              className="max-w-[68ch] text-sm leading-7 text-foreground sm:text-base"
            >
              {paragraph}
            </p>
          ))}
        </CollapsibleComponent>
      ))}
    </section>
  );
}
