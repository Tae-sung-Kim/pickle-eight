import type { JSX } from 'react';
import {
  FaqComponent,
  type FaqPropsType,
} from '@/components/common/faq.component';

type DateToolsGuidePropsType = Readonly<{
  heading: string;
  body: string;
  faqItems: FaqPropsType['items'];
}>;

/** 계산 설명(h2) + FAQ. 서버 HTML에 그대로 들어간다 */
export function DateToolsGuideComponent({
  heading,
  body,
  faqItems,
}: DateToolsGuidePropsType): JSX.Element {
  return (
    <div className="mx-auto mt-10 w-full max-w-2xl space-y-10">
      <section>
        <h2 className="text-xl leading-tight font-semibold break-keep text-foreground sm:text-2xl">
          {heading}
        </h2>
        <p className="mt-3 text-base leading-7 break-keep text-foreground">
          {body}
        </p>
      </section>
      <FaqComponent items={faqItems} />
    </div>
  );
}
