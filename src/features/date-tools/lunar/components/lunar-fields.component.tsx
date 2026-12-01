import { useId } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DATE_TOOLS_LUNAR } from '@/features/date-tools/constants/date-tools-copy.constant';
import type { LunarFormInputType } from '@/features/date-tools/lunar/hooks/use-lunar-form.hook';

type DateToolsLunarFieldsPropsType = Readonly<{
  input: LunarFormInputType;
  onChange: (patch: Partial<LunarFormInputType>) => void;
}>;

const V = DATE_TOOLS_LUNAR.view;

const digits = (value: string, max: number): string =>
  value.replace(/\D/g, '').slice(0, max);

export function DateToolsLunarFieldsComponent({
  input,
  onChange,
}: DateToolsLunarFieldsPropsType) {
  const id = useId();
  const fields = [
    { key: 'year', label: V.yearLabel, max: 4, value: input.year },
    { key: 'month', label: V.monthLabel, max: 2, value: input.month },
    { key: 'day', label: V.dayLabel, max: 2, value: input.day },
  ] as const;

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{V.lunarLegend}</legend>
      <div className="grid grid-cols-[2fr_1fr_1fr] gap-2">
        {fields.map((field) => (
          <div key={field.key} className="space-y-1">
            <Label htmlFor={`${id}-${field.key}`} className="text-xs">
              {field.label}
            </Label>
            <Input
              id={`${id}-${field.key}`}
              inputMode="numeric"
              value={field.value}
              onChange={(e) =>
                onChange({ [field.key]: digits(e.target.value, field.max) })
              }
              className="h-11"
            />
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <input
          id={`${id}-leap`}
          type="checkbox"
          checked={input.isLeapMonth}
          onChange={(e) => onChange({ isLeapMonth: e.target.checked })}
          className="size-5 accent-primary"
        />
        <Label htmlFor={`${id}-leap`}>{V.leapLabel}</Label>
      </div>
    </fieldset>
  );
}
