import { DATE_TOOLS_DATE } from '@/features/date-tools/constants/date-tools-copy.constant';
import { DateToolsDateDiffComponent } from './diff.component';
import { DateToolsDateShiftComponent } from './shift.component';

const V = DATE_TOOLS_DATE.view;

const H2_CLASS =
  'mb-4 text-xl leading-tight font-semibold break-keep text-foreground sm:text-2xl';

/** 날짜 차이 / N일 후·전 두 절. 서버 컴포넌트(입력·결과는 자식 client) */
export function DateToolsDateComponent() {
  return (
    <div className="mx-auto w-full max-w-md space-y-10">
      <section>
        <h2 className={H2_CLASS}>{V.diffHeading}</h2>
        <DateToolsDateDiffComponent />
      </section>
      <section>
        <h2 className={H2_CLASS}>{V.shiftHeading}</h2>
        <DateToolsDateShiftComponent />
      </section>
    </div>
  );
}
