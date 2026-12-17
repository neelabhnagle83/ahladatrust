import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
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
import { formatInr } from '../data/financePeriods';
import {
  RECEIPT_PEOPLE,
  type FinancialYearReceiptRow,
  type PersonWiseReceiptRow,
  type RoleWiseTotalRow,
} from '../data/receiptsSummary';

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

const ROLE_COLORS: Record<string, string> = {
  'Managing Trustee': '#b23801',
  Founders: '#e5984b',
};

const PERSON_SERIES_PALETTE = [
  '#b23801',
  '#e5984b',
  '#3b332f',
  '#f2c484',
  '#8c7260',
  '#6b1d00',
];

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
 * Tab 1 Chart: Stacked Bar Chart comparing Bank & Cash receipts per person.
 */
export function PersonWiseStackedChart({
  rows,
}: {
  rows: PersonWiseReceiptRow[];
}) {
  const minWidth = Math.max(560, rows.length * 110);

  return (
    <div className="w-full">
      <div className="mb-[0.75rem] flex flex-wrap items-center justify-between gap-[0.75rem]">
        <span className="text-[0.75rem] font-normal text-[#6d6d6d]">
          Amount Received (Rs.) · Stacked Bank and Cash contributions
        </span>
        <BankCashLegend />
      </div>

      <div className="w-full overflow-x-auto">
        <ChartContainer
          config={BANK_CASH_CONFIG}
          style={{ minWidth: `${minWidth}px` }}
          className="h-[310px] sm:h-[330px]"
        >
          <BarChart
            data={rows}
            margin={{ top: 10, right: 16, left: 4, bottom: 16 }}
            barCategoryGap="28%"
          >
            <CartesianGrid
              vertical={false}
              stroke="#efeae4"
              strokeDasharray="3 3"
            />
            <XAxis
              dataKey="name"
              axisLine={{ stroke: '#d8d8d8' }}
              tickLine={false}
              interval={0}
              tickMargin={10}
              tick={{ fill: '#181818', fontSize: 12, fontWeight: 500 }}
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
                      | PersonWiseReceiptRow
                      | undefined;
                    return row ? `${row.name} (${row.role})` : '';
                  }}
                  valueFormatter={(value) =>
                    `₹ ${formatInr(Number(value ?? 0))}`
                  }
                  footerContent={(payload: ChartTooltipPayloadItem[]) => {
                    const row = payload?.[0]?.payload as
                      | PersonWiseReceiptRow
                      | undefined;
                    if (!row) return null;
                    return (
                      <div className="flex items-center justify-between gap-[1rem]">
                        <span className="font-semibold text-[#b23801]">
                          Combined Total
                        </span>
                        <span className="font-bold tabular-nums text-[#b23801]">
                          ₹ {formatInr(row.totalReceived)}
                        </span>
                      </div>
                    );
                  }}
                />
              }
            />
            <Bar
              dataKey="bank"
              stackId="receipts"
              fill="var(--color-bank)"
              radius={[0, 0, 0, 0]}
              maxBarSize={44}
            />
            <Bar
              dataKey="cash"
              stackId="receipts"
              fill="var(--color-cash)"
              radius={[4, 4, 0, 0]}
              maxBarSize={44}
            />
          </BarChart>
        </ChartContainer>
      </div>
    </div>
  );
}

/**
 * Tab 2 Chart: Role-wise Distribution Donut Chart with centered total & legend.
 */
