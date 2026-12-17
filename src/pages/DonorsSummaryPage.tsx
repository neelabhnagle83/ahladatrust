import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  MonthWiseGroupedChart,
  PurposeHorizontalChart,
  Top15DonorsChart,
  YearWiseGroupedChart,
} from '../components/DonorsSummaryCharts';
import { ExportMenuButton } from '../components/ExportMenuButton';
import { PeriodSelect } from '../components/PeriodSelect';
import { ReportTable, type TableColumn } from '../components/ReportTable';
import { UnderlineTabs } from '../components/UnderlineTabs';
import type { FinancialYearSelection } from '../data/donationsByFinancialYear';
import {
  MONTH_WISE_YEAR_OPTIONS,
  getDonorWiseSummaryRows,
  getDonorsKpiSummary,
  getMonthWiseDonations,
  getPurposeWiseSummary,
  getTop15Donors,
  getYearWiseSummary,
  type ChronologicalMonthRow,
  type DonorWiseDetailRow,
  type PurposeWiseSummaryRow,
  type YearWiseSummaryRow,
} from '../data/donorsSummary';
import { formatInr, type PeriodOption } from '../data/financePeriods';
import {
  exportDonorsMonthWise,
  exportDonorsPurposeWise,
  exportDonorsYearWise,
  exportDonorWiseSummary,
  exportTop15Donors,
} from '../utils/exportDonorsSummaryReports';

type DonorsSummaryTabId =
  | 'year-wise-summary'
  | 'purpose-wise-summary'
  | 'month-wise-donations'
  | 'top-15-donors'
  | 'donor-wise-summary';

const DONORS_SUMMARY_TABS: { id: DonorsSummaryTabId; label: string }[] = [
  { id: 'year-wise-summary', label: 'Year-wise Summary' },
  { id: 'purpose-wise-summary', label: 'Purpose-wise Summary' },
  { id: 'month-wise-donations', label: 'Month-wise Donations' },
  { id: 'top-15-donors', label: 'Top 15 Donors' },
  { id: 'donor-wise-summary', label: 'Donor-wise Summary' },
];

const PURPOSE_PAGE_SIZE = 10;
const MONTH_PAGE_SIZE = 12;
const DONOR_DETAIL_PAGE_SIZE = 10;

const MODE_FILTER_OPTIONS: PeriodOption[] = [
  { id: 'all', label: 'All Modes (Bank & Cash)' },
  { id: 'Bank', label: 'Bank' },
  { id: 'Cash', label: 'Cash' },
];

interface PaginationBarProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  itemLabel: string;
  onPageChange: (page: number) => void;
}

