import { FORTUNE_ROUTES } from '@pickle-eight/core/fortune/constants/fortune-route.constant';
import { FORTUNE_ZODIAC } from '@pickle-eight/core/fortune/constants/fortune-zodiac.constant';
import type { FortuneFaqItemType } from '@pickle-eight/core/fortune/types/fortune.type';
import type { Metadata } from 'next';
import {
  SAMJAE_PHASE_NAMES,
  SAMJAE_PHASES,
  SAMJAE_SEO,
} from '@/features/fortune/constants/fortune-samjae.constant';
import { FORTUNE_BREADCRUMB_GROUP } from '@/features/fortune/constants/fortune-seo.constant';
import {
  buildSamjaeTableRows,
  getSamjaePhase,
} from '@/features/fortune/utils/fortune-samjae.util';
import { buildMetadata, canonicalUrl, SITE_NAME } from '@/lib/seo';

/** searchYear: 제목·키워드에 넣을 검색어 연도(`getSamjaeSearchYear`) */
export function buildSamjaeMetadata(
  baseYear: number,
  searchYear: number
): Metadata {
  return buildMetadata({
    title: SAMJAE_SEO.title(searchYear),
    description: SAMJAE_SEO.description(baseYear),
    pathname: FORTUNE_ROUTES.samjae,
    keywords: [...SAMJAE_SEO.keywords(searchYear)],
    ogImage: { alt: SAMJAE_SEO.ogAlt(searchYear) },
  });
}

/** 홈 > 운세 > 삼재 계산기 */
export function buildSamjaeBreadcrumb(): ReadonlyArray<{
  name: string;
  item: string;
}> {
  return [
    { name: SITE_NAME, item: canonicalUrl('/') },
    {
      name: FORTUNE_BREADCRUMB_GROUP.name,
      item: canonicalUrl(FORTUNE_BREADCRUMB_GROUP.pathname),
    },
    {
      name: SAMJAE_SEO.breadcrumbName,
      item: canonicalUrl(FORTUNE_ROUTES.samjae),
    },
  ];
}

const ttiName = (key: string): string =>
  FORTUNE_ZODIAC.find((z) => z.key === key)?.name ?? key;

/** FAQ. 답은 계산 함수 값으로 만든다. 화면과 FAQPage JSON-LD가 같은 배열을 쓴다 */
export function buildSamjaeFaq(
  searchYear: number
): readonly FortuneFaqItemType[] {
  const next = searchYear;
  const rows = buildSamjaeTableRows(next);
  const byPhase = SAMJAE_PHASES.map((phase) => {
    const names = rows
      .filter((r) => getSamjaePhase(r.key, next) === phase)
      .map((r) => ttiName(r.key));
    return `${SAMJAE_PHASE_NAMES[phase]} ${names.join('·')}`;
  })
    .filter((_, i) =>
      rows.some((r) => getSamjaePhase(r.key, next) === SAMJAE_PHASES[i])
    )
    .join(', ');
  const rat = rows[0].cycle;
  return [
    {
      question: `${next}년에 삼재인 띠는 무엇인가요?`,
      answer: `${next}년은 ${byPhase}입니다. 삼재는 12년마다 3년씩 이어지는 전통 풍속이며, 재미로 보는 참고용입니다.`,
    },
    {
      question: '내 띠는 몇 년에 삼재인가요?',
      answer: `띠마다 12년 주기로 3년씩 삼재가 옵니다. 예를 들어 쥐띠는 ${rat.deul}년부터 ${rat.nal}년까지입니다. 이 화면에서 띠를 고르면 내 띠의 구간을 볼 수 있습니다.`,
    },
    {
      question: '들삼재·눌삼재·날삼재는 각각 몇 년 차인가요?',
      answer:
        '삼재의 첫 해가 들삼재, 둘째 해가 눌삼재, 셋째 해가 날삼재입니다.',
    },
    {
      question: '띠는 입춘과 설날 중 무엇으로 나누나요?',
      answer:
        '이 화면은 입춘을 기준으로 나눕니다. 설날을 새해로 보는 방식과는 1월과 2월 초에 태어난 분은 띠가 다를 수 있으며, 띠 찾기에서 생년월일로 확인할 수 있습니다.',
    },
  ];
}
