'use client';

import Link from 'next/link';
import type { ComponentProps, JSX } from 'react';

/** 돌림판 도착 경로. 링크 href와 받는 쪽이 같은 값을 쓴다 */
export const ROULETTE_PREFILL_TARGET = '/lucky-draw/roulette';

/** 화면 간 값 전달용 메모리 슬롯(새로고침하면 사라진다). 저장소·주소·네트워크 없음 */
let slot: readonly string[] | null = null;

/** 읽고 항상 비운다 */
export function takeRoulettePrefill(): readonly string[] | null {
  const taken = slot;
  slot = null;
  return taken;
}

type PropsType = Omit<ComponentProps<typeof Link>, 'href'> &
  Readonly<{ names: readonly string[] }>;

/** 클릭하면 이름 목록을 슬롯에 둔다. 서버 HTML은 일반 Link와 같다 */
export function RoulettePrefillLinkComponent({
  names,
  onClick,
  ...props
}: PropsType): JSX.Element {
  return (
    <Link
      {...props}
      href={ROULETTE_PREFILL_TARGET}
      onClick={(event) => {
        onClick?.(event);
        const isPlain =
          event.button === 0 &&
          !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
        if (isPlain) {
          slot = names;
        }
      }}
    />
  );
}
