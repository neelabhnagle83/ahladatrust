import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
  type ChartTooltipPayloadItem,
} from './ui/chart';
import type { MonthlyDonationPoint } from '../data/donationsByFinancialYear';
import { formatInr } from '../data/financePeriods';

interface MonthlyDonationsChartProps {
  points: MonthlyDonationPoint[];
}

const CHART_CONFIG = {
  bank: {
    label: 'Bank',
    color: '#b23801',
  },
  cash: {
    label: 'Cash',
    color: '#e5984b',
  },
} satisfies ChartConfig;

function formatAxisTick(val: number): string {
  if (val === 0) return '₹0';
  if (val >= 100000) {
    const lakhs = val / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)}L`;
  }
  if (val >= 1000) {
    const thousands = val / 1000;
    return `₹${Number.isInteger(thousands) ? thousands : thousands.toFixed(0)}K`;
  }
  return `₹${val}`;
}

/**
 * Grouped bar chart built on shadcn ChartContainer + Recharts,
 * displaying Bank vs Cash donations across April to March.
 */
export function MonthlyDonationsChart({ points }: MonthlyDonationsChartProps) {
  return (
    <div className="w-full">
      {/* Header strip: Y-axis unit note & Legend */}
      <div className="mb-[0.75rem] flex flex-wrap items-center justify-between gap-[0.75rem]">
        <span className="text-[0.75rem] font-normal text-[#6d6d6d]">
          Donation amount (Rs.) · April to March
        </span>
        <div className="flex items-center gap-[1.125rem]">
          <span className="inline-flex items-center gap-[0.375rem] text-[0.75rem] font-medium text-[#181818]">
            <span
              className="inline-block size-[10px] rounded-[2px] bg-[#b23801]"
              aria-hidden="true"
            />
            Bank
          </span>
          <span className="inline-flex items-center gap-[0.375rem] text-[0.75rem] font-medium text-[#181818]">
            <span
              className="inline-block size-[10px] rounded-[2px] bg-[#e5984b]"
              aria-hidden="true"
            />
            Cash
          </span>
        </div>
      </div>

      {/* Responsive shadcn/Recharts BarChart */}
      <div className="w-full overflow-x-auto">
        <ChartContainer
          config={CHART_CONFIG}
          className="h-[320px] min-w-[640px] sm:h-[340px]"
        >
          <BarChart
            data={points}
            margin={{ top: 10, right: 12, left: 4, bottom: 4 }}
            barGap={5}
            barCategoryGap="22%"
          >
            <CartesianGrid
              vertical={false}
              stroke="#efeae4"
              strokeDasharray="3 3"
            />
            <XAxis
              dataKey="month"
              axisLine={{ stroke: '#d8d8d8' }}
              tickLine={false}
              tickMargin={10}
              tick={{ fill: '#5b5b5b', fontSize: 12, fontWeight: 500 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={54}
              tickFormatter={formatAxisTick}
              tick={{ fill: '#6d6d6d', fontSize: 12 }}
            />
            <ChartTooltip
              cursor={{ fill: '#fff9f2' }}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload: ChartTooltipPayloadItem[]) => {
                    const row = payload?.[0]?.payload as
                      | MonthlyDonationPoint
                      | undefined;
                    return row?.tooltipLabel ?? '';
                  }}
                  valueFormatter={(value) =>
                    `₹ ${formatInr(Number(value ?? 0))}`
                  }
                  footerContent={(payload: ChartTooltipPayloadItem[]) => {
                    const row = payload?.[0]?.payload as
                      | MonthlyDonationPoint
                      | undefined;
                    if (!row) return null;
                    return (
                      <div className="flex items-center justify-between gap-[1rem]">
                        <span className="font-semibold text-[#b23801]">
                          Total
                        </span>
                        <span className="font-bold tabular-nums text-[#b23801]">
                          ₹ {formatInr(row.total)}
                        </span>
                      </div>
                    );
                  }}
                />
              }
            />
            <Bar
              dataKey="bank"
              fill="var(--color-bank)"
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
            />
            <Bar
              dataKey="cash"
              fill="var(--color-cash)"
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
            />
          </BarChart>
        </ChartContainer>
      </div>
    </div>
  );
}
