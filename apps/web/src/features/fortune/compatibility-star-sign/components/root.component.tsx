'use client';

import dynamic from 'next/dynamic';
import type { JSX } from 'react';
import {
  FortuneCompatibilityPanelSkeletonComponent,
  FortuneCompatibilityRootComponent,
} from '@/features/fortune/shared/components/compatibility-root.component';

// panel은 동의(granted) 뒤에만 내려받는다. 문구 묶음은 panel 아래에서만 import한다
const Panel = dynamic(
  () =>
    import(
      '@/features/fortune/compatibility-star-sign/components/panel.component'
    ).then((module) => module.FortuneCompatibilityStarSignPanelComponent),
  { ssr: false, loading: () => <FortuneCompatibilityPanelSkeletonComponent /> }
);

export function FortuneCompatibilityStarSignComponent(): JSX.Element {
  return <FortuneCompatibilityRootComponent Panel={Panel} />;
}
