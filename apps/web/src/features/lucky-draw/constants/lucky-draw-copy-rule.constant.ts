import { COPY_RULE_COMMON_FORBIDDEN_TERMS } from '@pickle-eight/core/shared/constants/copy-rule-common.constant';

/**
 * 검사 전용 상수. 테스트(unit/lucky-draw/lucky-draw-copy.test.ts)만 import한다.
 * 화면 코드는 import하지 않는다.
 */

/** 단순 포함 검사 금지어 */
export const LUCKY_DRAW_FORBIDDEN_WORDS: readonly string[] = [
  '내기',
  '배팅',
  '베팅',
  '판돈',
  '걸고',
  '복권',
  '로또',
  '사행',
  '상금',
  '당첨',
  '추첨',
  '밥값',
  '커피값',
  '쏘기',
  ...COPY_RULE_COMMON_FORBIDDEN_TERMS,
];

/** 단어 단위로만 검사하는 금지어 ("돈까스" 같은 이름은 예외) */
export const LUCKY_DRAW_FORBIDDEN_STANDALONE_WORDS: readonly string[] = ['돈'];

/** 부정형이라도 예외 문장 목록 밖에서는 쓰지 않는 단어 */
export const LUCKY_DRAW_RESTRICTED_WORDS: readonly string[] = ['보장', '보상'];

/** S-4 예외: "보장", "보상"이 들어갈 수 있는 정확한 문장 (페이지 meta description은 seo 상수가 채운다) */
export const LUCKY_DRAW_EXCEPTION_SENTENCES: readonly string[] = [
  '이 도구는 오락 목적으로 제공됩니다. 결과는 무작위로 정해지며, 추천이나 평가가 아니고 어떤 결과도 보장하지 않습니다.',
  '결과는 금전, 상품, 포인트, 경품 등 어떤 보상과도 관련이 없습니다.',
  '사다리 타기, 돌림판, 제비뽑기로 당번과 순서, 고를 항목을 무작위로 정해 보는 오락 목적의 도구입니다. 입력한 이름은 저장하지 않으며 결과는 보장하지 않습니다.',
  '참가자와 결과를 줄마다 입력하면 사다리를 그려 이름별 결과를 따라가 보는 오락 목적의 사다리 게임입니다. 2명부터 10명까지 할 수 있으며 결과는 보장하지 않습니다.',
  '항목을 28개까지 넣고 같은 크기의 칸으로 나뉜 돌림판을 돌려 하나를 고르는 오락 목적의 도구입니다. 뽑힌 항목을 빼고 다시 돌릴 수 있으며 결과는 보장하지 않습니다.',
  '항목을 30개까지 넣으면 뒷면 카드로 섞어 두고 한 장씩 열어 보는 오락 목적의 제비뽑기입니다. 결과는 보장하지 않습니다.',
  // FAQ 답 중 보상 부정형 (허브 FAQ 3번)
  '아니요. 운빨 뽑기는 오락 목적의 도구이며, 결과는 금전, 상품, 포인트, 경품 등 어떤 보상과도 관련이 없습니다.',
];
