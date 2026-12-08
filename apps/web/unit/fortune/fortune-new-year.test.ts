import fs from 'node:fs';
import path from 'node:path';
import {
  FORTUNE_NEW_YEAR_COMING_SOON,
  FORTUNE_NEW_YEAR_CURRENT_YEAR,
} from '@pickle-eight/core/fortune/constants/fortune-new-year.constant';
import { FORTUNE_ROUTES } from '@pickle-eight/core/fortune/constants/fortune-route.constant';
import { FORTUNE_STAR_SIGNS } from '@pickle-eight/core/fortune/constants/fortune-star-sign.constant';
import { FORTUNE_ZODIAC } from '@pickle-eight/core/fortune/constants/fortune-zodiac.constant';
import { FORTUNE_NEW_YEAR_COPY } from '@pickle-eight/core/fortune/constants/new-year/fortune-new-year-copy.constant';
import { getSeollalDate } from '@pickle-eight/core/fortune/utils/fortune-lunar.util';
import {
  getFortuneNewYearBirthYears,
  getFortuneNewYearEntry,
  getFortuneNewYearInfo,
  getFortuneNewYearKeys,
  getFortuneNewYearPath,
  getFortuneNewYearSections,
  getFortuneNewYearYears,
} from '@pickle-eight/core/fortune/utils/fortune-new-year.util';
import { getSolarTermTime } from '@pickle-eight/core/fortune/utils/fortune-solar-term.util';
import {
  MENU_GROUP_NAME_ENUM,
  MENU_LIST,
} from '@pickle-eight/core/menu/menu.constant';
import { describe, expect, test } from 'vitest';
import sitemap from '@/app/sitemap';
import { FORTUNE_NEW_YEAR_FAQ } from '@/features/fortune/constants/fortune-new-year-faq.constant';
import {
  FORTUNE_NEW_YEAR_SEO,
  FORTUNE_NEW_YEAR_VIEW,
} from '@/features/fortune/constants/fortune-new-year-seo.constant';
import {
  getFortuneNewYearDates,
  getFortuneNewYearPaths,
} from '@/features/fortune/utils/fortune-new-year-seo.util';
import { collectTexts } from '../helpers/copy-check.util';
import { listSourcePaths, ROOT } from '../helpers/source-scan.util';

/** 주석은 연도 예시를 쓸 수 있어 코드만 본다 */
const stripComments = (code: string) =>
  code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

const YEAR_B = FORTUNE_NEW_YEAR_CURRENT_YEAR + 1;

/** 연도를 바꿔 끼워 만든 신년 템플릿 문구 전부 */
function renderTemplates(year: number) {
  const { ganji, ganjiKo, ttiKey } = getFortuneNewYearInfo(year);
  const ttiName = FORTUNE_ZODIAC.find((z) => z.key === ttiKey)?.name ?? '';
  const hub = FORTUNE_NEW_YEAR_SEO.hub;
  const v = FORTUNE_NEW_YEAR_VIEW;
  return {
    ganjiKo,
    texts: [
      hub.title(year),
      hub.description(year, ganjiKo, ttiName),
      ...hub.keywords(year),
      hub.ogAlt(year),
      hub.heading(year),
      hub.headerDescription(year),
      FORTUNE_NEW_YEAR_SEO.tti.title(year, ganjiKo, ttiName),
      FORTUNE_NEW_YEAR_SEO.tti.description(year, ttiName, '요약입니다.'),
      FORTUNE_NEW_YEAR_SEO.tti.heading(year, ttiName),
      FORTUNE_NEW_YEAR_SEO.tti.headerDescription(ganjiKo, ttiName),
      FORTUNE_NEW_YEAR_SEO.starSign.title(year, '양자리'),
      FORTUNE_NEW_YEAR_SEO.starSign.description(year, '양자리', '요약입니다.'),
      FORTUNE_NEW_YEAR_SEO.starSign.headerDescription(year, '양자리'),
      v.intro.first(year, ganji, ttiName),
      v.pastLinkLabel(year),
      v.currentTtiBadge(year),
      v.ttiOthersTitle(year),
      v.starSignOthersTitle(year),
      v.existingLink.label(year),
      ...FORTUNE_NEW_YEAR_FAQ.hub(year).flatMap((f) => [f.question, f.answer]),
    ],
  };
}

