import { FORTUNE_FORBIDDEN_TERMS } from '@pickle-eight/core/fortune/constants/fortune-copy-rule.constant';
import { FORTUNE_ROUTES } from '@pickle-eight/core/fortune/constants/fortune-route.constant';
import { FORTUNE_SAMJAE_MENU_TEXTS } from '@pickle-eight/core/fortune/constants/fortune-samjae-menu.constant';
import { FORTUNE_ZODIAC } from '@pickle-eight/core/fortune/constants/fortune-zodiac.constant';
import type { FortuneTtiKeyType } from '@pickle-eight/core/fortune/types/fortune.type';
import { getSeollalDate } from '@pickle-eight/core/fortune/utils/fortune-lunar.util';
import { getSolarTermTime } from '@pickle-eight/core/fortune/utils/fortune-solar-term.util';
import {
  determineFortuneTti,
  getSeollalTti,
} from '@pickle-eight/core/fortune/utils/fortune-tti.util';
import { MENU_LIST } from '@pickle-eight/core/menu/menu.constant';
import { describe, expect, it } from 'vitest';
import {
  SAMJAE_NOTICES,
  SAMJAE_PHASE_NAMES,
  SAMJAE_SEO,
} from '@/features/fortune/constants/fortune-samjae.constant';
import {
  buildSamjaeTableRows,
  getSamjaeBaseYear,
  getSamjaeCycle,
  getSamjaePhase,
  getSamjaeSearchYear,
  getSamjaeStartKey,
} from '@/features/fortune/utils/fortune-samjae.util';
import {
  buildSamjaeBreadcrumb,
  buildSamjaeFaq,
  buildSamjaeMetadata,
} from '@/features/fortune/utils/fortune-samjae-seo.util';
import { collectTexts, findForbidden } from '../helpers/copy-check.util';

/** 삼재 전용 금칙어(소스 스캔에 걸리지 않게 테스트에 둔다) */
const SAMJAE_FORBIDDEN_TERMS = [
  '부적',
  '굿',
  '상담',
  '액막이',
  '액운',
  '재앙',
  '지금 조심',
  '큰일',
  '불길',
  '피할 수 없',
];

const kst = (text: string) => new Date(`${text}+09:00`);

describe('삼재 그룹 (AC-3)', () => {
  const groups: Record<string, FortuneTtiKeyType[]> = {
    tiger: ['monkey', 'rat', 'dragon'],
    monkey: ['tiger', 'horse', 'dog'],
    pig: ['snake', 'rooster', 'ox'],
    snake: ['pig', 'rabbit', 'goat'],
  };

  it('12띠 각각의 들삼재 해 띠가 그룹 표와 같다', () => {
    for (const [start, members] of Object.entries(groups)) {
      for (const m of members) expect(getSamjaeStartKey(m)).toBe(start);
    }
  });

  it('2027은 돼지·토끼·양 날삼재, 2028은 호랑이·말·개 들삼재', () => {
    for (const k of ['pig', 'rabbit', 'goat'] as const) {
      expect(getSamjaePhase(k, 2027)).toBe('nal');
    }
    for (const k of ['tiger', 'horse', 'dog'] as const) {
      expect(getSamjaePhase(k, 2028)).toBe('deul');
    }
    expect(getSamjaePhase('rat', 2027)).toBeNull();
  });
});

describe('3년 구간 (AC-4)', () => {
  it('들·눌·날 순서로 연속 3년', () => {
    const c = getSamjaeCycle('tiger', 2028);
    expect(c).toEqual({ deul: 2028, nul: 2029, nal: 2030 });
    expect(getSamjaePhase('tiger', c.deul)).toBe('deul');
    expect(getSamjaePhase('tiger', c.nul)).toBe('nul');
    expect(getSamjaePhase('tiger', c.nal)).toBe('nal');
  });

  it('삼재 중이면 진행 중 구간, 아니면 다음 구간', () => {
    // 돼지띠: 2026(말)=눌? 2025 뱀 들, 2026 말 눌, 2027 양 날
    expect(getSamjaeCycle('pig', 2026)).toEqual({
      deul: 2025,
      nul: 2026,
      nal: 2027,
    });
    expect(getSamjaeCycle('pig', 2028).deul).toBe(2037);
    for (const { key } of FORTUNE_ZODIAC) {
      const c = getSamjaeCycle(key, 2100);
      expect(c.deul).toBeGreaterThanOrEqual(2100 - 2);
      expect(getSamjaePhase(key, c.deul)).toBe('deul');
    }
  });

  it('표는 12행이고 띠 순서가 FORTUNE_ZODIAC과 같다', () => {
    const rows = buildSamjaeTableRows(2026);
    expect(rows.map((r) => r.key)).toEqual(FORTUNE_ZODIAC.map((z) => z.key));
    for (const r of rows) {
      expect(r.samjaeKeys).toHaveLength(3);
      expect(r.years.map((y) => y.year)).toEqual([2026, 2027, 2028]);
    }
  });
});

