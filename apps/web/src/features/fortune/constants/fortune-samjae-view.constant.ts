import type { SamjaePhaseType } from '@/features/fortune/constants/fortune-samjae.constant';

/** 삼재 화면 문구. 경고·권유 표현(조심, 피하세요, 막으려면)은 쓰지 않는다 */
export const SAMJAE_VIEW = {
  heading: '삼재 계산기',
  headerDescription: (year: number) =>
    `${year}년과 ${year + 1}년의 삼재를 띠로 확인합니다. 입춘을 기준으로 해가 바뀝니다.`,
  pickerTitle: '내 띠를 고르세요',
  pickerLegend: '내 띠',
  empty: '띠를 고르면 올해와 내년의 삼재 여부를 보여 드립니다.',
  thisYear: '올해',
  thisYearTopic: '올해는',
  nextYearTopic: '내년은',
  nextYear: '내년',
  stepTitle: '삼재 3년 구간',
  phaseOrder: {
    deul: '첫해',
    nul: '둘째 해',
    nal: '셋째 해',
  } satisfies Record<SamjaePhaseType, string>,
  /** 삼재 중: "올해는 들삼재 첫해입니다. 2028년까지 3년 구간입니다" */
  inPhase: (when: string, phaseName: string, order: string, endYear: number) =>
    `${when} ${phaseName} ${order}입니다. ${endYear}년까지 3년 구간입니다.`,
  /** 삼재 아님: "올해는 삼재가 아닙니다" + 다음 구간 */
  notPhase: (when: string, nextYear: number, phaseName: string) =>
    `${when} 삼재가 아닙니다. 다음 삼재는 ${nextYear}년 ${phaseName}로 시작합니다.`,
  finderTitle: '생년월일로 띠 찾기',
  table: {
    title: '12띠 삼재 표',
    caption: (baseYear: number) => `${baseYear}년부터 3년간 띠별 삼재 단계`,
    zodiac: '띠',
    none: '-',
    mine: '내 띠',
    cycle: (deul: number, nal: number) => `삼재 ${deul}~${nal}년`,
  },
  guide: {
    title: '삼재 읽는 법',
    items: [
      {
        title: '들삼재·눌삼재·날삼재',
        body: '삼재는 12년마다 3년 동안 이어지는 전통 풍속입니다. 첫 해를 들삼재, 둘째 해를 눌삼재, 셋째 해를 날삼재라고 부릅니다.',
      },
      {
        title: '띠 묶음',
        body: '띠는 네 묶음으로 나뉩니다. 원숭이·쥐·용띠는 호랑이해, 호랑이·말·개띠는 원숭이해, 뱀·닭·소띠는 돼지해, 돼지·토끼·양띠는 뱀해부터 삼재가 시작됩니다.',
      },
      {
        title: '입춘 기준',
        body: '이 화면은 해가 바뀌는 기준을 입춘으로 삼습니다. 입춘 전인 1월과 2월 초에는 아직 앞 해로 보고, 생년월일로 띠를 찾을 때도 같은 기준을 씁니다. 설날을 기준으로 하는 방식과는 띠가 다를 수 있습니다.',
      },
    ],
  },
  links: { tti: '띠별 운세 보러 가기' },
} as const;
