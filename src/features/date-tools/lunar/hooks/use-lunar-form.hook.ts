'use client';

import { useEffect, useReducer } from 'react';
import type { DateToolsDirectionType } from '@/features/date-tools/types/date-tools.type';
import { getKoreaDateKey, getKoreaYmd } from '@/lib/date';
import { convertSolarToLunar } from '@/lib/lunar-calendar';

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
    dispatch({
      type: 'init',
      input: {
        solarKey: getKoreaDateKey(),
        year: lunar ? String(lunar.year) : '',
        month: lunar ? String(lunar.month) : '',
        day: lunar ? String(lunar.day) : '',
        isLeapMonth: lunar?.isLeapMonth ?? false,
      },
    });
  }, []);

  return { state, dispatch };
}
