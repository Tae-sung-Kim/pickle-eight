import type { JSX } from 'react';
import { SAMJAE_VIEW } from '@/features/fortune/constants/fortune-samjae-view.constant';

/** 들·눌·날 설명과 입춘 경계 안내. 서버 컴포넌트 */
export function FortuneSamjaeGuideComponent(): JSX.Element {
  return (
    <section className="space-y-3">
      <h2 className="text-xl leading-snug font-semibold text-foreground">
        {SAMJAE_VIEW.guide.title}
      </h2>
      {SAMJAE_VIEW.guide.items.map((item) => (
        <div key={item.title} className="space-y-1">
          <h3 className="font-semibold text-foreground">{item.title}</h3>
          <p className="text-sm leading-relaxed break-keep text-muted-foreground md:text-base">
            {item.body}
          </p>
        </div>
      ))}
    </section>
  );
}
