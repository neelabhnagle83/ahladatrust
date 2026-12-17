import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  Calendar,
  CalendarPlus,
  Coins,
  FilePlus2,
  Landmark,
  Users,
  Wallet,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
  type ChartTooltipPayloadItem,
} from '../components/ui/chart';
import {
  getDashboardMonthlyDonations,
  getDashboardOverviewData,
  type DashboardMonthlyPoint,
  type SixMonthPeriodId,
} from '../data/dashboardSummary';
import { formatInr, type SidebarSectionId } from '../data/financePeriods';

interface DashboardPageProps {
  onNavigate?: (section: SidebarSectionId) => void;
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

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function formatAxisInr(val: number): string {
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

function formatAmountWithDecimals(amount: number): string {
  return `${formatInr(amount)}.00`;
}

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  // Default to current FY's relevant 6-month window (Jul–Dec 2026)
  const [sixMonthPeriod, setSixMonthPeriod] =
    useState<SixMonthPeriodId>('jul-dec');

  const overview = useMemo(() => getDashboardOverviewData(), []);
  const monthlyPoints = useMemo(
    () => getDashboardMonthlyDonations(sixMonthPeriod),
    [sixMonthPeriod]
  );

  const navigateTo = (section: SidebarSectionId) => {
    if (onNavigate) {
      onNavigate(section);
    }
  };

  return (
    <div className="flex w-full flex-col gap-[1rem]">
      {/* 1. Dashboard Header */}
      <div className="flex flex-wrap items-center justify-between gap-[0.75rem]">
        <div className="flex flex-col gap-[2px]">
          <h1 className="font-heading-display text-[1.375rem] font-bold leading-[1.75rem] tracking-[-0.015em] text-[#181818] sm:text-[1.5rem] sm:leading-[1.875rem]">
            Good afternoon, Admin 👋
          </h1>
          <p className="text-[0.875rem] font-normal leading-[1.25rem] text-[#6d6d6d]">
            Here&apos;s a quick overview of Aapanna Hastham Foundation.
          </p>
        </div>

        <span className="text-[0.875rem] font-medium leading-[1.25rem] text-[#5b5b5b]">
          Thu, 17 Dec 2026
        </span>
      </div>

      {/* 2. Five Compact KPI Cards */}
      <div className="grid grid-cols-1 gap-[0.75rem] sm:grid-cols-2 lg:grid-cols-5">
        {/* Card 1: Total Donations */}
        <div className="flex h-full items-start gap-[1rem] rounded-[8px] border border-[#e8e8e8] bg-white px-[0.75rem] py-[0.625rem]">
          <div className="flex h-[44px] shrink-0 items-center">
            <Users className="size-[20px] text-[#b23801]" aria-hidden="true" />
          </div>
          <div className="flex min-w-0 flex-col gap-[0.5rem]">
            <span className="text-[0.75rem] font-medium leading-[0.875rem] text-[#5b5b5b]">
              Total Donations
            </span>
            <span className="text-[1.125rem] font-bold leading-[1.375rem] tabular-nums text-[#181818] xl:text-[1.25rem]">
              ₹ {formatInr(overview.totalDonations)}
            </span>
            <div className="flex items-center gap-[0.25rem] text-[0.75rem] leading-[0.875rem]">
              <span className="inline-flex items-center gap-[2px] font-semibold tabular-nums text-[#117348]">
                <ArrowUp className="size-[12px]" aria-hidden="true" />+
                {overview.donationsChangePercent}%
              </span>
              <span className="text-[#6d6d6d]">vs last FY</span>
            </div>
          </div>
        </div>

        {/* Card 2: Total Expenses */}
        <div className="flex h-full items-start gap-[1rem] rounded-[8px] border border-[#e8e8e8] bg-white px-[0.75rem] py-[0.625rem]">
          <div className="flex h-[44px] shrink-0 items-center">
            <Coins className="size-[20px] text-[#b23801]" aria-hidden="true" />
          </div>
          <div className="flex min-w-0 flex-col gap-[0.5rem]">
            <span className="text-[0.75rem] font-medium leading-[0.875rem] text-[#5b5b5b]">
              Total Expenses
            </span>
            <span className="text-[1.125rem] font-bold leading-[1.375rem] tabular-nums text-[#181818] xl:text-[1.25rem]">
              ₹ {formatInr(overview.totalExpenses)}
            </span>
            <div className="flex items-center gap-[0.25rem] text-[0.75rem] leading-[0.875rem]">
              <span className="inline-flex items-center gap-[2px] font-semibold tabular-nums text-[#d00416]">
                <ArrowUp className="size-[12px]" aria-hidden="true" />+
                {overview.expensesChangePercent}%
              </span>
              <span className="text-[#6d6d6d]">vs last FY</span>
            </div>
          </div>
        </div>

        {/* Card 3: Bank Balance */}
        <div className="flex h-full items-start gap-[1rem] rounded-[8px] border border-[#e8e8e8] bg-white px-[0.75rem] py-[0.625rem]">
          <div className="flex h-[44px] shrink-0 items-center">
            <Landmark
              className="size-[20px] text-[#b23801]"
              aria-hidden="true"
            />
          </div>
          <div className="flex min-w-0 flex-col gap-[0.5rem]">
            <span className="text-[0.75rem] font-medium leading-[0.875rem] text-[#5b5b5b]">
              Bank Balance
            </span>
            <span className="text-[1.125rem] font-bold leading-[1.375rem] tabular-nums text-[#181818] xl:text-[1.25rem]">
              ₹ {formatInr(overview.bankBalance)}
            </span>
          </div>
        </div>

        {/* Card 4: Cash Balance */}
        <div className="flex h-full items-start gap-[1rem] rounded-[8px] border border-[#e8e8e8] bg-white px-[0.75rem] py-[0.625rem]">
          <div className="flex h-[44px] shrink-0 items-center">
            <Wallet className="size-[20px] text-[#b23801]" aria-hidden="true" />
          </div>
          <div className="flex min-w-0 flex-col gap-[0.5rem]">
            <span className="text-[0.75rem] font-medium leading-[0.875rem] text-[#5b5b5b]">
              Cash Balance
            </span>
            <span className="text-[1.125rem] font-bold leading-[1.375rem] tabular-nums text-[#181818] xl:text-[1.25rem]">
              ₹ {formatInr(overview.cashBalance)}
            </span>
          </div>
        </div>

        {/* Card 5: Total Events */}
        <div className="flex h-full items-start gap-[1rem] rounded-[8px] border border-[#e8e8e8] bg-white px-[0.75rem] py-[0.625rem]">
          <div className="flex h-[44px] shrink-0 items-center">
            <Calendar
              className="size-[20px] text-[#b23801]"
              aria-hidden="true"
            />
          </div>
          <div className="flex min-w-0 flex-col gap-[0.5rem]">
            <span className="text-[0.75rem] font-medium leading-[0.875rem] text-[#5b5b5b]">
              Total Events
            </span>
            <span className="text-[1.125rem] font-bold leading-[1.375rem] tabular-nums text-[#181818] xl:text-[1.25rem]">
              {overview.totalEvents}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Main Content — Two Columns */}
      <div className="grid grid-cols-1 items-stretch gap-[0.875rem] xl:grid-cols-12">
        {/* Left Column: Donation Received by Month */}
        <section className="flex flex-col justify-between rounded-[8px] border border-[#e8e8e8] bg-white p-[0.75rem] xl:col-span-7">
          <div className="mb-[1rem] flex flex-wrap items-start justify-between gap-[0.625rem]">
            <div className="flex flex-col gap-[0.375rem]">
              <h2 className="font-heading-display text-[1rem] font-semibold leading-[1.375rem] tracking-[-0.01em] text-[#181818]">
                Donation Received by Month
              </h2>
              <div className="flex items-center gap-[0.875rem]">
                <span className="inline-flex items-center gap-[0.375rem] text-[0.75rem] font-medium text-[#5b5b5b]">
                  <span
                    className="inline-block size-[10px] rounded-[2px] bg-[#b23801]"
                    aria-hidden="true"
                  />
                  Bank
                </span>
                <span className="inline-flex items-center gap-[0.375rem] text-[0.75rem] font-medium text-[#5b5b5b]">
                  <span
                    className="inline-block size-[10px] rounded-[2px] bg-[#e5984b]"
                    aria-hidden="true"
                  />
                  Cash
                </span>
              </div>
            </div>

            <div
              role="group"
              aria-label="Six-month period toggle"
              className="inline-flex items-center rounded-[8px] border border-[#e8e8e8] bg-white p-[3px]"
            >
              <button
                type="button"
                onClick={() => setSixMonthPeriod('jan-jun')}
                className={`cursor-pointer rounded-[6px] px-[0.75rem] py-[0.375rem] text-[0.75rem] leading-[1rem] transition-colors ${
                  sixMonthPeriod === 'jan-jun'
                    ? 'bg-[#b23801] font-semibold text-white'
                    : 'font-medium text-[#5b5b5b] hover:text-[#181818]'
                }`}
              >
                Jan – Jun
              </button>
              <button
                type="button"
                onClick={() => setSixMonthPeriod('jul-dec')}
                className={`cursor-pointer rounded-[6px] px-[0.75rem] py-[0.375rem] text-[0.75rem] leading-[1rem] transition-colors ${
                  sixMonthPeriod === 'jul-dec'
                    ? 'bg-[#b23801] font-semibold text-white'
                    : 'font-medium text-[#5b5b5b] hover:text-[#181818]'
                }`}
              >
                Jul – Dec
              </button>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <ChartContainer
              config={CHART_CONFIG}
              className="h-[250px] min-w-[420px] sm:h-[268px]"
            >
              <BarChart
                data={monthlyPoints}
                margin={{ top: 10, right: 12, left: 0, bottom: 2 }}
                barGap={6}
                barCategoryGap="24%"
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
                  tickMargin={8}
                  tick={{ fill: '#5b5b5b', fontSize: 12, fontWeight: 500 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={52}
                  tickFormatter={formatAxisInr}
                  tick={{ fill: '#6d6d6d', fontSize: 12 }}
                />
                <ChartTooltip
                  cursor={{ fill: '#fff9f2' }}
                  content={
                    <ChartTooltipContent
                      labelFormatter={(_, payload: ChartTooltipPayloadItem[]) => {
                        const row = payload?.[0]?.payload as
                          | DashboardMonthlyPoint
                          | undefined;
                        return row?.tooltipLabel ?? '';
                      }}
                      valueFormatter={(value) =>
                        `₹ ${formatInr(Number(value ?? 0))}`
                      }
                      footerContent={(payload: ChartTooltipPayloadItem[]) => {
                        const row = payload?.[0]?.payload as
                          | DashboardMonthlyPoint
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
                  maxBarSize={30}
                />
                <Bar
                  dataKey="cash"
                  fill="var(--color-cash)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={30}
                />
              </BarChart>
            </ChartContainer>
          </div>
        </section>

        {/* Right Column: Bank/Cash Balance Summary + Recent Bank Transactions */}
        <section className="flex flex-col justify-between rounded-[8px] border border-[#e8e8e8] bg-white p-[0.75rem] xl:col-span-5">
          {/* Top Balance Summary Strip */}
          <div className="grid grid-cols-1 gap-[0.625rem] sm:grid-cols-2">
            <div className="flex items-center gap-[1rem] rounded-[8px] border border-[#f2e8df] bg-[#fff9f2] p-[0.625rem]">
              <div className="flex size-[36px] shrink-0 items-center justify-center rounded-[8px] bg-[#fde7d9] text-[#b23801]">
                <Landmark className="size-[18px]" aria-hidden="true" />
              </div>
              <div className="flex min-w-0 flex-col gap-[0.375rem]">
                <span className="text-[0.75rem] font-medium leading-[1rem] text-[#5b5b5b]">
                  Bank Balance (A/c)
                </span>
                <span className="text-[1.125rem] font-bold leading-[1.375rem] tabular-nums text-[#181818]">
                  ₹ {formatInr(overview.bankBalance)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-[1rem] rounded-[8px] border border-[#f2e8df] bg-[#fff9f2] p-[0.625rem]">
              <div className="flex size-[36px] shrink-0 items-center justify-center rounded-[8px] bg-[#fde7d9] text-[#b23801]">
                <Wallet className="size-[18px]" aria-hidden="true" />
              </div>
              <div className="flex min-w-0 flex-col gap-[0.375rem]">
                <span className="text-[0.75rem] font-medium leading-[1rem] text-[#5b5b5b]">
                  Cash Balance
                </span>
                <span className="text-[1.125rem] font-bold leading-[1.375rem] tabular-nums text-[#181818]">
                  ₹ {formatInr(overview.cashBalance)}
                </span>
              </div>
            </div>
          </div>

          {/* Recent Bank Transactions */}
          <div className="mt-[1.125rem] flex flex-1 flex-col">
            <div className="mb-[1rem] flex items-center justify-between gap-[0.625rem]">
              <h2 className="font-heading-display text-[1rem] font-semibold leading-[1.375rem] tracking-[-0.01em] text-[#181818]">
                Recent Bank Transactions
              </h2>
              <button
                type="button"
                onClick={() => navigateTo('bank-transaction-summary')}
                className="inline-flex shrink-0 cursor-pointer items-center gap-[0.25rem] text-[0.75rem] font-semibold text-[#b23801] transition-colors hover:underline"
              >
                <span>View all</span>
                <ArrowRight className="size-[14px]" aria-hidden="true" />
              </button>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-y border-[#e8e8e8] bg-[#fff9f2]">
                    <th className="py-[0.625rem] pl-[0.625rem] pr-[0.5rem] text-[0.75rem] font-semibold text-[#181818]">
                      Date
                    </th>
                    <th className="px-[0.5rem] py-[0.625rem] text-[0.75rem] font-semibold text-[#181818]">
                      Particulars
                    </th>
                    <th className="px-[0.5rem] py-[0.625rem] text-[0.75rem] font-semibold text-[#181818]">
                      Type
                    </th>
                    <th className="py-[0.625rem] pl-[0.5rem] pr-[0.625rem] text-right text-[0.75rem] font-semibold text-[#181818]">
                      Amount (₹)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {overview.recentBankTransactions.map((tx) => {
                    const isCredit = tx.type === 'Credit';
                    return (
                      <tr
                        key={tx.id}
                        className="border-b border-[#f0f0f0] last:border-b-0"
                      >
                        <td className="whitespace-nowrap py-[0.625rem] pl-[0.625rem] pr-[0.5rem] text-[0.75rem] text-[#5b5b5b]">
                          {tx.dateStr}
                        </td>
                        <td className="px-[0.5rem] py-[0.625rem] text-[0.75rem] font-medium text-[#181818]">
                          {tx.particulars}
                        </td>
                        <td className="px-[0.5rem] py-[0.625rem]">
                          <span
                            className={`inline-flex items-center rounded-[4px] px-[0.5rem] py-[2px] text-[0.75rem] font-medium leading-[1rem] ${
                              isCredit
                                ? 'bg-[#e9f7ef] text-[#117348]'
                                : 'bg-[#fdecee] text-[#d00416]'
                            }`}
                          >
                            {tx.type}
                          </span>
                        </td>
                        <td className="whitespace-nowrap py-[0.625rem] pl-[0.5rem] pr-[0.625rem] text-right text-[0.75rem] font-medium tabular-nums text-[#181818]">
                          {formatAmountWithDecimals(tx.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      {/* 4. Bottom Content — Three Columns (all matched to Quick Actions' exact intrinsic height) */}
      <div className="grid grid-cols-1 gap-[0.875rem] lg:grid-cols-12 lg:items-stretch">
        {/* Recent Receipts */}
        <section className="flex flex-col rounded-[8px] border border-[#e8e8e8] bg-white p-[0.75rem] lg:col-span-4 lg:h-0 lg:min-h-full">
          <div className="mb-[1rem] flex shrink-0 items-center justify-between gap-[0.625rem]">
            <h2 className="font-heading-display text-[1rem] font-semibold leading-[1.375rem] tracking-[-0.01em] text-[#181818]">
              Recent Receipts
            </h2>
            <button
              type="button"
              onClick={() => navigateTo('receipts-summary')}
              className="inline-flex shrink-0 cursor-pointer items-center gap-[0.25rem] text-[0.75rem] font-semibold text-[#b23801] transition-colors hover:underline"
            >
              <span>View all</span>
              <ArrowRight className="size-[14px]" aria-hidden="true" />
            </button>
          </div>

          <div className="min-h-0 w-full flex-1 overflow-auto">
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 z-10 bg-[#fff9f2]">
                <tr className="border-y border-[#e8e8e8] bg-[#fff9f2]">
                  <th className="py-[0.625rem] pl-[0.625rem] pr-[0.5rem] text-[0.75rem] font-semibold text-[#181818]">
                    Date
                  </th>
                  <th className="px-[0.5rem] py-[0.625rem] text-[0.75rem] font-semibold text-[#181818]">
                    From
                  </th>
                  <th className="py-[0.625rem] pl-[0.5rem] pr-[0.625rem] text-right text-[0.75rem] font-semibold text-[#181818]">
                    Amount (₹)
                  </th>
                </tr>
              </thead>
              <tbody>
                {overview.recentReceipts.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-[#f0f0f0] last:border-b-0"
                  >
                    <td className="whitespace-nowrap py-[0.625rem] pl-[0.625rem] pr-[0.5rem] text-[0.75rem] text-[#5b5b5b]">
                      {row.dateStr}
                    </td>
                    <td className="px-[0.5rem] py-[0.625rem] text-[0.75rem] font-medium text-[#181818]">
                      {row.from}
                    </td>
                    <td className="whitespace-nowrap py-[0.625rem] pl-[0.5rem] pr-[0.625rem] text-right text-[0.75rem] font-medium tabular-nums text-[#181818]">
                      {formatAmountWithDecimals(row.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Upcoming Events */}
        <section className="flex flex-col rounded-[8px] border border-[#e8e8e8] bg-white p-[0.75rem] lg:col-span-5 lg:h-0 lg:min-h-full">
          <div className="mb-[1rem] flex shrink-0 items-center justify-between gap-[0.625rem]">
            <h2 className="font-heading-display text-[1rem] font-semibold leading-[1.375rem] tracking-[-0.01em] text-[#181818]">
              Upcoming Events
            </h2>
            <button
              type="button"
              onClick={() => navigateTo('calendar')}
              className="inline-flex shrink-0 cursor-pointer items-center gap-[0.25rem] text-[0.75rem] font-semibold text-[#b23801] transition-colors hover:underline"
            >
              <span>View all</span>
              <ArrowRight className="size-[14px]" aria-hidden="true" />
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-[0.5rem] overflow-y-auto pr-[2px]">
            {overview.upcomingEvents.map((evt) => {
              const [, m, d] = evt.dateIso.split('-').map(Number);
              const dayStr = String(d ?? 1).padStart(2, '0');
              const monthStr = SHORT_MONTHS[(m ?? 1) - 1] ?? '';

              return (
                <button
                  key={evt.id}
                  type="button"
                  onClick={() => navigateTo('calendar')}
                  className="flex w-full shrink-0 cursor-pointer items-center gap-[0.75rem] rounded-[8px] border border-[#e8e8e8] bg-white p-[0.625rem] text-left transition-colors hover:bg-[#fff9f2]"
                >
                  <div className="flex size-[42px] shrink-0 flex-col items-center justify-center rounded-[8px] bg-[#f4f3f1]">
                    <span className="text-[0.875rem] font-bold leading-[1rem] tabular-nums text-[#181818]">
                      {dayStr}
                    </span>
                    <span className="text-[0.625rem] font-medium leading-[0.75rem] text-[#6d6d6d]">
                      {monthStr}
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col gap-[0.25rem]">
                    <span className="truncate text-[0.875rem] font-semibold leading-[1.125rem] text-[#181818]">
                      {evt.badgeLabel}
                    </span>
                    <span className="truncate text-[0.75rem] font-normal leading-[1rem] text-[#6d6d6d]">
                      {evt.description}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Quick Actions */}
        <section className="flex flex-col rounded-[8px] border border-[#e8e8e8] bg-white p-[0.75rem] lg:col-span-3">
          <h2 className="font-heading-display mb-[1rem] shrink-0 text-[1rem] font-semibold leading-[1.375rem] tracking-[-0.01em] text-[#181818]">
            Quick Actions
          </h2>

          <div className="grid grid-cols-2 gap-[0.625rem]">
            <button
              type="button"
              onClick={() => navigateTo('receipts-summary')}
              className="flex cursor-pointer flex-col items-center justify-center gap-[0.5rem] rounded-[8px] border border-[#e8e8e8] bg-[#fffdfc] px-[0.625rem] py-[1rem] text-center transition-colors hover:border-[#b23801]/40 hover:bg-[#fff9f2]"
            >
              <FilePlus2
                className="size-[22px] text-[#b23801]"
                aria-hidden="true"
              />
              <span className="text-[0.75rem] font-semibold leading-[1rem] text-[#181818]">
                Add Receipt
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('bank-transaction-summary')}
              className="flex cursor-pointer flex-col items-center justify-center gap-[0.5rem] rounded-[8px] border border-[#e8e8e8] bg-[#fffdfc] px-[0.625rem] py-[1rem] text-center transition-colors hover:border-[#b23801]/40 hover:bg-[#fff9f2]"
            >
              <ArrowLeftRight
                className="size-[22px] text-[#b23801]"
                aria-hidden="true"
              />
              <span className="text-[0.75rem] font-semibold leading-[1rem] text-[#181818]">
                Add Transaction
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('donors-summary')}
              className="flex cursor-pointer flex-col items-center justify-center gap-[0.5rem] rounded-[8px] border border-[#e8e8e8] bg-[#fffdfc] px-[0.625rem] py-[1rem] text-center transition-colors hover:border-[#b23801]/40 hover:bg-[#fff9f2]"
            >
              <Users
                className="size-[22px] text-[#b23801]"
                aria-hidden="true"
              />
              <span className="text-[0.75rem] font-semibold leading-[1rem] text-[#181818]">
                Manage Donors
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('calendar')}
              className="flex cursor-pointer flex-col items-center justify-center gap-[0.5rem] rounded-[8px] border border-[#e8e8e8] bg-[#fffdfc] px-[0.625rem] py-[1rem] text-center transition-colors hover:border-[#b23801]/40 hover:bg-[#fff9f2]"
            >
              <CalendarPlus
                className="size-[22px] text-[#b23801]"
                aria-hidden="true"
              />
              <span className="text-[0.75rem] font-semibold leading-[1rem] text-[#181818]">
                Create Event
              </span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
