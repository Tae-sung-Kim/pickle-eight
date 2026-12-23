import { FORTUNE_ZODIAC } from '@pickle-eight/core/fortune/constants/fortune-zodiac.constant';
import type { JSX } from 'react';
import { SAMJAE_PHASE_NAMES } from '@/features/fortune/constants/fortune-samjae.constant';
import { SAMJAE_VIEW } from '@/features/fortune/constants/fortune-samjae-view.constant';
import { buildSamjaeTableRows } from '@/features/fortune/utils/fortune-samjae.util';

const CELL_CLASS = 'px-2 py-2 sm:px-4';

/**
 * 12띠 삼재 표. 서버 컴포넌트.
 * 선택 행 강조와 "내 띠" 글자는 root가 감싼 요소의 data-tti 속성과 CSS로 켠다(data-row, data-mine).
 */
export function FortuneSamjaeTableComponent({
  baseYear,
}: Readonly<{ baseYear: number }>): JSX.Element {
  const rows = buildSamjaeTableRows(baseYear);
  const names = Object.fromEntries(FORTUNE_ZODIAC.map((z) => [z.key, z.name]));

  return (
    <section className="space-y-3">
      <h2 className="text-xl leading-snug font-semibold text-foreground">
        {SAMJAE_VIEW.table.title}
      </h2>
      <table className="w-full rounded-panel border border-border text-left text-sm leading-relaxed md:text-base">
        <caption className="sr-only">
          {SAMJAE_VIEW.table.caption(baseYear)}
        </caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className={CELL_CLASS}>
              {SAMJAE_VIEW.table.zodiac}
            </th>
            {rows[0].years.map(({ year }) => (
              <th
                key={year}
                scope="col"
                className={`${CELL_CLASS} font-mono font-medium`}
              >
                {year}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.key}
              data-row={row.key}
              className="border-t border-border"
            >
              <th scope="row" className={`${CELL_CLASS} font-medium`}>
                {names[row.key]}
                <span data-mine className="ml-1 hidden text-xs font-semibold">
                  {SAMJAE_VIEW.table.mine}
                </span>
                <span className="block text-xs font-normal text-muted-foreground">
                  {SAMJAE_VIEW.table.cycle(row.cycle.deul, row.cycle.nal)}
                </span>
              </th>
              {row.years.map(({ year, phase }) => (
                <td
                  key={year}
                  className={`${CELL_CLASS} ${phase ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}
                >
                  {phase ? SAMJAE_PHASE_NAMES[phase] : SAMJAE_VIEW.table.none}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