describe('신년운세 간지·띠 (AC-6)', () => {
  test('2027 -> 정미·양띠, 2028 -> 무신·원숭이띠', () => {
    expect(getFortuneNewYearInfo(2027)).toMatchObject({
      ganjiKo: '정미',
      ttiKey: 'goat',
    });
    expect(getFortuneNewYearInfo(2028)).toMatchObject({
      ganjiKo: '무신',
      ttiKey: 'monkey',
    });
  });

  test('템플릿에 다른 연도를 넣으면 그 연도와 간지만 나온다', () => {
    const { ganjiKo, texts } = renderTemplates(2028);
    const all = texts.join('\n');
    expect(all).toContain('2028');
    expect(all).toContain(ganjiKo);
    expect(all).not.toContain('2027');
    expect(all).not.toContain('정미');
  });

  test('문구 본문에 4자리 연도와 간지가 없다', () => {
    const ganjiNames = Array.from(
      { length: 60 },
      (_, i) => `${getFortuneNewYearInfo(1984 + i).ganjiKo}년`
    );
    const texts = collectTexts([['copy', FORTUNE_NEW_YEAR_COPY]]);
    for (const { where, text } of texts) {
      expect(text, where).not.toMatch(/\d{4}/);
      for (const g of ganjiNames)
        expect(text, `${where} ${g}`).not.toContain(g);
    }
  });

  test('신년 web·core 코드에 연도 리터럴 2027이 없다', () => {
    const isTarget = (rel: string) =>
      /new-year/.test(rel) &&
      !/-2027\.constant\.ts$/.test(rel) &&
      !/fortune-new-year(-copy)?\.constant\.ts$/.test(rel);
    const files = listSourcePaths(['.ts', '.tsx']).filter(isTarget);
    expect(files.length).toBeGreaterThan(5);
    const hits = files.filter((rel) =>
      stripComments(fs.readFileSync(path.join(ROOT, rel), 'utf8')).includes(
        '2027'
      )
    );
    expect(hits).toEqual([]);
  });
});

describe('신년운세 숨김 판정', () => {
  test('필수(요약·총운)가 비면 항목이 없고 목록 키에서 빠진다', () => {
    for (const year of getFortuneNewYearYears()) {
      for (const kind of ['tti', 'starSign'] as const) {
        const group: Record<string, { summary: string; total: string }> =
          FORTUNE_NEW_YEAR_COPY[year][kind];
        const filled = Object.keys(group).filter(
          (k) => group[k].summary.trim() && group[k].total.trim()
        );
        expect([...getFortuneNewYearKeys(year, kind)].sort()).toEqual(
          filled.sort()
        );
        for (const k of Object.keys(group)) {
          expect(getFortuneNewYearEntry(year, kind, k as never) !== null).toBe(
            filled.includes(k)
          );
        }
      }
    }
  });

  test('선택 항목이 비면 그 절만 빠진다', () => {
    const sections = getFortuneNewYearSections({
      summary: '요약',
      total: '총운',
      money: '재물',
      love: '  ',
      work: '',
    });
    expect(sections.map((s) => s.key)).toEqual(['total', 'money']);
  });

  test('등록되지 않은 연도·미래 연도는 항목이 없다', () => {
    expect(getFortuneNewYearEntry(1999, 'tti', 'goat')).toBeNull();
    expect(getFortuneNewYearEntry(YEAR_B, 'tti', 'goat')).toBeNull();
  });
});