function PaginationBar({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  itemLabel,
  onPageChange,
}: PaginationBarProps) {
  const startIndex = (currentPage - 1) * pageSize;
  return (
    <div className="flex flex-wrap items-center justify-between gap-[0.75rem] rounded-b-[8px] border-t border-[#e8e8e8] bg-white px-[1.25rem] py-[0.875rem]">
      <p className="text-[0.75rem] font-normal text-[#6d6d6d]">
        Showing{' '}
        <span className="font-medium text-[#181818]">
          {totalItems === 0 ? 0 : startIndex + 1} –{' '}
          {Math.min(startIndex + pageSize, totalItems)}
        </span>{' '}
        of <span className="font-medium text-[#181818]">{totalItems}</span>{' '}
        {itemLabel}
      </p>

      <div className="flex items-center gap-[0.375rem]">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          className="flex size-[36px] cursor-pointer items-center justify-center rounded-[8px] border border-[#e8e8e8] bg-white text-[#181818] transition-colors hover:bg-[#fff9f2] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="size-[16px]" />
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
          const isActive = pageNum === currentPage;
          return (
            <button
              key={pageNum}
              type="button"
              onClick={() => onPageChange(pageNum)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex size-[34px] cursor-pointer items-center justify-center rounded-[8px] text-[0.75rem] font-medium transition-colors ${
                isActive
                  ? 'bg-[#b23801] text-white'
                  : 'border border-[#e8e8e8] bg-white text-[#181818] hover:bg-[#fff9f2]'
              }`}
            >
              {pageNum}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage >= totalPages}
          aria-label="Next page"
          className="flex size-[36px] cursor-pointer items-center justify-center rounded-[8px] border border-[#e8e8e8] bg-white text-[#181818] transition-colors hover:bg-[#fff9f2] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="size-[16px]" />
        </button>
      </div>
    </div>
  );
}

export function DonorsSummaryPage() {
  const [activeTab, setActiveTab] =
    useState<DonorsSummaryTabId>('year-wise-summary');

  // Tab 2 pagination
  const [purposePage, setPurposePage] = useState(1);

  // Tab 3 filter & pagination
  const [monthYearFilter, setMonthYearFilter] =
    useState<FinancialYearSelection>('all-years');
  const [monthPage, setMonthPage] = useState(1);

  // Tab 5 filters & pagination
  const [donorSearch, setDonorSearch] = useState('');
  const [purposeFilter, setPurposeFilter] = useState('all');
  const [modeFilter, setModeFilter] = useState('all');
  const [donorDetailPage, setDonorDetailPage] = useState(1);

  const kpi = useMemo(() => getDonorsKpiSummary(), []);
  const yearWise = useMemo(() => getYearWiseSummary(), []);
  const purposeWise = useMemo(() => getPurposeWiseSummary(), []);
  const monthWise = useMemo(
    () => getMonthWiseDonations(monthYearFilter),
    [monthYearFilter]
  );
  const top15Donors = useMemo(() => getTop15Donors(), []);
  const donorWiseAll = useMemo(() => getDonorWiseSummaryRows(), []);

  const kpiCards = useMemo(
    () => [
      {
        label: 'Total Donations',
        value: `₹ ${formatInr(kpi.totalDonations)}`,
        trend: kpi.trends.totalDonations,
      },
      {
        label: 'Bank Donations',
        value: `₹ ${formatInr(kpi.bankDonations)}`,
        trend: kpi.trends.bankDonations,
      },
      {
        label: 'Cash Donations',
        value: `₹ ${formatInr(kpi.cashDonations)}`,
        trend: kpi.trends.cashDonations,
      },
      {
        label: 'Total Donors',
        value: String(kpi.totalDonors),
        trend: kpi.trends.totalDonors,
      },
      {
        label: 'Total Contributions',
        value: String(kpi.totalContributions),
        trend: kpi.trends.totalContributions,
      },
    ],
    [kpi]
  );

  // Tab 1 columns
  const yearWiseColumns: TableColumn<YearWiseSummaryRow>[] = useMemo(
    () => [
      {
        key: 'financialYear',
        label: 'Financial Year',
        minWidthClass: 'min-w-[160px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {row.financialYear}
          </span>
        ),
        renderFooter: () => yearWise.allYears.financialYear,
      },
      {
        key: 'bank',
        label: 'Bank (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[150px]',
        render: (row) => formatInr(row.bank),
        renderFooter: () => formatInr(yearWise.allYears.bank),
      },
      {
        key: 'cash',
        label: 'Cash (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[140px]',
        render: (row) => formatInr(row.cash),
        renderFooter: () => formatInr(yearWise.allYears.cash),
      },
      {
        key: 'total',
        label: 'Total (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[150px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {formatInr(row.total)}
          </span>
        ),
        renderFooter: () => formatInr(yearWise.allYears.total),
      },
      {
        key: 'contributions',
        label: 'Contributions',
        align: 'right',
        minWidthClass: 'min-w-[130px]',
        render: (row) => row.contributions,
        renderFooter: () => yearWise.allYears.contributions,
      },
      {
        key: 'donors',
        label: 'Donors',
        align: 'right',
        minWidthClass: 'min-w-[110px]',
        render: (row) => row.donors,
        renderFooter: () => yearWise.allYears.donors,
      },
    ],
    [yearWise.allYears]
  );

  // Tab 2 pagination & columns
  const totalPurposePages = Math.max(
    1,
    Math.ceil(purposeWise.rows.length / PURPOSE_PAGE_SIZE)
  );
  const safePurposePage = Math.min(purposePage, totalPurposePages);
  const paginatedPurposes = useMemo(
    () =>
      purposeWise.rows.slice(
        (safePurposePage - 1) * PURPOSE_PAGE_SIZE,
        safePurposePage * PURPOSE_PAGE_SIZE
      ),
    [purposeWise.rows, safePurposePage]
  );

  const purposeColumns: TableColumn<PurposeWiseSummaryRow>[] = useMemo(
    () => [
      {
        key: 'purpose',
        label: 'Purpose',
        minWidthClass: 'w-[270px] min-w-[270px]',
        stickyClass: 'sticky left-0',
        isStickyDivider: true,
        render: (row) => (
          <span className="font-semibold text-[#181818]">{row.purpose}</span>
        ),
        renderFooter: () => 'Total',
      },
      {
        key: 'fy2023_24',
        label: '2023–24',
        align: 'right',
        minWidthClass: 'min-w-[120px]',
        render: (row) =>
          row.fy2023_24 === 0 ? '—' : formatInr(row.fy2023_24),
        renderFooter: () => formatInr(purposeWise.totals.fy2023_24),
      },
      {
        key: 'fy2024_25',
        label: '2024–25',
        align: 'right',
        minWidthClass: 'min-w-[120px]',
        render: (row) =>
          row.fy2024_25 === 0 ? '—' : formatInr(row.fy2024_25),
        renderFooter: () => formatInr(purposeWise.totals.fy2024_25),
      },
      {
        key: 'fy2025_26',
        label: '2025–26',
        align: 'right',
        minWidthClass: 'min-w-[120px]',
        render: (row) =>
          row.fy2025_26 === 0 ? '—' : formatInr(row.fy2025_26),
        renderFooter: () => formatInr(purposeWise.totals.fy2025_26),
      },
      {
        key: 'fy2026_27',
        label: '2026–27',
        align: 'right',
        minWidthClass: 'min-w-[120px]',
        render: (row) =>
          row.fy2026_27 === 0 ? '—' : formatInr(row.fy2026_27),
        renderFooter: () => formatInr(purposeWise.totals.fy2026_27),
      },
      {
        key: 'allYears',
        label: 'All Years',
        align: 'right',
        minWidthClass: 'min-w-[140px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {formatInr(row.allYears)}
          </span>
        ),
        renderFooter: () => formatInr(purposeWise.totals.allYears),
      },
      {
        key: 'count',
        label: 'Count',
        align: 'right',
        minWidthClass: 'min-w-[95px]',
        render: (row) => row.count,
        renderFooter: () => purposeWise.totals.count,
      },
    ],
    [purposeWise.totals]
  );

  // Tab 3 pagination & columns
  const selectedMonthFilterLabel =
    MONTH_WISE_YEAR_OPTIONS.find((o) => o.id === monthYearFilter)?.label ??
    'All Years';
  const totalMonthPages = Math.max(
    1,
    Math.ceil(monthWise.rows.length / MONTH_PAGE_SIZE)
  );
  const safeMonthPage = Math.min(monthPage, totalMonthPages);
  const paginatedMonths = useMemo(
    () =>
      monthWise.rows.slice(
        (safeMonthPage - 1) * MONTH_PAGE_SIZE,
        safeMonthPage * MONTH_PAGE_SIZE
      ),
    [monthWise.rows, safeMonthPage]
  );

  const monthColumns: TableColumn<ChronologicalMonthRow>[] = useMemo(
    () => [
      {
        key: 'monthLabel',
        label: 'Month',
        minWidthClass: 'min-w-[180px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">{row.monthLabel}</span>
        ),
        renderFooter: () => 'Total',
      },
      {
        key: 'bank',
        label: 'Bank (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[150px]',
        render: (row) => formatInr(row.bank),
        renderFooter: () => formatInr(monthWise.totals.bank),
      },
      {
        key: 'cash',
        label: 'Cash (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[140px]',
        render: (row) => formatInr(row.cash),
        renderFooter: () => formatInr(monthWise.totals.cash),
      },
      {
        key: 'total',
        label: 'Total (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[150px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {formatInr(row.total)}
          </span>
        ),
        renderFooter: () => formatInr(monthWise.totals.total),
      },
      {
        key: 'count',
        label: 'Count',
        align: 'right',
        minWidthClass: 'min-w-[100px]',
        render: (row) => row.count,
        renderFooter: () => monthWise.totals.count,
      },
    ],
    [monthWise.totals]
  );

  // Tab 5 filters, totals, pagination & columns
  const purposeFilterOptions: PeriodOption[] = useMemo(
    () => [
      { id: 'all', label: 'All Purposes' },
      ...donorWiseAll.purposes.map((p) => ({ id: p, label: p })),
    ],
    [donorWiseAll.purposes]
  );

  const filteredDonorWiseRows = useMemo(() => {
    const q = donorSearch.trim().toLowerCase();
    return donorWiseAll.rows.filter((row) => {
      if (purposeFilter !== 'all' && row.purpose !== purposeFilter) {
        return false;
      }
      if (modeFilter !== 'all' && row.mode !== modeFilter) {
        return false;
      }
      if (
        q &&
        !row.donor.toLowerCase().includes(q) &&
        !row.purpose.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [donorWiseAll.rows, donorSearch, purposeFilter, modeFilter]);

  const donorWiseTotals = useMemo(
    () =>
      filteredDonorWiseRows.reduce(
        (acc, r) => ({
          fy2023_24: acc.fy2023_24 + r.fy2023_24,
          fy2024_25: acc.fy2024_25 + r.fy2024_25,
          fy2025_26: acc.fy2025_26 + r.fy2025_26,
          fy2026_27: acc.fy2026_27 + r.fy2026_27,
          total: acc.total + r.total,
          count: acc.count + r.count,
        }),
        {
          fy2023_24: 0,
          fy2024_25: 0,
          fy2025_26: 0,
          fy2026_27: 0,
          total: 0,
          count: 0,
        }
      ),
    [filteredDonorWiseRows]
  );

  const totalDonorDetailPages = Math.max(
    1,
    Math.ceil(filteredDonorWiseRows.length / DONOR_DETAIL_PAGE_SIZE)
  );
  const safeDonorDetailPage = Math.min(donorDetailPage, totalDonorDetailPages);
  const paginatedDonorWiseRows = useMemo(
    () =>
      filteredDonorWiseRows.slice(
        (safeDonorDetailPage - 1) * DONOR_DETAIL_PAGE_SIZE,
        safeDonorDetailPage * DONOR_DETAIL_PAGE_SIZE
      ),
    [filteredDonorWiseRows, safeDonorDetailPage]
  );

  const donorWiseColumns: TableColumn<DonorWiseDetailRow>[] = useMemo(
    () => [
      {
        key: 'donor',
        label: 'Donor',
        minWidthClass: 'w-[275px] min-w-[275px]',
        stickyClass: 'sticky left-0',
        isStickyDivider: true,
        render: (row) => (
          <span className="font-semibold text-[#181818]">{row.donor}</span>
        ),
        renderFooter: () => 'Total',
      },
      {
        key: 'purpose',
        label: 'Purpose',
        minWidthClass: 'min-w-[215px]',
        render: (row) => row.purpose,
      },
      {
        key: 'mode',
        label: 'Bank / Cash',
        minWidthClass: 'min-w-[115px]',
        render: (row) => (
          <span className="text-[0.75rem] font-medium text-[#6d6d6d]">
            {row.mode}
          </span>
        ),
      },
      {
        key: 'fy2023_24',
        label: '2023–24',
        align: 'right',
        minWidthClass: 'min-w-[110px]',
        render: (row) =>
          row.fy2023_24 === 0 ? '—' : formatInr(row.fy2023_24),
        renderFooter: () => formatInr(donorWiseTotals.fy2023_24),
      },
      {
        key: 'fy2024_25',
        label: '2024–25',
        align: 'right',
        minWidthClass: 'min-w-[110px]',
        render: (row) =>
          row.fy2024_25 === 0 ? '—' : formatInr(row.fy2024_25),
        renderFooter: () => formatInr(donorWiseTotals.fy2024_25),
      },
      {
        key: 'fy2025_26',
        label: '2025–26',
        align: 'right',
        minWidthClass: 'min-w-[110px]',
        render: (row) =>
          row.fy2025_26 === 0 ? '—' : formatInr(row.fy2025_26),
        renderFooter: () => formatInr(donorWiseTotals.fy2025_26),
      },
      {
        key: 'fy2026_27',
        label: '2026–27',
        align: 'right',
        minWidthClass: 'min-w-[110px]',
        render: (row) =>
          row.fy2026_27 === 0 ? '—' : formatInr(row.fy2026_27),
        renderFooter: () => formatInr(donorWiseTotals.fy2026_27),
      },
      {
        key: 'total',
        label: 'Total (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[130px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {formatInr(row.total)}
          </span>
        ),
        renderFooter: () => formatInr(donorWiseTotals.total),
      },
      {
        key: 'count',
        label: 'Count',
        align: 'right',
        minWidthClass: 'min-w-[85px]',
        render: (row) => row.count,
        renderFooter: () => donorWiseTotals.count,
      },
      {
        key: 'firstDate',
        label: 'First Date',
        minWidthClass: 'min-w-[125px]',
        render: (row) => (
          <span className="text-[0.75rem] text-[#6d6d6d]">{row.firstDate}</span>
        ),
      },
      {
        key: 'lastDate',
        label: 'Last Date',
        minWidthClass: 'min-w-[125px]',
        render: (row) => (
          <span className="text-[0.75rem] text-[#6d6d6d]">{row.lastDate}</span>
        ),
      },
    ],
    [donorWiseTotals]
  );

  return (
    <div className="flex w-full flex-col gap-[1.25rem]">
      {/* Page Heading & Subtitle */}
      <div className="flex flex-col gap-[0.25rem]">
        <h1 className="font-heading-display text-[1.375rem] font-bold leading-[1.75rem] tracking-[-0.015em] text-[#181818] sm:text-[1.5rem] sm:leading-[1.875rem]">
          Donors Summary
        </h1>
        <p className="text-[0.875rem] font-normal leading-[1.25rem] text-[#6d6d6d]">
          A consolidated view of donations, donor contributions and financial
          trends across all years.
        </p>
      </div>

      {/* Five Compact KPI Cards */}
      <div className="grid grid-cols-1 gap-[0.75rem] sm:grid-cols-2 lg:grid-cols-5">
        {kpiCards.map((card) => {
          const isNegative = card.trend.percent < 0;
          const percentText = isNegative
            ? `${card.trend.percent}%`
            : `+${card.trend.percent}%`;

          return (
            <div
              key={card.label}
              className="flex flex-col justify-between gap-[0.5rem] rounded-[8px] border border-[#e8e8e8] bg-white px-[1.125rem] py-[1rem]"
            >
              <span className="text-[0.75rem] font-medium leading-[1rem] text-[#6d6d6d]">
                {card.label}
              </span>
              <span className="text-[1.5rem] font-bold leading-[1.875rem] tabular-nums text-[#181818]">
                {card.value}
              </span>
              <div className="flex items-center gap-[0.25rem] text-[0.75rem] leading-[1rem]">
                <span
                  className={`inline-flex items-center gap-[3px] font-semibold tabular-nums ${
                    isNegative ? 'text-[#d00416]' : 'text-[#117348]'
                  }`}
                >
                  {isNegative ? (
                    <ArrowDown aria-hidden="true" className="size-[13px]" />
                  ) : (
                    <ArrowUp aria-hidden="true" className="size-[13px]" />
                  )}
                  {percentText}
                </span>
                <span className="text-[#6d6d6d]">{card.trend.label}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Five Horizontal Internal Tabs + Selected Tab Content */}
      <div className="flex w-full flex-col gap-[1.125rem]">
        <div className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
          <UnderlineTabs
            tabs={DONORS_SUMMARY_TABS}
            activeTab={activeTab}
            onChange={setActiveTab}
            ariaLabel="Donors Summary sections"
            className="rounded-t-[8px] border-b-0 pt-[1.125rem]"
          />
        </div>

        {/* Tab 1: Year-wise Summary */}
        {activeTab === 'year-wise-summary' ? (
          <div
            id="panel-year-wise-summary"
            role="tabpanel"
            aria-labelledby="tab-year-wise-summary"
            className="flex w-full flex-col gap-[1.125rem]"
          >
            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                  Year-wise Summary
                </h2>
                <ExportMenuButton
                  onExportExcel={() =>
                    exportDonorsYearWise(
                      'excel',
                      yearWise.rows,
                      yearWise.allYears
                    )
                  }
                  onExportPdf={() =>
                    exportDonorsYearWise(
                      'pdf',
                      yearWise.rows,
                      yearWise.allYears
                    )
                  }
                />
              </div>
              <div className="overflow-hidden rounded-b-[8px]">
                <ReportTable
                  columns={yearWiseColumns}
                  rows={yearWise.rows}
                  showFooter
                  embedded
                  tableAriaLabel="Year-wise Summary table"
                />
              </div>
            </section>

            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                  Donations by Financial Year
                </h2>
                <ExportMenuButton
                  onExportExcel={() =>
                    exportDonorsYearWise(
                      'excel',
                      yearWise.rows,
                      yearWise.allYears
                    )
                  }
                  onExportPdf={() =>
                    exportDonorsYearWise(
                      'pdf',
                      yearWise.rows,
                      yearWise.allYears
                    )
                  }
                />
              </div>
              <div className="px-[1.25rem] py-[1.125rem]">
                <YearWiseGroupedChart rows={yearWise.rows} />
              </div>
            </section>
          </div>
        ) : null}

        {/* Tab 2: Purpose-wise Summary */}
        {activeTab === 'purpose-wise-summary' ? (
          <div
            id="panel-purpose-wise-summary"
            role="tabpanel"
            aria-labelledby="tab-purpose-wise-summary"
            className="flex w-full flex-col gap-[1.125rem]"
          >
            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                  Purpose-wise Summary
                </h2>
                <ExportMenuButton
                  onExportExcel={() =>
                    exportDonorsPurposeWise(
                      'excel',
                      purposeWise.rows,
                      purposeWise.totals
                    )
                  }
                  onExportPdf={() =>
                    exportDonorsPurposeWise(
                      'pdf',
                      purposeWise.rows,
                      purposeWise.totals
                    )
                  }
                />
              </div>
              <ReportTable
                columns={purposeColumns}
                rows={paginatedPurposes}
                showFooter
                embedded
                tableAriaLabel="Purpose-wise Summary table"
              />
              <PaginationBar
                currentPage={safePurposePage}
                totalPages={totalPurposePages}
                totalItems={purposeWise.rows.length}
                pageSize={PURPOSE_PAGE_SIZE}
                itemLabel="purposes"
                onPageChange={setPurposePage}
              />
            </section>

            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                  Donations by Purpose
                </h2>
                <ExportMenuButton
                  onExportExcel={() =>
                    exportDonorsPurposeWise(
                      'excel',
                      purposeWise.rows,
                      purposeWise.totals
                    )
                  }
                  onExportPdf={() =>
                    exportDonorsPurposeWise(
                      'pdf',
                      purposeWise.rows,
                      purposeWise.totals
                    )
                  }
                />
              </div>
              <div className="px-[1.25rem] py-[1.125rem]">
                <PurposeHorizontalChart rows={purposeWise.rows} />
              </div>
            </section>
          </div>
        ) : null}

        {/* Tab 3: Month-wise Donations (Chart + Table in same tab) */}
        {activeTab === 'month-wise-donations' ? (
          <div
            id="panel-month-wise-donations"
            role="tabpanel"
            aria-labelledby="tab-month-wise-donations"
            className="flex w-full flex-col gap-[1.125rem]"
          >
            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                  Month-wise Donations Chart
                </h2>
                <div className="flex flex-wrap items-center gap-[0.625rem]">
                  <PeriodSelect
                    id="month-wise-fy-filter"
                    ariaLabel="Filter Month-wise Donations by Financial Year"
                    value={monthYearFilter}
                    options={MONTH_WISE_YEAR_OPTIONS}
                    onChange={(val) => {
                      setMonthYearFilter(val as FinancialYearSelection);
                      setMonthPage(1);
                    }}
                    showCalendarIcon
                    className="w-full sm:w-[275px]"
                  />
                  <ExportMenuButton
                    onExportExcel={() =>
                      exportDonorsMonthWise(
                        'excel',
                        selectedMonthFilterLabel,
                        monthWise.rows,
                        monthWise.totals
                      )
                    }
                    onExportPdf={() =>
                      exportDonorsMonthWise(
                        'pdf',
                        selectedMonthFilterLabel,
                        monthWise.rows,
                        monthWise.totals
                      )
                    }
                  />
                </div>
              </div>
              <div className="px-[1.25rem] py-[1.125rem]">
                <MonthWiseGroupedChart rows={monthWise.rows} />
              </div>
            </section>

            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                  Month-wise Donations Table
                </h2>
                <ExportMenuButton
                  onExportExcel={() =>
                    exportDonorsMonthWise(
                      'excel',
                      selectedMonthFilterLabel,
                      monthWise.rows,
                      monthWise.totals
                    )
                  }
                  onExportPdf={() =>
                    exportDonorsMonthWise(
                      'pdf',
                      selectedMonthFilterLabel,
                      monthWise.rows,
                      monthWise.totals
                    )
                  }
                />
              </div>
              <ReportTable
                columns={monthColumns}
                rows={paginatedMonths}
                showFooter
                embedded
                tableAriaLabel="Month-wise Donations table"
              />
              <PaginationBar
                currentPage={safeMonthPage}
                totalPages={totalMonthPages}
                totalItems={monthWise.rows.length}
                pageSize={MONTH_PAGE_SIZE}
                itemLabel="months"
                onPageChange={setMonthPage}
              />
            </section>
          </div>
        ) : null}

        {/* Tab 4: Top 15 Donors (Horizontal Bar Chart Only) */}
        {activeTab === 'top-15-donors' ? (
          <div
            id="panel-top-15-donors"
            role="tabpanel"
            aria-labelledby="tab-top-15-donors"
            className="w-full"
          >
            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                  Top 15 Donors – All Years
                </h2>
                <ExportMenuButton
                  onExportExcel={() =>
                    exportTop15Donors('excel', top15Donors)
                  }
                  onExportPdf={() => exportTop15Donors('pdf', top15Donors)}
                />
              </div>
              <div className="px-[1.25rem] py-[1.125rem]">
                <Top15DonorsChart rows={top15Donors} />
              </div>
            </section>
          </div>
        ) : null}

        {/* Tab 5: Donor-wise Summary */}
        {activeTab === 'donor-wise-summary' ? (
          <div
            id="panel-donor-wise-summary"
            role="tabpanel"
            aria-labelledby="tab-donor-wise-summary"
            className="w-full"
          >
            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <div className="flex flex-1 flex-wrap items-center gap-[0.625rem]">
                  <div className="relative min-w-[220px] flex-1 sm:max-w-[280px]">
                    <Search
                      aria-hidden="true"
                      className="pointer-events-none absolute left-[0.75rem] top-1/2 size-[15px] -translate-y-1/2 text-[#6d6d6d]"
                    />
                    <input
                      type="text"
                      value={donorSearch}
                      onChange={(e) => {
                        setDonorSearch(e.target.value);
                        setDonorDetailPage(1);
                      }}
                      placeholder="Search donor or purpose..."
                      aria-label="Search donor or purpose"
                      className="h-[38px] w-full rounded-[8px] border border-[#e8e8e8] bg-white pl-[2.25rem] pr-[0.75rem] text-[0.75rem] font-normal text-[#181818] placeholder:text-[#6d6d6d] focus:border-[#b23801] focus:outline-none"
                    />
                  </div>

                  <PeriodSelect
                    id="donor-wise-purpose-filter"
                    ariaLabel="Filter by Purpose"
                    value={purposeFilter}
                    options={purposeFilterOptions}
                    onChange={(val) => {
                      setPurposeFilter(val);
                      setDonorDetailPage(1);
                    }}
                    className="w-full sm:w-[230px]"
                  />

                  <PeriodSelect
                    id="donor-wise-mode-filter"
                    ariaLabel="Filter by Bank or Cash"
                    value={modeFilter}
                    options={MODE_FILTER_OPTIONS}
                    onChange={(val) => {
                      setModeFilter(val);
                      setDonorDetailPage(1);
                    }}
                    className="w-full sm:w-[210px]"
                  />
                </div>

                <ExportMenuButton
                  onExportExcel={() =>
                    exportDonorWiseSummary(
                      'excel',
                      filteredDonorWiseRows,
                      donorWiseTotals
                    )
                  }
                  onExportPdf={() =>
                    exportDonorWiseSummary(
                      'pdf',
                      filteredDonorWiseRows,
                      donorWiseTotals
                    )
                  }
                />
              </div>

              <ReportTable
                columns={donorWiseColumns}
                rows={paginatedDonorWiseRows}
                showFooter
                embedded
                emptyMessage="No matching donor records found"
                tableAriaLabel="Donor-wise Summary table"
              />

              <PaginationBar
                currentPage={safeDonorDetailPage}
                totalPages={totalDonorDetailPages}
                totalItems={filteredDonorWiseRows.length}
                pageSize={DONOR_DETAIL_PAGE_SIZE}
                itemLabel="records"
                onPageChange={setDonorDetailPage}
              />
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}
