import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ExportMenuButton } from '../components/ExportMenuButton';
import { MonthlyDonationsChart } from '../components/MonthlyDonationsChart';
import { PeriodSelect } from '../components/PeriodSelect';
import { ReportTable, type TableColumn } from '../components/ReportTable';
import { UnderlineTabs } from '../components/UnderlineTabs';
import {
  FINANCIAL_MONTHS,
  FINANCIAL_YEAR_META,
  FINANCIAL_YEAR_OPTIONS,
  getDonorByMonthMatrix,
  getFinancialYearSummary,
  getMonthlyDonationSeries,
  getPurposeByMonthMatrix,
  getSelectionDisplayLabel,
  type FinancialYearSelection,
  type FinancialYearSummaryRow,
  type MonthlyMatrixRow,
} from '../data/donationsByFinancialYear';
import { formatInr } from '../data/financePeriods';
import {
  exportFinancialYearSummary,
  exportMatrixReport,
  exportMonthlyDonations,
} from '../utils/exportFinancialYearReports';

const DONORS_PER_PAGE = 10;

type BreakdownTabId = 'purpose-by-month' | 'donor-by-month';

const BREAKDOWN_TABS: { id: BreakdownTabId; label: string }[] = [
  { id: 'purpose-by-month', label: 'Purpose × Month' },
  { id: 'donor-by-month', label: 'Donor × Month' },
];

