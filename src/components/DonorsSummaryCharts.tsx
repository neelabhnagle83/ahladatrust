import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
  type ChartTooltipPayloadItem,
} from './ui/chart';
import type {
  ChronologicalMonthRow,
  PurposeWiseSummaryRow,
  TopDonorRow,
  YearWiseSummaryRow,
} from '../data/donorsSummary';
import { formatInr } from '../data/financePeriods';

const BANK_CASH_CONFIG = {
  bank: {
    label: 'Bank',
    color: '#b23801',
  },
  cash: {
    label: 'Cash',
    color: '#e5984b',
  },
} satisfies ChartConfig;

const PURPOSE_CHART_CONFIG = {
  allYears: {
    label: 'Total Donations',
    color: '#b23801',
  },
} satisfies ChartConfig;

const TOP_DONOR_CHART_CONFIG = {
  total: {
    label: 'Total Donations',
    color: '#b23801',
  },
} satisfies ChartConfig;

function formatCompactInr(val: number): string {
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

function BankCashLegend() {
  return (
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
  );
}

/**
 * Tab 1 Chart: Donations by Financial Year (Grouped Bank vs Cash).
 */
export function YearWiseGroupedChart({
  rows,
}: {
  rows: YearWiseSummaryRow[];
}) {
  return (
    <div className="w-full">
      <div className="mb-[0.75rem] flex flex-wrap items-center justify-between gap-[0.75rem]">
        <span className="text-[0.75rem] font-normal text-[#6d6d6d]">
          Donation Amount (Rs.) by Financial Year
        </span>
        <BankCashLegend />
      </div>

      <div className="w-full overflow-x-auto">
        <ChartContainer
          config={BANK_CASH_CONFIG}
          className="h-[300px] min-w-[520px] sm:h-[320px]"
        >
          <BarChart
            data={rows}
            margin={{ top: 10, right: 16, left: 4, bottom: 4 }}
            barGap={8}
            barCategoryGap="26%"
          >
            <CartesianGrid
              vertical={false}
              stroke="#efeae4"
              strokeDasharray="3 3"
            />
            <XAxis
              dataKey="financialYear"
              axisLine={{ stroke: '#d8d8d8' }}
              tickLine={false}
              tickMargin={10}
              tick={{ fill: '#5b5b5b', fontSize: 12, fontWeight: 500 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={56}
              tickFormatter={formatCompactInr}
              tick={{ fill: '#6d6d6d', fontSize: 12 }}
            />
            <ChartTooltip
              cursor={{ fill: '#fff9f2' }}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload: ChartTooltipPayloadItem[]) => {
                    const row = payload?.[0]?.payload as
                      | YearWiseSummaryRow
                      | undefined;
                    return row ? `FY ${row.financialYear}` : '';
                  }}
                  valueFormatter={(value) =>
                    `₹ ${formatInr(Number(value ?? 0))}`
                  }
                  footerContent={(payload: ChartTooltipPayloadItem[]) => {
                    const row = payload?.[0]?.payload as
                      | YearWiseSummaryRow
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
              maxBarSize={36}
            />
            <Bar
              dataKey="cash"
              fill="var(--color-cash)"
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
            />
          </BarChart>
        </ChartContainer>
      </div>
    </div>
  );
}

/**
 * Tab 2 Chart: Horizontal Bar Chart of Donations by Purpose (sorted highest to lowest).
 */
export function PurposeHorizontalChart({
  rows,
}: {
  rows: PurposeWiseSummaryRow[];
}) {
  const chartHeight = Math.max(360, rows.length * 36);

  return (
    <div className="w-full">
      <div className="mb-[0.75rem] flex flex-wrap items-center justify-between gap-[0.75rem]">
        <span className="text-[0.75rem] font-normal text-[#6d6d6d]">
          Total Donation Amount (Rs.) across all years · Highest to lowest
        </span>
      </div>

      <div className="w-full overflow-x-auto">
        <ChartContainer
          config={PURPOSE_CHART_CONFIG}
          style={{ height: `${chartHeight}px` }}
          className="min-w-[620px]"
        >
          <BarChart
            data={rows}
            layout="vertical"
            margin={{ top: 6, right: 28, left: 8, bottom: 6 }}
            barCategoryGap="24%"
          >
            <CartesianGrid
              horizontal={false}
              stroke="#efeae4"
              strokeDasharray="3 3"
            />
            <XAxis
              type="number"
              axisLine={{ stroke: '#d8d8d8' }}
              tickLine={false}
              tickFormatter={formatCompactInr}
              tick={{ fill: '#6d6d6d', fontSize: 12 }}
            />
            <YAxis
              type="category"
              dataKey="purpose"
              axisLine={false}
              tickLine={false}
              width={210}
              tick={{ fill: '#181818', fontSize: 12, fontWeight: 500 }}
            />
            <ChartTooltip
              cursor={{ fill: '#fff9f2' }}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload: ChartTooltipPayloadItem[]) => {
                    const row = payload?.[0]?.payload as
                      | PurposeWiseSummaryRow
                      | undefined;
                    return row?.purpose ?? '';
                  }}
                  valueFormatter={(value) =>
                    `₹ ${formatInr(Number(value ?? 0))}`
                  }
                  footerContent={(payload: ChartTooltipPayloadItem[]) => {
                    const row = payload?.[0]?.payload as
                      | PurposeWiseSummaryRow
                      | undefined;
                    if (!row) return null;
                    return (
                      <div className="flex items-center justify-between gap-[1rem]">
                        <span className="text-[#6d6d6d]">Contributions</span>
                        <span className="font-semibold tabular-nums text-[#181818]">
                          {row.count}
                        </span>
                      </div>
                    );
                  }}
                />
              }
            />
            <Bar
              dataKey="allYears"
              fill="var(--color-allYears)"
              radius={[0, 4, 4, 0]}
              barSize={20}
            />
          </BarChart>
        </ChartContainer>
      </div>
    </div>
  );
}

