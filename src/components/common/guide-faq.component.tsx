import type { JSX } from 'react';
import { CollapsibleComponent } from '@/components/common/collapsible.component';
import {
  FaqComponent,
  type FaqPropsType,
} from '@/components/common/faq.component';

type GuideFaqPropsType = Readonly<{
  heading: string;
  body: string;
  faqItems: FaqPropsType['items'];
}>;

/** 계산 설명(접힘, h2) + FAQ. 접혀 있어도 본문은 서버 HTML에 그대로 들어간다 */
export function GuideFaqComponent({
  heading,
  body,
  faqItems,
}: GuideFaqPropsType): JSX.Element {
  return (
    <div className="mx-auto mt-10 w-full max-w-2xl space-y-10">
      <CollapsibleComponent heading={heading} level={2}>
        <p className="mt-3 text-base leading-7 break-keep text-foreground">
          {body}
        </p>
      </CollapsibleComponent>
      <FaqComponent items={faqItems} />
    </div>
  );
}