describe('입춘·설날 (AC-5)', () => {
  const ymd = (m: { month: number; day: number }, year: number) => ({
    year,
    month: m.month,
    day: m.day,
  });

  it('입춘이 설날보다 앞선 해: 사이 날짜는 입춘 기준 그해 띠, 설날 기준 전년 띠', () => {
    const year = Array.from({ length: 100 }, (_, i) => 1930 + i).find((y) => {
      const l = getSolarTermTime(y, 2);
      const s = getSeollalDate(y);
      return (
        l && (l.month < s.month || (l.month === s.month && l.day < s.day - 1))
      );
    });
    expect(year).toBeDefined();
    const s = getSeollalDate(year as number);
    const day = { year: year as number, month: s.month, day: s.day - 1 };
    const r = determineFortuneTti(day);
    expect(r.kind).toBe('single');
    if (r.kind === 'single') expect(r.key).not.toBe(getSeollalTti(day));
  });

  it('설날이 입춘보다 앞선 해: 사이 날짜는 설날 기준 그해 띠, 입춘 기준 전년 띠', () => {
    const year = Array.from({ length: 100 }, (_, i) => 1930 + i).find((y) => {
      const l = getSolarTermTime(y, 2);
      const s = getSeollalDate(y);
      return (
        l && (s.month < l.month || (s.month === l.month && s.day < l.day - 1))
      );
    });
    expect(year).toBeDefined();
    const l = getSolarTermTime(year as number, 2);
    if (!l) throw new Error('입춘 표 없음');
    const day = ymd({ month: l.month, day: l.day - 1 }, year as number);
    const r = determineFortuneTti(day);
    expect(r.kind).toBe('single');
    if (r.kind === 'single') expect(r.key).not.toBe(getSeollalTti(day));
  });
});

describe('기준 연도 (AC-6)', () => {
  it('입춘 전후', () => {
    expect(getSamjaeBaseYear(kst('2027-02-03T12:00:00'))).toBe(2026);
    expect(getSamjaeBaseYear(kst('2027-02-05T12:00:00'))).toBe(2027);
    expect(getSamjaeBaseYear(kst('2027-01-01T00:00:00'))).toBe(2026);
  });

  it('입춘 당일은 시:분까지 비교', () => {
    const l = getSolarTermTime(2027, 2);
    if (!l) throw new Error('입춘 표 없음');
    const p = (n: number) => String(n).padStart(2, '0');
    const at = (min: number) =>
      kst(
        `2027-${p(l.month)}-${p(l.day)}T${p(l.hour)}:${p(l.minute)}:00`
      ).getTime() +
      min * 60_000;
    expect(getSamjaeBaseYear(new Date(at(-1)))).toBe(2026);
    expect(getSamjaeBaseYear(new Date(at(0)))).toBe(2027);
  });

  it('검색어 연도: 9월까지 그해, 10월부터 다음 해(입춘과 무관)', () => {
    expect(getSamjaeSearchYear(kst('2027-01-10T12:00:00'))).toBe(2027);
    expect(getSamjaeSearchYear(kst('2027-06-01T12:00:00'))).toBe(2027);
    expect(getSamjaeSearchYear(kst('2027-09-30T23:59:00'))).toBe(2027);
    expect(getSamjaeSearchYear(kst('2027-10-01T00:00:00'))).toBe(2028);
  });

  it('표 범위 밖(2029년 이후)은 2월 4일 0시 근사', () => {
    expect(getSolarTermTime(2030, 2)).toBeNull();
    expect(getSamjaeBaseYear(kst('2030-02-03T23:59:00'))).toBe(2029);
    expect(getSamjaeBaseYear(kst('2030-02-04T00:00:00'))).toBe(2030);
  });
});

describe('문구·SEO (AC-7, AC-8, AC-10)', () => {
  const base = 2026;
  const texts = collectTexts([
    ['notices', SAMJAE_NOTICES],
    ['phases', SAMJAE_PHASE_NAMES],
    ['menu', FORTUNE_SAMJAE_MENU_TEXTS],
    ['title', SAMJAE_SEO.title(base + 1)],
    ['description', SAMJAE_SEO.description(base)],
    ['keywords', SAMJAE_SEO.keywords(base + 1)],
    ['ogAlt', SAMJAE_SEO.ogAlt(base + 1)],
    ['faq', buildSamjaeFaq(base + 1)],
  ]);

  it('고지 두 문장이 있다', () => {
    expect(SAMJAE_NOTICES).toEqual([
      '재미로 보는 전통 풍속입니다.',
      '결과는 실제 일을 약속하지 않습니다.',
    ]);
  });

  it('금칙어 0건', () => {
    const rule = {
      forbiddenTerms: [...FORTUNE_FORBIDDEN_TERMS, ...SAMJAE_FORBIDDEN_TERMS],
      forbiddenPatterns: [],
    };
    expect(texts.flatMap((t) => findForbidden(t, rule))).toEqual([]);
  });

  it('"사주"가 없다', () => {
    expect(texts.filter((t) => t.text.includes('사주'))).toEqual([]);
  });

  it('메타데이터와 JSON-LD 입력', () => {
    const meta = buildSamjaeMetadata(base, base + 1);
    expect(String(meta.title)).toContain('2027 삼재');
    expect(buildSamjaeFaq(base + 1)).toHaveLength(4);
    expect(buildSamjaeBreadcrumb()).toHaveLength(3);
  });

  it('운세 메뉴에 등록되고 준비 중이 아니다', () => {
    const item = MENU_LIST.find((g) => g.group === 'fortune')?.items.find(
      (i) => i.href === FORTUNE_ROUTES.samjae
    );
    expect(item?.label).toBe(FORTUNE_SAMJAE_MENU_TEXTS.label);
    expect(item && 'comingSoon' in item ? item.comingSoon : false).toBeFalsy();
  });
});