/**
 * Tab 3 Chart: Chronological Month-wise Donations grouped bar chart (horizontally scrollable for many months).
 */
export function MonthWiseGroupedChart({
  rows,
}: {
  rows: ChronologicalMonthRow[];
}) {
  const minChartWidth = Math.max(660, rows.length * 48);

  return (
    <div className="w-full">
      <div className="mb-[0.75rem] flex flex-wrap items-center justify-between gap-[0.75rem]">
        <span className="text-[0.75rem] font-normal text-[#6d6d6d]">
          Chronological Month-wise Donations (Rs.) · Scroll horizontally for full timeline
        </span>
        <BankCashLegend />
      </div>

      <div className="w-full overflow-x-auto pb-[0.25rem]">
        <ChartContainer
          config={BANK_CASH_CONFIG}
          style={{ minWidth: `${minChartWidth}px` }}
          className="h-[310px] sm:h-[330px]"
        >
          <BarChart
            data={rows}
            margin={{ top: 10, right: 14, left: 4, bottom: 8 }}
            barGap={4}
            barCategoryGap="22%"
          >
            <CartesianGrid
              vertical={false}
              stroke="#efeae4"
              strokeDasharray="3 3"
            />
            <XAxis
              dataKey="shortAxisLabel"
              axisLine={{ stroke: '#d8d8d8' }}
              tickLine={false}
              interval={0}
              tickMargin={10}
              tick={{ fill: '#5b5b5b', fontSize: 12, fontWeight: 500 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={56}
              tickFormatter={formatCompactInr}
              tick={{ fill: '#6d6d6d', fontSize: 12 }}
            />
            <ChartTooltip
              cursor={{ fill: '#fff9f2' }}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload: ChartTooltipPayloadItem[]) => {
                    const row = payload?.[0]?.payload as
                      | ChronologicalMonthRow
                      | undefined;
                    return row?.monthLabel ?? '';
                  }}
                  valueFormatter={(value) =>
                    `₹ ${formatInr(Number(value ?? 0))}`
                  }
                  footerContent={(payload: ChartTooltipPayloadItem[]) => {
                    const row = payload?.[0]?.payload as
                      | ChronologicalMonthRow
                      | undefined;
                    if (!row) return null;
                    return (
                      <div className="flex flex-col gap-[3px]">
                        <div className="flex items-center justify-between gap-[1rem]">
                          <span className="font-semibold text-[#b23801]">
                            Total
                          </span>
                          <span className="font-bold tabular-nums text-[#b23801]">
                            ₹ {formatInr(row.total)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-[1rem]">
                          <span className="text-[#6d6d6d]">Contributions</span>
                          <span className="font-medium tabular-nums text-[#181818]">
                            {row.count}
                          </span>
                        </div>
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
              maxBarSize={22}
            />
            <Bar
              dataKey="cash"
              fill="var(--color-cash)"
              radius={[4, 4, 0, 0]}
              maxBarSize={22}
            />
          </BarChart>
        </ChartContainer>
      </div>
    </div>
  );
}

/**
 * Tab 4 Chart: Top 15 Donors – All Years horizontal bar chart with value labels.
 */
export function Top15DonorsChart({ rows }: { rows: TopDonorRow[] }) {
  const chartHeight = Math.max(480, rows.length * 36);

  return (
    <div className="w-full">
      <div className="mb-[0.75rem] flex flex-wrap items-center justify-between gap-[0.75rem]">
        <span className="text-[0.75rem] font-normal text-[#6d6d6d]">
          Total Donation Amount (Rs.) across all years · Ranked highest to lowest
        </span>
      </div>

      <div className="w-full overflow-x-auto">
        <ChartContainer
          config={TOP_DONOR_CHART_CONFIG}
          style={{ height: `${chartHeight}px` }}
          className="min-w-[680px]"
        >
          <BarChart
            data={rows}
            layout="vertical"
            margin={{ top: 6, right: 95, left: 8, bottom: 6 }}
            barCategoryGap="22%"
          >
            <CartesianGrid
              horizontal={false}
              stroke="#efeae4"
              strokeDasharray="3 3"
            />
            <XAxis
              type="number"
              axisLine={{ stroke: '#d8d8d8' }}
              tickLine={false}
              tickFormatter={formatCompactInr}
              tick={{ fill: '#6d6d6d', fontSize: 12 }}
            />
            <YAxis
              type="category"
              dataKey="donor"
              axisLine={false}
              tickLine={false}
              width={220}
              tick={{ fill: '#181818', fontSize: 12, fontWeight: 500 }}
            />
            <ChartTooltip
              cursor={{ fill: '#fff9f2' }}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload: ChartTooltipPayloadItem[]) => {
                    const row = payload?.[0]?.payload as
                      | TopDonorRow
                      | undefined;
                    return row ? `#${row.rank} ${row.donor}` : '';
                  }}
                  valueFormatter={(value) =>
                    `₹ ${formatInr(Number(value ?? 0))}`
                  }
                  footerContent={(payload: ChartTooltipPayloadItem[]) => {
                    const row = payload?.[0]?.payload as
                      | TopDonorRow
                      | undefined;
                    if (!row) return null;
                    return (
                      <div className="flex flex-col gap-[3px]">
                        <div className="flex items-center justify-between gap-[1rem]">
                          <span className="text-[#6d6d6d]">Bank</span>
                          <span className="font-medium tabular-nums text-[#181818]">
                            ₹ {formatInr(row.bank)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-[1rem]">
                          <span className="text-[#6d6d6d]">Cash</span>
                          <span className="font-medium tabular-nums text-[#181818]">
                            ₹ {formatInr(row.cash)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-[1rem]">
                          <span className="text-[#6d6d6d]">Contributions</span>
                          <span className="font-semibold tabular-nums text-[#181818]">
                            {row.count}
                          </span>
                        </div>
                      </div>
                    );
                  }}
                />
              }
            />
            <Bar
              dataKey="total"
              fill="var(--color-total)"
              radius={[0, 4, 4, 0]}
              barSize={20}
            >
              <LabelList
                dataKey="total"
                position="right"
                formatter={(val: unknown) => `₹ ${formatInr(Number(val ?? 0))}`}
                style={{
                  fill: '#181818',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </div>
    </div>
  );
}
