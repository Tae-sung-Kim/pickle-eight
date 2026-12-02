'use client';

import {
  getKoreaDateKey,
  getKoreaYmd,
} from '@pickle-eight/core/shared/lib/date';
import { convertSolarToLunar } from '@pickle-eight/core/shared/lib/lunar-calendar';
import { useEffect, useReducer } from 'react';
import type { DateToolsDirectionType } from '@/features/date-tools/types/date-tools.type';

export type LunarFormInputType = Readonly<{
  solarKey: string;
  year: string;
  month: string;
  day: string;
  isLeapMonth: boolean;
}>;

type LunarFormStateType = Readonly<{
  direction: DateToolsDirectionType;
  input: LunarFormInputType;
  /** 제출 시점의 방향·입력. null이면 아직 제출 전 */
  submitted: Readonly<{
    direction: DateToolsDirectionType;
    input: LunarFormInputType;
  }> | null;
}>;

type LunarFormActionType =
  | { type: 'init'; input: LunarFormInputType }
  | { type: 'direction'; direction: DateToolsDirectionType }
  | {
      type: 'load';
      direction: DateToolsDirectionType;
      input: LunarFormInputType;
    }
  | { type: 'input'; patch: Partial<LunarFormInputType> }
  | { type: 'submit' };

const EMPTY_INPUT: LunarFormInputType = {
  solarKey: '',
  year: '',
  month: '',
  day: '',
  isLeapMonth: false,
};

function reducer(
  state: LunarFormStateType,
  action: LunarFormActionType
): LunarFormStateType {
  switch (action.type) {
    case 'init':
      return { ...state, input: action.input };
    case 'load':
      return {
        direction: action.direction,
        input: action.input,
        submitted: { direction: action.direction, input: action.input },
      };
    case 'direction':
      return { ...state, direction: action.direction, submitted: null };
    case 'input':
      return { ...state, input: { ...state.input, ...action.patch } };
    case 'submit':
      return {
        ...state,
        submitted: { direction: state.direction, input: state.input },
      };
  }
}

/** 방향·입력·제출값. 메모리에서만 쓴다. 마운트 후 KST 오늘로 양력·음력 칸을 채운다 */
export function useLunarForm() {
  const [state, dispatch] = useReducer(reducer, {
    direction: 'solar-to-lunar',
    input: EMPTY_INPUT,
    submitted: null,
  });

  useEffect(() => {
    const lunar = convertSolarToLunar(getKoreaYmd());
    const defaults: LunarFormInputType = {
      solarKey: getKoreaDateKey(),
      year: lunar ? String(lunar.year) : '',
      month: lunar ? String(lunar.month) : '',
      day: lunar ? String(lunar.day) : '',
      isLeapMonth: lunar?.isLeapMonth ?? false,
    };
    // 공유 링크 ?solar=YYYY-MM-DD 또는 ?lunar=YYYY-M-D(&leap=1)는 일반 날짜라 열자마자 조회한다
    const query = new URLSearchParams(window.location.search);
    const solar = query.get('solar');
    const lunarMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(
      query.get('lunar') ?? ''
    );
    if (solar) {
      dispatch({
        type: 'load',
        direction: 'solar-to-lunar',
        input: { ...defaults, solarKey: solar },
      });
    } else if (lunarMatch) {
      dispatch({
        type: 'load',
        direction: 'lunar-to-solar',
        input: {
          ...defaults,
          year: lunarMatch[1],
          month: lunarMatch[2],
          day: lunarMatch[3],
          isLeapMonth: query.get('leap') === '1',
        },
      });
    } else {
      dispatch({ type: 'init', input: defaults });
    }
  }, []);

  return { state, dispatch };
}
