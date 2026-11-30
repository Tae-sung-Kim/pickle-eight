'use client';

import type { JSX } from 'react';
import { ShareCardFrameComponent } from '@/components/share/share-card-frame.component';
import { ShareCardHostComponent } from '@/components/share/share-card-host.component';
import { SharePanelComponent } from '@/components/share/share-panel.component';
import { useShare } from '@/hooks/use-share.hook';
import { toShareCardKey } from '@/lib/share';
import {
  DAILY_LUCK_SHARE_FRAME,
  DAILY_LUCK_SHARE_TARGET,
} from '../../constants/daily-luck.constant';
import type { DailyLuckShareBodyType } from '../../types/daily-luck.type';
import { DailyLuckShareCardComponent } from './share-card.component';

type DailyLuckCardSharePropsType = Readonly<{
  /** 타로가 없거나 날짜 키가 null이면 null. 공유 패널 대신 안내 한 줄을 그린다 */
  body: DailyLuckShareBodyType | null;
}>;

export function DailyLuckCardShareComponent({
  body,
}: DailyLuckCardSharePropsType): JSX.Element | null {
  const { cardRef, controller } = useShare({
    target: DAILY_LUCK_SHARE_TARGET,
    cardKey: body ? toShareCardKey(body) : null,
    requiresPreview: false,
  });

  if (!body) {
    return null;
  }

  return (
    <>
      <SharePanelComponent
        controller={controller}
        previewAlt={`${DAILY_LUCK_SHARE_FRAME.featureName} ${body.tarot.name}`}
        previewTexts={[
          DAILY_LUCK_SHARE_FRAME.featureName,
          body.tarot.name,
          DAILY_LUCK_SHARE_FRAME.notice,
        ]}
      />
      <ShareCardHostComponent ref={cardRef}>
        <ShareCardFrameComponent frame={DAILY_LUCK_SHARE_FRAME}>
          <DailyLuckShareCardComponent body={body} />
        </ShareCardFrameComponent>
      </ShareCardHostComponent>
    </>
  );
}