describe('신년운세 경로·날짜·준비 중', () => {
  test('최신 연도는 허브 경로, 다른 연도는 연도 경로', () => {
    expect(getFortuneNewYearPath(FORTUNE_NEW_YEAR_CURRENT_YEAR)).toBe(
      FORTUNE_ROUTES.newYear
    );
    expect(getFortuneNewYearPath(FORTUNE_NEW_YEAR_CURRENT_YEAR - 1)).toBe(
      `${FORTUNE_ROUTES.newYear}/${FORTUNE_NEW_YEAR_CURRENT_YEAR - 1}`
    );
  });

  test('입춘·설날 날짜(2027 설날은 한국 기준 2월 7일), 표 범위 밖이면 null', () => {
    expect(getSeollalDate(2027)).toMatchObject({ month: 2, day: 7 });
    expect(getSolarTermTime(2027, 2)).toMatchObject({ month: 2, day: 4 });
    expect(getFortuneNewYearDates(2027)).toEqual({
      ipchun: '2월 4일',
      seollal: '2월 7일',
    });
    expect(getFortuneNewYearDates(1800)).toEqual({
      ipchun: null,
      seollal: null,
    });
  });

  test('띠별 출생 연도는 1920년부터 기준 연도까지, 같은 띠만', () => {
    const years = getFortuneNewYearBirthYears('goat', 2027);
    expect(years).toContain(1991);
    expect(years).toContain(2027);
    expect(years).not.toContain(2026);
    expect(Math.min(...years)).toBeGreaterThanOrEqual(1920);
    expect(years.every((y) => (y - 2027) % 12 === 0)).toBe(true);
  });

  test('준비 중 플래그: 메뉴·sitemap에 신년 경로가 없고, 꺼지면 있다', async () => {
    const menuHrefs = MENU_LIST.find(
      (g) => g.group === MENU_GROUP_NAME_ENUM.FORTUNE
    )?.items.map((i) => i.href);
    const urls = (await sitemap()).map((e) => e.url);
    const inSitemap = urls.some((u) => u.includes(FORTUNE_ROUTES.newYear));
    const paths = getFortuneNewYearPaths();

    if (FORTUNE_NEW_YEAR_COMING_SOON) {
      expect(menuHrefs).not.toContain(FORTUNE_ROUTES.newYear);
      expect(paths).toEqual([]);
      expect(inSitemap).toBe(false);
    } else {
      expect(menuHrefs).toContain(FORTUNE_ROUTES.newYear);
      expect(inSitemap).toBe(true);
      expect(paths).not.toContain(FORTUNE_ROUTES.newYear);
      expect(paths).not.toContain(
        `${FORTUNE_ROUTES.newYear}/${FORTUNE_NEW_YEAR_CURRENT_YEAR}`
      );
    }
  });

  test('항목 키는 띠 12, 별자리 12를 넘지 않는다', () => {
    for (const year of getFortuneNewYearYears()) {
      expect(getFortuneNewYearKeys(year, 'tti').length).toBeLessThanOrEqual(
        FORTUNE_ZODIAC.length
      );
      expect(
        getFortuneNewYearKeys(year, 'starSign').length
      ).toBeLessThanOrEqual(FORTUNE_STAR_SIGNS.length);
    }
  });
});

describe('연도 올릴 때 점검', () => {
  test('기준 연도(CURRENT_YEAR) 문구가 띠 12개·별자리 12개 모두 채워져 있다', () => {
    // 숫자만 올리고 문구 묶음을 안 넣으면 허브가 비고 sitemap에서 상세가 빠진다
    const year = FORTUNE_NEW_YEAR_CURRENT_YEAR;
    expect(getFortuneNewYearYears()).toContain(year);
    expect(getFortuneNewYearKeys(year, 'tti')).toHaveLength(
      FORTUNE_ZODIAC.length
    );
    expect(getFortuneNewYearKeys(year, 'starSign')).toHaveLength(
      FORTUNE_STAR_SIGNS.length
    );
  });
});