export function DonationsByFinancialYearPage() {
  const [selectedYear, setSelectedYear] =
    useState<FinancialYearSelection | null>(null);
  const [activeBreakdownTab, setActiveBreakdownTab] =
    useState<BreakdownTabId>('purpose-by-month');
  const [donorPage, setDonorPage] = useState<number>(1);

  const handleOpenYearDetail = (yearId: FinancialYearSelection) => {
    setSelectedYear(yearId);
    setDonorPage(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDropdownYearChange = (value: string) => {
    setSelectedYear(value as FinancialYearSelection);
    setDonorPage(1);
  };

  const activeSelection: FinancialYearSelection =
    selectedYear ?? 'fy-2023-24';

  const selectionDisplayLabel = useMemo(
    () => getSelectionDisplayLabel(activeSelection),
    [activeSelection]
  );

  const detailPageHeading = useMemo(() => {
    if (activeSelection === 'all-years') {
      return 'Financial Year: All Years';
    }
    return `Financial Year ${FINANCIAL_YEAR_META[activeSelection].shortLabel}`;
  }, [activeSelection]);

  const { rows: summaryRows, allYearsRow } = useMemo(
    () => getFinancialYearSummary(),
    []
  );

  const monthlySeries = useMemo(
    () => getMonthlyDonationSeries(activeSelection),
    [activeSelection]
  );

  const purposeMatrix = useMemo(
    () => getPurposeByMonthMatrix(activeSelection),
    [activeSelection]
  );

  const donorMatrix = useMemo(
    () => getDonorByMonthMatrix(activeSelection),
    [activeSelection]
  );

  const totalDonorRows = donorMatrix.rows.length;
  const totalDonorPages = Math.max(
    1,
    Math.ceil(totalDonorRows / DONORS_PER_PAGE)
  );
  const safeDonorPage = Math.min(donorPage, totalDonorPages);
  const donorStartIndex = (safeDonorPage - 1) * DONORS_PER_PAGE;
  const paginatedDonorRows = useMemo(
    () =>
      donorMatrix.rows.slice(
        donorStartIndex,
        donorStartIndex + DONORS_PER_PAGE
      ),
    [donorMatrix.rows, donorStartIndex]
  );

  const summaryColumns: TableColumn<FinancialYearSummaryRow>[] = useMemo(
    () => [
      {
        key: 'financialYear',
        label: 'Financial Year',
        minWidthClass: 'min-w-[150px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {row.financialYear}
          </span>
        ),
        renderFooter: () => allYearsRow.financialYear,
      },
      {
        key: 'bank',
        label: 'Bank (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[140px]',
        render: (row) => formatInr(row.bank),
        renderFooter: () => formatInr(allYearsRow.bank),
      },
      {
        key: 'cash',
        label: 'Cash (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[130px]',
        render: (row) => formatInr(row.cash),
        renderFooter: () => formatInr(allYearsRow.cash),
      },
      {
        key: 'total',
        label: 'Total (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[140px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {formatInr(row.total)}
          </span>
        ),
        renderFooter: () => formatInr(allYearsRow.total),
      },
      {
        key: 'contributions',
        label: 'Contributions',
        align: 'right',
        minWidthClass: 'min-w-[120px]',
        render: (row) => row.contributions,
        renderFooter: () => allYearsRow.contributions,
      },
      {
        key: 'donors',
        label: 'Donors',
        align: 'right',
        minWidthClass: 'min-w-[100px]',
        render: (row) => row.donors,
        renderFooter: () => allYearsRow.donors,
      },
      {
        key: 'action',
        label: 'Action',
        align: 'right',
        minWidthClass: 'min-w-[90px]',
        render: (row) => (
          <button
            type="button"
            onClick={() => handleOpenYearDetail(row.yearId)}
            className="cursor-pointer text-[0.875rem] font-semibold text-[#2563eb] transition-colors hover:text-[#1d4ed8] hover:underline focus:outline-none"
          >
            View
          </button>
        ),
        renderFooter: () => (
          <button
            type="button"
            onClick={() => handleOpenYearDetail('all-years')}
            className="cursor-pointer text-[0.875rem] font-semibold text-[#2563eb] transition-colors hover:text-[#1d4ed8] hover:underline focus:outline-none"
          >
            View
          </button>
        ),
      },
    ],
    [allYearsRow]
  );

  const buildMatrixColumns = (
    firstKey: string,
    firstLabel: string,
    columnTotals: number[],
    grandTotal: number
  ): TableColumn<MonthlyMatrixRow>[] => [
    {
      key: firstKey,
      label: firstLabel,
      minWidthClass: 'w-[240px] min-w-[240px]',
      stickyClass: 'sticky left-0',
      isStickyDivider: true,
      render: (row) => (
        <span className="font-semibold text-[#181818]">{row.label}</span>
      ),
      renderFooter: () => 'Total',
    },
    ...FINANCIAL_MONTHS.map((m) => ({
      key: `month-${m.shortLabel.toLowerCase()}`,
      label: m.shortLabel,
      align: 'right' as const,
      minWidthClass: 'min-w-[106px]',
      render: (row: MonthlyMatrixRow) =>
        row.months[m.index] === 0 ? '—' : formatInr(row.months[m.index]),
      renderFooter: () => formatInr(columnTotals[m.index] ?? 0),
    })),
    {
      key: 'total',
      label: 'Total',
      align: 'right',
      minWidthClass: 'min-w-[125px]',
      render: (row) => (
        <span className="font-semibold text-[#181818]">
          {formatInr(row.total)}
        </span>
      ),
      renderFooter: () => formatInr(grandTotal),
    },
  ];

  const purposeColumns = useMemo(
    () =>
      buildMatrixColumns(
        'purpose',
        'Purpose',
        purposeMatrix.columnTotals,
        purposeMatrix.grandTotal
      ),
    [purposeMatrix.columnTotals, purposeMatrix.grandTotal]
  );

  const donorColumns = useMemo(
    () =>
      buildMatrixColumns(
        'donor',
        'Donor',
        donorMatrix.columnTotals,
        donorMatrix.grandTotal
      ),
    [donorMatrix.columnTotals, donorMatrix.grandTotal]
  );

  const isAllYears = selectedYear === 'all-years';

  // Summary Landing View
  if (selectedYear === null) {
    return (
      <div className="flex w-full flex-col gap-[1.25rem]">
        <div className="flex flex-col gap-[0.25rem]">
          <h1 className="font-heading-display text-[1.375rem] font-bold leading-[1.75rem] tracking-[-0.015em] text-[#181818] sm:text-[1.5rem] sm:leading-[1.875rem]">
            Donations by Financial Year
          </h1>
          <p className="text-[0.875rem] font-normal leading-[1.25rem] text-[#6d6d6d]">
            Donation records organised by financial year, purpose and donor.
          </p>
        </div>

        <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
            <div className="flex flex-col gap-[2px]">
              <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                Financial Year Summary
              </h2>
              <p className="text-[0.75rem] font-normal leading-[1.125rem] text-[#6d6d6d]">
                Quick comparison across all available financial years
              </p>
            </div>
            <ExportMenuButton
              onExportExcel={() =>
                exportFinancialYearSummary('excel', summaryRows, allYearsRow)
              }
              onExportPdf={() =>
                exportFinancialYearSummary('pdf', summaryRows, allYearsRow)
              }
            />
          </div>

          <div className="overflow-hidden rounded-b-[8px]">
            <ReportTable
              columns={summaryColumns}
              rows={summaryRows}
              showFooter
              embedded
              tableAriaLabel="Financial Year Summary table"
            />
          </div>
        </section>
      </div>
    );
  }

  // Detail Page View (opened when View is clicked)
  return (
    <div className="flex w-full flex-col gap-[1.25rem]">
      {/* Detail Page Header: Back + Financial Year Heading + Year Switcher Dropdown */}
      <div className="flex flex-col gap-[0.75rem] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-[0.375rem]">
          <button
            type="button"
            onClick={() => setSelectedYear(null)}
            className="inline-flex w-fit cursor-pointer items-center gap-[0.375rem] text-[0.875rem] font-medium text-[#6d6d6d] transition-colors hover:text-[#b23801]"
          >
            <ArrowLeft className="size-[16px]" />
            <span>Back</span>
          </button>
          <h1 className="font-heading-display text-[1.375rem] font-bold leading-[1.75rem] tracking-[-0.015em] text-[#181818] sm:text-[1.5rem] sm:leading-[1.875rem]">
            {detailPageHeading}
          </h1>
        </div>

        <PeriodSelect
          id="detail-financial-year-select"
          ariaLabel="Select Financial Year"
          value={activeSelection}
          options={FINANCIAL_YEAR_OPTIONS}
          onChange={handleDropdownYearChange}
          showCalendarIcon
          className="w-full sm:w-[220px]"
        />
      </div>

      {/* Section 01 — Monthly Donations Bar Chart (Summary at bottom) */}
      <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
          <div className="flex flex-col gap-[2px]">
            <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
              Monthly Donations
            </h2>
            <p className="text-[0.75rem] font-normal leading-[1.125rem] text-[#6d6d6d]">
              {isAllYears
                ? 'All Years Consolidated (FY 2023–2024 to FY 2026–2027) · Aggregated by calendar month (April – March)'
                : `${selectionDisplayLabel} · Bank vs Cash monthly donations`}
            </p>
          </div>
          <ExportMenuButton
            onExportExcel={() =>
              exportMonthlyDonations(
                'excel',
                selectionDisplayLabel,
                monthlySeries.points,
                {
                  totalBank: monthlySeries.totalBank,
                  totalCash: monthlySeries.totalCash,
                  totalDonations: monthlySeries.totalDonations,
                }
              )
            }
            onExportPdf={() =>
              exportMonthlyDonations(
                'pdf',
                selectionDisplayLabel,
                monthlySeries.points,
                {
                  totalBank: monthlySeries.totalBank,
                  totalCash: monthlySeries.totalCash,
                  totalDonations: monthlySeries.totalDonations,
                }
              )
            }
          />
        </div>

        <div className="px-[1.25rem] pb-[1.125rem] pt-[1.125rem]">
          <MonthlyDonationsChart points={monthlySeries.points} />

          {/* Summary Totals Placed at Bottom of Graph */}
          <div className="mt-[1rem] flex flex-wrap items-center gap-x-[2rem] gap-y-[0.625rem] border-t border-[#f0ece8] pt-[0.875rem]">
            <div className="flex flex-col gap-[2px]">
              <span className="text-[0.75rem] font-normal text-[#6d6d6d]">
                Total Donations
              </span>
              <span className="text-[1rem] font-bold tabular-nums text-[#b23801]">
                ₹ {formatInr(monthlySeries.totalDonations)}
              </span>
            </div>
            <div className="flex flex-col gap-[2px]">
              <span className="text-[0.75rem] font-normal text-[#6d6d6d]">
                Bank Donations
              </span>
              <span className="text-[1rem] font-semibold tabular-nums text-[#181818]">
                ₹ {formatInr(monthlySeries.totalBank)}
              </span>
            </div>
            <div className="flex flex-col gap-[2px]">
              <span className="text-[0.75rem] font-normal text-[#6d6d6d]">
                Cash Donations
              </span>
              <span className="text-[1rem] font-semibold tabular-nums text-[#181818]">
                ₹ {formatInr(monthlySeries.totalCash)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 02 — Merged Purpose × Month & Donor × Month Internal Tabs */}
      <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
        <div className="flex flex-wrap items-end justify-between gap-[0.75rem] border-b border-[#e8e8e8] pr-[1.25rem]">
          <div className="min-w-0 flex-1">
            <UnderlineTabs
              tabs={BREAKDOWN_TABS}
              activeTab={activeBreakdownTab}
              onChange={setActiveBreakdownTab}
              ariaLabel="Monthly donation breakdown tables"
              className="border-b-0 pt-[1rem]"
            />
          </div>
          <div className="py-[0.625rem]">
            <ExportMenuButton
              onExportExcel={() => {
                if (activeBreakdownTab === 'purpose-by-month') {
                  exportMatrixReport(
                    'excel',
                    'Purpose-wise Donations by Month',
                    'Purpose',
                    selectionDisplayLabel,
                    purposeMatrix.rows,
                    purposeMatrix.columnTotals,
                    purposeMatrix.grandTotal
                  );
                } else {
                  exportMatrixReport(
                    'excel',
                    'Donor-wise Donations by Month',
                    'Donor',
                    selectionDisplayLabel,
                    donorMatrix.rows,
                    donorMatrix.columnTotals,
                    donorMatrix.grandTotal
                  );
                }
              }}
              onExportPdf={() => {
                if (activeBreakdownTab === 'purpose-by-month') {
                  exportMatrixReport(
                    'pdf',
                    'Purpose-wise Donations by Month',
                    'Purpose',
                    selectionDisplayLabel,
                    purposeMatrix.rows,
                    purposeMatrix.columnTotals,
                    purposeMatrix.grandTotal
                  );
                } else {
                  exportMatrixReport(
                    'pdf',
                    'Donor-wise Donations by Month',
                    'Donor',
                    selectionDisplayLabel,
                    donorMatrix.rows,
                    donorMatrix.columnTotals,
                    donorMatrix.grandTotal
                  );
                }
              }}
            />
          </div>
        </div>

        {activeBreakdownTab === 'purpose-by-month' ? (
          <div
            id="panel-purpose-by-month"
            role="tabpanel"
            aria-labelledby="tab-purpose-by-month"
            className="overflow-hidden rounded-b-[8px]"
          >
            <ReportTable
              columns={purposeColumns}
              rows={purposeMatrix.rows}
              showFooter
              embedded
              tableAriaLabel={`Purpose-wise Donations by Month table for ${selectionDisplayLabel}`}
            />
          </div>
        ) : (
          <div
            id="panel-donor-by-month"
            role="tabpanel"
            aria-labelledby="tab-donor-by-month"
          >
            <ReportTable
              columns={donorColumns}
              rows={paginatedDonorRows}
              showFooter
              embedded
              tableAriaLabel={`Donor-wise Donations by Month table for ${selectionDisplayLabel}`}
            />

            {/* Pagination Bar */}
            <div className="flex flex-wrap items-center justify-between gap-[0.75rem] rounded-b-[8px] border-t border-[#e8e8e8] bg-white px-[1.25rem] py-[0.875rem]">
              <p className="text-[0.75rem] font-normal text-[#6d6d6d]">
                Showing{' '}
                <span className="font-medium text-[#181818]">
                  {totalDonorRows === 0 ? 0 : donorStartIndex + 1} –{' '}
                  {Math.min(donorStartIndex + DONORS_PER_PAGE, totalDonorRows)}
                </span>{' '}
                of{' '}
                <span className="font-medium text-[#181818]">
                  {totalDonorRows}
                </span>{' '}
                donors
              </p>

              <div className="flex items-center gap-[0.375rem]">
                <button
                  type="button"
                  onClick={() => setDonorPage((p) => Math.max(1, p - 1))}
                  disabled={safeDonorPage <= 1}
                  aria-label="Previous page"
                  className="flex size-[36px] cursor-pointer items-center justify-center rounded-[8px] border border-[#e8e8e8] bg-white text-[#181818] transition-colors hover:bg-[#fff9f2] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="size-[16px]" />
                </button>

                {Array.from({ length: totalDonorPages }, (_, i) => i + 1).map(
                  (pageNum) => {
                    const isActive = pageNum === safeDonorPage;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setDonorPage(pageNum)}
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
                  }
                )}

                <button
                  type="button"
                  onClick={() =>
                    setDonorPage((p) => Math.min(totalDonorPages, p + 1))
                  }
                  disabled={safeDonorPage >= totalDonorPages}
                  aria-label="Next page"
                  className="flex size-[36px] cursor-pointer items-center justify-center rounded-[8px] border border-[#e8e8e8] bg-white text-[#181818] transition-colors hover:bg-[#fff9f2] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="size-[16px]" />
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
