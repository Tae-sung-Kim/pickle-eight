import type { FortuneFaqItemType } from '@pickle-eight/core/fortune/types/fortune.type';

/** 신년운세 FAQ 템플릿. 연도·이름은 인자로 받는다. 화면과 FAQPage JSON-LD가 같은 배열을 쓴다 */
const COMMON_FAQ: readonly FortuneFaqItemType[] = [
  {
    question: '신년운세는 어떻게 만들어졌나요?',
    answer:
      '띠와 별자리마다 서비스가 미리 써 둔 일반적인 한 해 흐름입니다. 생년월일로 계산하지 않아 같은 띠나 별자리에는 같은 내용이 보입니다.',
  },
];

export const FORTUNE_NEW_YEAR_FAQ = {
  hub: (year: number): readonly FortuneFaqItemType[] => [
    ...COMMON_FAQ,
    {
      question: `${year}년 띠는 어떻게 나누나요?`,
      answer:
        '입춘을 기준으로 나눕니다. 1월과 2월 초에 태어났다면 띠 계산기에서 확인해 보세요. 설날을 새해로 보는 방식과 다를 수 있습니다.',
    },
    {
      question: '신년운세는 믿을 만한가요?',
      answer:
        '운세는 과학적으로 입증된 것이 아니며 오락과 참고를 위한 콘텐츠입니다. 결과를 바탕으로 한 판단과 선택은 이용자 본인에게 있으며, 중요한 결정은 해당 분야 전문가와 상담하시기 바랍니다.',
    },
  ],
  tti: (name: string): readonly FortuneFaqItemType[] => [
    {
      question: `${name}는 몇 년생인가요?`,
      answer: `출생 연도는 이 화면의 ${name} 소개에서 볼 수 있습니다. 띠는 입춘을 기준으로 나누므로 1월과 2월 초에 태어났다면 전년도 띠일 수 있습니다.`,
    },
    {
      question: '띠는 무엇을 기준으로 나누나요?',
      answer:
        '입춘을 기준으로 합니다. 설날을 새해로 보는 방식도 있어 두 기준의 띠가 다를 수 있으며, 헷갈리면 띠 계산기에서 확인할 수 있습니다.',
    },
  ],
  starSign: (name: string, range: string): readonly FortuneFaqItemType[] => [
    {
      question: `${name}는 언제 태어난 별자리인가요?`,
      answer: `일반적으로 ${range}에 태어난 분이 ${name}입니다. 경계일은 해마다 하루 정도 달라질 수 있어 별자리 계산기에서 확인할 수 있습니다.`,
    },
  ],
} as const;
