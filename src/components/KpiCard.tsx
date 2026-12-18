import { ArrowDown, ArrowUp, type LucideIcon } from 'lucide-react';

export interface KpiCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  trend?: {
    percent: number;
    label: string;
    tone?: 'positive' | 'negative';
  };
  subtext?: string;
  compactValue?: boolean;
}

/**
 * Shared KPI summary card: label left, soft-cream/brand icon badge top-right,
 * bold tabular figure and optional trend/subtext aligned cleanly below.
 */
export function KpiCard({
  label,
  value,
  icon: Icon,
  trend,
  subtext,
  compactValue = false,
}: KpiCardProps) {
  const isNegativeTrend =
    trend?.tone === 'negative' ||
    (trend?.tone === undefined && (trend?.percent ?? 0) < 0);
  const isDownArrow = (trend?.percent ?? 0) < 0;
  const percentText = isDownArrow
    ? `${trend?.percent}%`
    : `+${trend?.percent}%`;

  return (
    <div className="flex h-full flex-col gap-[0.625rem] rounded-[8px] border border-[#e8e8e8] bg-white p-[0.75rem]">
      {/* Top Row: Label (left) + Brand Icon Badge (right) */}
      <div className="flex items-start justify-between gap-[0.5rem]">
        <span className="pt-[2px] text-[0.75rem] font-medium leading-[1rem] text-[#5b5b5b]">
          {label}
        </span>
        <div className="flex size-[32px] shrink-0 items-center justify-center rounded-[8px] bg-[#fff4ea] text-[#b23801]">
          <Icon className="size-[16px]" aria-hidden="true" />
        </div>
      </div>

      {/* Bottom Stack: Primary Value + Optional Trend / Subtext */}
      <div className="flex flex-col gap-[0.375rem]">
        <span
          className={`font-bold tabular-nums text-[#181818] ${
            compactValue
              ? 'text-[1.125rem] leading-[1.375rem] xl:text-[1.25rem] xl:leading-[1.5rem]'
              : 'text-[1.25rem] leading-[1.625rem] xl:text-[1.375rem] xl:leading-[1.75rem]'
          }`}
        >
          {value}
        </span>

        {trend ? (
          <div className="flex items-center gap-[0.25rem] text-[0.75rem] leading-[1rem]">
            <span
              className={`inline-flex items-center gap-[2px] font-semibold tabular-nums ${
                isNegativeTrend ? 'text-[#d00416]' : 'text-[#117348]'
              }`}
            >
              {isDownArrow ? (
                <ArrowDown className="size-[12px]" aria-hidden="true" />
              ) : (
                <ArrowUp className="size-[12px]" aria-hidden="true" />
              )}
              {percentText}
            </span>
            <span className="text-[#6d6d6d]">{trend.label}</span>
          </div>
        ) : subtext ? (
          <span className="text-[0.75rem] font-normal leading-[1rem] text-[#6d6d6d]">
            {subtext}
          </span>
        ) : null}
      </div>
    </div>
  );
}
