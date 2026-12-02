'use client';

import { useEffect, useRef } from 'react';
import { takeScreenHandoff } from '@/lib/screen-handoff';

/**
 * 도착 화면이 열릴 때 넘어온 값을 한 번만 읽는다(읽으면 슬롯이 비워진다).
 * ref 가드로 StrictMode의 effect 이중 실행에서도 두 번째 읽기가 값을 지우지 못하게 한다.
 */
export function useTakeScreenHandoff<K extends string>(
  target: string,
  keys: readonly K[],
  onTake: (handoff: { key: K; isEarlyYear: boolean }) => void
): void {
  const tookRef = useRef(false);
  useEffect(() => {
    if (tookRef.current) {
      return;
    }
    tookRef.current = true;
    const handoff = takeScreenHandoff(target, keys);
    if (handoff) {
      onTake(handoff);
    }
  }, [target, keys, onTake]);
}