export function RoleWiseDonutChart({
  rows,
  overallTotal,
}: {
  rows: RoleWiseTotalRow[];
  overallTotal: number;
}) {
  const donutConfig: ChartConfig = {
    'Managing Trustee': { label: 'Managing Trustee', color: '#b23801' },
    Founders: { label: 'Founders', color: '#e5984b' },
  };

  return (
    <div className="flex flex-col items-center gap-[0.875rem]">
      <div className="relative h-[240px] w-full max-w-[300px]">
        <ChartContainer config={donutConfig} className="h-full w-full">
          <PieChart>
            <ChartTooltip
              content={
                <ChartTooltipContent
                  hideLabel
                  valueFormatter={(_, ...rest) => String(rest)}
                />
              }
              formatter={(value, name, item) => {
                const payload = item?.payload as RoleWiseTotalRow | undefined;
                const pct = payload?.percentage ?? 0;
                return [
                  `₹ ${formatInr(Number(value ?? 0))} (${pct}%)`,
                  String(name ?? ''),
                ];
              }}
            />
            <Pie
              data={rows}
              dataKey="totalReceived"
              nameKey="role"
              cx="50%"
              cy="50%"
              innerRadius={64}
              outerRadius={96}
              paddingAngle={2}
              stroke="#ffffff"
              strokeWidth={2}
              label={({ percent }) =>
                percent ? `${Math.round(percent * 100)}%` : ''
              }
              labelLine={false}
            >
              {rows.map((entry) => (
                <Cell
                  key={entry.role}
                  fill={ROLE_COLORS[entry.role] ?? '#b23801'}
                />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>

        {/* Overall total centered inside donut */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[0.75rem] font-medium text-[#6d6d6d]">Total</span>
          <span className="text-[0.875rem] font-bold tabular-nums text-[#181818]">
            ₹ {formatInr(overallTotal)}
          </span>
        </div>
      </div>

      {/* Role Legend with Amounts */}
      <div className="flex w-full flex-col gap-[0.5rem] border-t border-[#f0ece8] pt-[0.75rem]">
        {rows.map((row) => (
          <div
            key={row.role}
            className="flex items-center justify-between gap-[0.75rem] text-[0.875rem]"
          >
            <span className="inline-flex items-center gap-[0.5rem] font-medium text-[#181818]">
              <span
                className="inline-block size-[10px] shrink-0 rounded-[2px]"
                style={{
                  backgroundColor: ROLE_COLORS[row.role] ?? '#b23801',
                }}
                aria-hidden="true"
              />
              {row.role} ({row.percentage}%)
            </span>
            <span className="font-semibold tabular-nums text-[#181818]">
              ₹ {formatInr(row.totalReceived)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Tab 3 Chart: Financial Year-wise Stacked Bar Chart (Bank + Cash).
 */
export function FyWiseStackedChart({
  rows,
}: {
  rows: FinancialYearReceiptRow[];
}) {
  return (
    <div className="w-full">
      <div className="mb-[0.75rem] flex flex-wrap items-center justify-between gap-[0.75rem]">
        <span className="text-[0.75rem] font-normal text-[#6d6d6d]">
          Amount Received (Rs.) · Stacked Bank and Cash by Financial Year
        </span>
        <BankCashLegend />
      </div>

      <div className="w-full overflow-x-auto">
        <ChartContainer
          config={BANK_CASH_CONFIG}
          className="h-[300px] min-w-[480px] sm:h-[320px]"
        >
          <BarChart
            data={rows}
            margin={{ top: 10, right: 16, left: 4, bottom: 4 }}
            barCategoryGap="32%"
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
              tick={{ fill: '#181818', fontSize: 12, fontWeight: 500 }}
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
                      | FinancialYearReceiptRow
                      | undefined;
                    return row ? `FY ${row.financialYear}` : '';
                  }}
                  valueFormatter={(value) =>
                    `₹ ${formatInr(Number(value ?? 0))}`
                  }
                  footerContent={(payload: ChartTooltipPayloadItem[]) => {
                    const row = payload?.[0]?.payload as
                      | FinancialYearReceiptRow
                      | undefined;
                    if (!row) return null;
                    return (
                      <div className="flex items-center justify-between gap-[1rem]">
                        <span className="font-semibold text-[#b23801]">
                          Combined Total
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
              stackId="fy"
              fill="var(--color-bank)"
              radius={[0, 0, 0, 0]}
              maxBarSize={48}
            />
            <Bar
              dataKey="cash"
              stackId="fy"
              fill="var(--color-cash)"
              radius={[4, 4, 0, 0]}
              maxBarSize={48}
            />
          </BarChart>
        </ChartContainer>
      </div>
    </div>
  );
}

/**
 * Tab 4 Chart: Grouped Bar Chart comparing each person's receipts across financial years.
 */
export function PersonWiseFyGroupedChart({
  data,
}: {
  data: Record<string, string | number>[];
}) {
  const config: ChartConfig = {};
  RECEIPT_PEOPLE.forEach((person, idx) => {
    config[person.name] = {
      label: person.name,
      color: PERSON_SERIES_PALETTE[idx % PERSON_SERIES_PALETTE.length],
    };
  });

  return (
    <div className="w-full">
      <div className="mb-[0.875rem] flex flex-wrap items-center justify-between gap-[0.75rem]">
        <span className="text-[0.75rem] font-normal text-[#6d6d6d]">
          Amount Received (Rs.) · Person-wise comparison across Financial Years
        </span>
        <div className="flex flex-wrap items-center gap-x-[1rem] gap-y-[0.5rem]">
          {RECEIPT_PEOPLE.map((person, idx) => (
            <span
              key={person.id}
              className="inline-flex items-center gap-[0.375rem] text-[0.75rem] font-medium text-[#181818]"
            >
              <span
                className="inline-block size-[10px] shrink-0 rounded-[2px]"
                style={{
                  backgroundColor:
                    PERSON_SERIES_PALETTE[idx % PERSON_SERIES_PALETTE.length],
                }}
                aria-hidden="true"
              />
              {person.name}
            </span>
          ))}
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <ChartContainer
          config={config}
          className="h-[320px] min-w-[680px] sm:h-[340px]"
        >
          <BarChart
            data={data}
            margin={{ top: 10, right: 16, left: 4, bottom: 4 }}
            barGap={4}
            barCategoryGap="18%"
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
              tick={{ fill: '#181818', fontSize: 12, fontWeight: 500 }}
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
                  labelFormatter={(label) => `FY ${String(label ?? '')}`}
                  valueFormatter={(value) =>
                    `₹ ${formatInr(Number(value ?? 0))}`
                  }
                />
              }
            />
            {RECEIPT_PEOPLE.map((person, idx) => (
              <Bar
                key={person.id}
                dataKey={person.name}
                fill={PERSON_SERIES_PALETTE[idx % PERSON_SERIES_PALETTE.length]}
                radius={[3, 3, 0, 0]}
                maxBarSize={20}
              />
            ))}
          </BarChart>
        </ChartContainer>
      </div>
    </div>
  );
}
