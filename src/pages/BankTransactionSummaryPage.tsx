import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ExportMenuButton } from '../components/ExportMenuButton';
import { PeriodSelect } from '../components/PeriodSelect';
import { ReportTable, type TableColumn } from '../components/ReportTable';
import { UnderlineTabs } from '../components/UnderlineTabs';
import {
  ADVANCE_PAID_TRANSACTIONS,
  ADVANCE_RETURN_TRANSACTIONS,
  BANK_TX_DATE_OPTIONS,
  CASH_DEPOSIT_TRANSACTIONS,
  CASH_WITHDRAWAL_TRANSACTIONS,
  PENALTY_CHARGE_TRANSACTIONS,
  PENALTY_SUBHEAD_OPTIONS,
  buildEntityFilterOptions,
  getBankTransactionKpis,
  getHeadWiseSummary,
  getPenaltyFySummary,
  getPersonAdvancePositions,
  type BankLedgerTransaction,
  type HeadWiseSummaryRow,
  type PenaltyChargeTransaction,
  type PenaltyFySummaryRow,
  type PersonAdvancePositionRow,
} from '../data/bankTransactionSummary';
import { formatInr, type PeriodOption } from '../data/financePeriods';
import {
  exportBankLedgerTab,
  exportHeadWiseSummary,
  exportPenaltyFySummary,
  exportPenaltyTransactions,
  exportPersonAdvancePositions,
} from '../utils/exportBankTransactionReports';

type BankTabId =
  | 'head-wise-summary'
  | 'person-wise-advance-position'
  | 'cash-deposit'
  | 'cash-withdrawal'
  | 'advance-paid'
  | 'advance-return'
  | 'penalty-charges';

const BANK_SUMMARY_TABS: { id: BankTabId; label: string }[] = [
  { id: 'head-wise-summary', label: 'Head-wise Summary' },
  {
    id: 'person-wise-advance-position',
    label: 'Person-wise Advance Position',
  },
  { id: 'cash-deposit', label: 'Cash Deposit' },
  { id: 'cash-withdrawal', label: 'Cash Withdrawal' },
  { id: 'advance-paid', label: 'Advance Paid' },
  { id: 'advance-return', label: 'Advance Return' },
  { id: 'penalty-charges', label: 'Penalty Charges' },
];

const TX_PAGE_SIZE = 10;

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

interface LedgerTabSectionProps {
  title: string;
  filenameSlug: string;
  transactions: BankLedgerTransaction[];
  entityFilterAllLabel: string;
  searchPlaceholder: string;
  itemLabel: string;
}

/**
 * Shared full-width transaction table section for Cash Deposit, Cash Withdrawal,
 * Advance Paid, and Advance Return tabs.
 */
function LedgerTabSection({
  title,
  filenameSlug,
  transactions,
  entityFilterAllLabel,
  searchPlaceholder,
  itemLabel,
}: LedgerTabSectionProps) {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [entityFilter, setEntityFilter] = useState('all');
  const [page, setPage] = useState(1);

  const entityOptions: PeriodOption[] = useMemo(
    () => buildEntityFilterOptions(entityFilterAllLabel, transactions),
    [entityFilterAllLabel, transactions]
  );

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((row) => {
      if (dateFilter !== 'all' && row.yearId !== dateFilter) return false;
      if (entityFilter !== 'all' && row.agencyOrName !== entityFilter) {
        return false;
      }
      if (
        q &&
        !row.agencyOrName.toLowerCase().includes(q) &&
        !row.refChequeNo.toLowerCase().includes(q) &&
        !row.narration.toLowerCase().includes(q) &&
        !row.dateStr.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [transactions, search, dateFilter, entityFilter]);

  const filteredTotal = useMemo(
    () => filteredRows.reduce((s, r) => s + r.amount, 0),
    [filteredRows]
  );

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / TX_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(
    () =>
      filteredRows.slice(
        (safePage - 1) * TX_PAGE_SIZE,
        safePage * TX_PAGE_SIZE
      ),
    [filteredRows, safePage]
  );

  const columns: TableColumn<BankLedgerTransaction>[] = useMemo(
    () => [
      {
        key: 'seq',
        label: '#',
        align: 'right',
        minWidthClass: 'w-[56px] min-w-[56px]',
        render: (row) => row.seq,
        renderFooter: () => 'Total',
      },
      {
        key: 'dateStr',
        label: 'Date',
        minWidthClass: 'min-w-[120px]',
        render: (row) => (
          <span className="text-[0.75rem] text-[#6d6d6d]">{row.dateStr}</span>
        ),
      },
      {
        key: 'agencyOrName',
        label: 'Name of the Agency',
        minWidthClass: 'min-w-[180px]',
        allowWrap: true,
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {row.agencyOrName}
          </span>
        ),
      },
      {
        key: 'refChequeNo',
        label: 'Ref / Cheque No.',
        minWidthClass: 'min-w-[195px]',
        allowWrap: true,
        render: (row) => row.refChequeNo,
      },
      {
        key: 'amount',
        label: 'Amount (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[130px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {formatInr(row.amount)}
          </span>
        ),
        renderFooter: () => formatInr(filteredTotal),
      },
      {
        key: 'narration',
        label: 'Narration',
        minWidthClass: 'min-w-[280px]',
        allowWrap: true,
        render: (row) => row.narration,
      },
    ],
    [filteredTotal]
  );

  return (
    <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
        <div className="flex flex-1 flex-wrap items-center gap-[0.625rem]">
          <div className="relative min-w-[210px] flex-1 sm:max-w-[270px]">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-[0.75rem] top-1/2 size-[15px] -translate-y-1/2 text-[#6d6d6d]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="h-[38px] w-full rounded-[8px] border border-[#e8e8e8] bg-white pl-[2.25rem] pr-[0.75rem] text-[0.75rem] font-normal text-[#181818] placeholder:text-[#6d6d6d] focus:border-[#b23801] focus:outline-none"
            />
          </div>

          <PeriodSelect
            id={`${filenameSlug}-date-filter`}
            ariaLabel={`Filter ${title} by Date`}
            value={dateFilter}
            options={BANK_TX_DATE_OPTIONS}
            onChange={(val) => {
              setDateFilter(val);
              setPage(1);
            }}
            showCalendarIcon
            className="w-full sm:w-[195px]"
          />

          <PeriodSelect
            id={`${filenameSlug}-entity-filter`}
            ariaLabel={entityFilterAllLabel}
            value={entityFilter}
            options={entityOptions}
            onChange={(val) => {
              setEntityFilter(val);
              setPage(1);
            }}
            className="w-full sm:w-[210px]"
          />
        </div>

        <ExportMenuButton
          onExportExcel={() =>
            exportBankLedgerTab(
              'excel',
              title,
              filenameSlug,
              filteredRows,
              filteredTotal
            )
          }
          onExportPdf={() =>
            exportBankLedgerTab(
              'pdf',
              title,
              filenameSlug,
              filteredRows,
              filteredTotal
            )
          }
        />
      </div>

      <ReportTable
        columns={columns}
        rows={paginatedRows}
        showFooter
        embedded
        emptyMessage={`No matching ${itemLabel} found`}
        tableAriaLabel={`${title} table`}
      />

      <PaginationBar
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={filteredRows.length}
        pageSize={TX_PAGE_SIZE}
        itemLabel={itemLabel}
        onPageChange={setPage}
      />
    </section>
  );
}

export function BankTransactionSummaryPage() {
  const [activeTab, setActiveTab] = useState<BankTabId>('head-wise-summary');

  // Tab 7 (Penalty Charges) filters & pagination
  const [penaltySearch, setPenaltySearch] = useState('');
  const [penaltyDateFilter, setPenaltyDateFilter] = useState('all');
  const [penaltySubHeadFilter, setPenaltySubHeadFilter] = useState('all');
  const [penaltyPage, setPenaltyPage] = useState(1);

  const kpis = useMemo(() => getBankTransactionKpis(), []);
  const headWise = useMemo(() => getHeadWiseSummary(), []);
  const personAdvance = useMemo(() => getPersonAdvancePositions(), []);
  const penaltyFy = useMemo(() => getPenaltyFySummary(), []);

  const kpiCards = useMemo(
    () => [
      {
        label: 'Total Cash Deposits',
        value: `₹ ${formatInr(kpis.totalCashDeposits)}`,
        subtext: `${kpis.counts.cashDeposits} entries`,
      },
      {
        label: 'Total Cash Withdrawals',
        value: `₹ ${formatInr(kpis.totalCashWithdrawals)}`,
        subtext: `${kpis.counts.cashWithdrawals} entries`,
      },
      {
        label: 'Advance Paid',
        value: `₹ ${formatInr(kpis.advancePaid)}`,
        subtext: `${kpis.counts.advancePaid} entries`,
      },
      {
        label: 'Advance Returned',
        value: `₹ ${formatInr(kpis.advanceReturned)}`,
        subtext: `${kpis.counts.advanceReturned} entries`,
      },
      {
        label: 'Outstanding Advance',
        value: `₹ ${formatInr(kpis.outstandingAdvance)}`,
        subtext: 'Paid − Returned',
      },
      {
        label: 'Net Penalty Charges',
        value: `₹ ${formatInr(kpis.netPenaltyCharges)}`,
        subtext: 'Charged − Credited',
      },
    ],
    [kpis]
  );

  // Tab 1 Columns
  const headWiseColumns: TableColumn<HeadWiseSummaryRow>[] = useMemo(
    () => [
      {
        key: 'headOfAccount',
        label: 'Head of Account',
        minWidthClass: 'min-w-[190px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {row.headOfAccount}
          </span>
        ),
        renderFooter: () => 'Total',
      },
      {
        key: 'entries',
        label: 'No. of Entries',
        align: 'right',
        minWidthClass: 'min-w-[130px]',
        render: (row) => row.entries,
        renderFooter: () => headWise.totals.entries,
      },
      {
        key: 'received',
        label: 'Received (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[150px]',
        render: (row) =>
          row.received !== null ? formatInr(row.received) : '—',
        renderFooter: () => formatInr(headWise.totals.received),
      },
      {
        key: 'paid',
        label: 'Paid (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[150px]',
        render: (row) => (row.paid !== null ? formatInr(row.paid) : '—'),
        renderFooter: () => formatInr(headWise.totals.paid),
      },
      {
        key: 'firstDate',
        label: 'First Date',
        minWidthClass: 'min-w-[125px]',
        render: (row) => (
          <span className="text-[0.75rem] text-[#6d6d6d]">{row.firstDate}</span>
        ),
        renderFooter: () => '—',
      },
      {
        key: 'lastDate',
        label: 'Last Date',
        minWidthClass: 'min-w-[125px]',
        render: (row) => (
          <span className="text-[0.75rem] text-[#6d6d6d]">{row.lastDate}</span>
        ),
        renderFooter: () => '—',
      },
    ],
    [headWise.totals]
  );

  // Tab 2 Columns
  const personAdvanceColumns: TableColumn<PersonAdvancePositionRow>[] = useMemo(
    () => [
      {
        key: 'name',
        label: 'Name',
        minWidthClass: 'min-w-[190px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">{row.name}</span>
        ),
        renderFooter: () => 'Total',
      },
      {
        key: 'advancePaid',
        label: 'Advance Paid (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[160px]',
        render: (row) => formatInr(row.advancePaid),
        renderFooter: () => formatInr(personAdvance.totals.advancePaid),
      },
      {
        key: 'advanceReturned',
        label: 'Advance Returned (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[180px]',
        render: (row) => formatInr(row.advanceReturned),
        renderFooter: () => formatInr(personAdvance.totals.advanceReturned),
      },
      {
        key: 'balanceAdvance',
        label: 'Balance Advance (Paid − Returned)',
        align: 'right',
        minWidthClass: 'min-w-[240px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {formatInr(row.balanceAdvance)}
          </span>
        ),
        renderFooter: () => formatInr(personAdvance.totals.balanceAdvance),
      },
      {
        key: 'cashWithdrawn',
        label: 'Cash Withdrawn (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[175px]',
        render: (row) => formatInr(row.cashWithdrawn),
        renderFooter: () => formatInr(personAdvance.totals.cashWithdrawn),
      },
    ],
    [personAdvance.totals]
  );

  // Tab 7A (Penalty Transactions)
  const filteredPenaltyRows = useMemo(() => {
    const q = penaltySearch.trim().toLowerCase();
    return PENALTY_CHARGE_TRANSACTIONS.filter((row) => {
      if (penaltyDateFilter !== 'all' && row.yearId !== penaltyDateFilter) {
        return false;
      }
      if (
        penaltySubHeadFilter !== 'all' &&
        row.subHead !== penaltySubHeadFilter
      ) {
        return false;
      }
      if (
        q &&
        !row.bankDescription.toLowerCase().includes(q) &&
        !row.subHead.toLowerCase().includes(q) &&
        !row.dateStr.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [penaltySearch, penaltyDateFilter, penaltySubHeadFilter]);

  const filteredPenaltyTotals = useMemo(
    () =>
      filteredPenaltyRows.reduce(
        (acc, r) => ({
          charged: acc.charged + r.charged,
          credited: acc.credited + r.credited,
          net: acc.net + r.net,
        }),
        { charged: 0, credited: 0, net: 0 }
      ),
    [filteredPenaltyRows]
  );

  const totalPenaltyPages = Math.max(
    1,
    Math.ceil(filteredPenaltyRows.length / TX_PAGE_SIZE)
  );
  const safePenaltyPage = Math.min(penaltyPage, totalPenaltyPages);
  const paginatedPenaltyRows = useMemo(
    () =>
      filteredPenaltyRows.slice(
        (safePenaltyPage - 1) * TX_PAGE_SIZE,
        safePenaltyPage * TX_PAGE_SIZE
      ),
    [filteredPenaltyRows, safePenaltyPage]
  );

  const penaltyTxColumns: TableColumn<PenaltyChargeTransaction>[] = useMemo(
    () => [
      {
        key: 'seq',
        label: '#',
        align: 'right',
        minWidthClass: 'w-[56px] min-w-[56px]',
        render: (row) => row.seq,
        renderFooter: () => 'Total',
      },
      {
        key: 'dateStr',
        label: 'Date',
        minWidthClass: 'min-w-[120px]',
        render: (row) => (
          <span className="text-[0.75rem] text-[#6d6d6d]">{row.dateStr}</span>
        ),
      },
      {
        key: 'bankDescription',
        label: 'Bank Description',
        minWidthClass: 'min-w-[260px]',
        allowWrap: true,
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {row.bankDescription}
          </span>
        ),
      },
      {
        key: 'subHead',
        label: 'Sub Head',
        minWidthClass: 'min-w-[190px]',
        allowWrap: true,
        render: (row) => row.subHead,
      },
      {
        key: 'charged',
        label: 'Charged / Paid (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[160px]',
        render: (row) => (row.charged === 0 ? '—' : formatInr(row.charged)),
        renderFooter: () => formatInr(filteredPenaltyTotals.charged),
      },
      {
        key: 'credited',
        label: 'Credited / Received (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[180px]',
        render: (row) => (row.credited === 0 ? '—' : formatInr(row.credited)),
        renderFooter: () => formatInr(filteredPenaltyTotals.credited),
      },
      {
        key: 'net',
        label: 'Net (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[120px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {formatInr(row.net)}
          </span>
        ),
        renderFooter: () => formatInr(filteredPenaltyTotals.net),
      },
    ],
    [filteredPenaltyTotals]
  );

  // Tab 7B (Penalty FY Summary)
  const penaltyFyColumns: TableColumn<PenaltyFySummaryRow>[] = useMemo(
    () => [
      {
        key: 'financialYear',
        label: 'Financial Year (April–March)',
        minWidthClass: 'min-w-[210px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {row.financialYear}
          </span>
        ),
        renderFooter: () => 'Total',
      },
      {
        key: 'entries',
        label: 'No. of Entries',
        align: 'right',
        minWidthClass: 'min-w-[130px]',
        render: (row) => row.entries,
        renderFooter: () => penaltyFy.totals.entries,
      },
      {
        key: 'charged',
        label: 'Charged (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[140px]',
        render: (row) => formatInr(row.charged),
        renderFooter: () => formatInr(penaltyFy.totals.charged),
      },
      {
        key: 'credited',
        label: 'Credited (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[140px]',
        render: (row) => formatInr(row.credited),
        renderFooter: () => formatInr(penaltyFy.totals.credited),
      },
      {
        key: 'net',
        label: 'Net (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[130px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {formatInr(row.net)}
          </span>
        ),
        renderFooter: () => formatInr(penaltyFy.totals.net),
      },
    ],
    [penaltyFy.totals]
  );

  return (
    <div className="flex w-full flex-col gap-[1.25rem]">
      {/* Page Heading + Subtitle + As-of Date */}
      <div className="flex flex-col gap-[0.25rem]">
        <h1 className="font-heading-display text-[1.375rem] font-bold leading-[1.75rem] tracking-[-0.015em] text-[#181818] sm:text-[1.5rem] sm:leading-[1.875rem]">
          Cash, Advance &amp; Penalty Charges Summary
        </h1>
        <p className="text-[0.875rem] font-normal leading-[1.25rem] text-[#6d6d6d]">
          Overview of cash deposits, withdrawals, advances, returns and penalty
          charges.
        </p>
        <p className="text-[0.75rem] font-normal leading-[1.125rem] text-[#6d6d6d]">
          As on 21 November 2026
        </p>
      </div>

      {/* Six Compact KPI Cards */}
      <div className="grid grid-cols-1 gap-[0.75rem] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className="flex flex-col justify-between gap-[0.375rem] rounded-[8px] border border-[#e8e8e8] bg-white px-[1rem] py-[0.875rem]"
          >
            <span className="text-[0.75rem] font-medium leading-[1rem] text-[#6d6d6d]">
              {card.label}
            </span>
            <span className="text-[1.25rem] font-bold leading-[1.625rem] tabular-nums text-[#181818]">
              {card.value}
            </span>
            <span className="text-[0.75rem] font-normal leading-[1rem] text-[#6d6d6d]">
              {card.subtext}
            </span>
          </div>
        ))}
      </div>

      {/* Seven Internal Tabs + Active Tab Content */}
      <div className="flex w-full flex-col gap-[1.125rem]">
        <div className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
          <UnderlineTabs
            tabs={BANK_SUMMARY_TABS}
            activeTab={activeTab}
            onChange={setActiveTab}
            ariaLabel="Cash, Advance and Penalty Charges sections"
            className="rounded-t-[8px] border-b-0 pt-[1.125rem]"
          />
        </div>

        {/* Tab 1: Head-wise Summary */}
        {activeTab === 'head-wise-summary' ? (
          <div
            id="panel-head-wise-summary"
            role="tabpanel"
            aria-labelledby="tab-head-wise-summary"
            className="w-full"
          >
            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                  Head-wise Summary
                </h2>
                <ExportMenuButton
                  onExportExcel={() =>
                    exportHeadWiseSummary(
                      'excel',
                      headWise.rows,
                      headWise.totals
                    )
                  }
                  onExportPdf={() =>
                    exportHeadWiseSummary('pdf', headWise.rows, headWise.totals)
                  }
                />
              </div>
              <div className="overflow-hidden rounded-b-[8px]">
                <ReportTable
                  columns={headWiseColumns}
                  rows={headWise.rows}
                  showFooter
                  embedded
                  tableAriaLabel="Head-wise Summary table"
                />
              </div>
            </section>
          </div>
        ) : null}

        {/* Tab 2: Person-wise Advance Position */}
        {activeTab === 'person-wise-advance-position' ? (
          <div
            id="panel-person-wise-advance-position"
            role="tabpanel"
            aria-labelledby="tab-person-wise-advance-position"
            className="w-full"
          >
            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                  Person-wise Advance Position
                </h2>
                <ExportMenuButton
                  onExportExcel={() =>
                    exportPersonAdvancePositions(
                      'excel',
                      personAdvance.rows,
                      personAdvance.totals
                    )
                  }
                  onExportPdf={() =>
                    exportPersonAdvancePositions(
                      'pdf',
                      personAdvance.rows,
                      personAdvance.totals
                    )
                  }
                />
              </div>
              <ReportTable
                columns={personAdvanceColumns}
                rows={personAdvance.rows}
                showFooter
                embedded
                tableAriaLabel="Person-wise Advance Position table"
              />
              <div className="rounded-b-[8px] border-t border-[#e8e8e8] bg-white px-[1.25rem] py-[0.75rem]">
                <p className="text-[0.75rem] font-normal leading-[1.125rem] text-[#6d6d6d]">
                  Balance Advance = Amount still to be accounted for by the
                  person through bills or return to bank. Cash withdrawn is
                  shown separately, as it is spent through the cash book.
                </p>
              </div>
            </section>
          </div>
        ) : null}

        {/* Tab 3: Cash Deposit */}
        {activeTab === 'cash-deposit' ? (
          <div
            id="panel-cash-deposit"
            role="tabpanel"
            aria-labelledby="tab-cash-deposit"
            className="w-full"
          >
            <LedgerTabSection
              title="Cash Deposit – Transaction Details"
              filenameSlug="cash-deposit-transactions"
              transactions={CASH_DEPOSIT_TRANSACTIONS}
              entityFilterAllLabel="All Agencies"
              searchPlaceholder="Search agency, ref or narration..."
              itemLabel="cash deposits"
            />
          </div>
        ) : null}

        {/* Tab 4: Cash Withdrawal */}
        {activeTab === 'cash-withdrawal' ? (
          <div
            id="panel-cash-withdrawal"
            role="tabpanel"
            aria-labelledby="tab-cash-withdrawal"
            className="w-full"
          >
            <LedgerTabSection
              title="Cash Withdrawal – Transaction Details"
              filenameSlug="cash-withdrawal-transactions"
              transactions={CASH_WITHDRAWAL_TRANSACTIONS}
              entityFilterAllLabel="All Agencies"
              searchPlaceholder="Search agency, ref or narration..."
              itemLabel="cash withdrawals"
            />
          </div>
        ) : null}

        {/* Tab 5: Advance Paid */}
        {activeTab === 'advance-paid' ? (
          <div
            id="panel-advance-paid"
            role="tabpanel"
            aria-labelledby="tab-advance-paid"
            className="w-full"
          >
            <LedgerTabSection
              title="Advance Paid – Transaction Details"
              filenameSlug="advance-paid-transactions"
              transactions={ADVANCE_PAID_TRANSACTIONS}
              entityFilterAllLabel="All Names"
              searchPlaceholder="Search name, ref or narration..."
              itemLabel="advance paid entries"
            />
          </div>
        ) : null}

        {/* Tab 6: Advance Return */}
        {activeTab === 'advance-return' ? (
          <div
            id="panel-advance-return"
            role="tabpanel"
            aria-labelledby="tab-advance-return"
            className="w-full"
          >
            <LedgerTabSection
              title="Advance Return – Transaction Details"
              filenameSlug="advance-return-transactions"
              transactions={ADVANCE_RETURN_TRANSACTIONS}
              entityFilterAllLabel="All Names"
              searchPlaceholder="Search name, ref or narration..."
              itemLabel="advance return entries"
            />
          </div>
        ) : null}

        {/* Tab 7: Penalty Charges (Transaction Details + Financial Year-wise) */}
        {activeTab === 'penalty-charges' ? (
          <div
            id="panel-penalty-charges"
            role="tabpanel"
            aria-labelledby="tab-penalty-charges"
            className="flex w-full flex-col gap-[1.125rem]"
          >
            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <div className="flex flex-1 flex-wrap items-center gap-[0.625rem]">
                  <div className="relative min-w-[210px] flex-1 sm:max-w-[260px]">
                    <Search
                      aria-hidden="true"
                      className="pointer-events-none absolute left-[0.75rem] top-1/2 size-[15px] -translate-y-1/2 text-[#6d6d6d]"
                    />
                    <input
                      type="text"
                      value={penaltySearch}
                      onChange={(e) => {
                        setPenaltySearch(e.target.value);
                        setPenaltyPage(1);
                      }}
                      placeholder="Search description or sub head..."
                      aria-label="Search penalty charges"
                      className="h-[38px] w-full rounded-[8px] border border-[#e8e8e8] bg-white pl-[2.25rem] pr-[0.75rem] text-[0.75rem] font-normal text-[#181818] placeholder:text-[#6d6d6d] focus:border-[#b23801] focus:outline-none"
                    />
                  </div>

                  <PeriodSelect
                    id="penalty-date-filter"
                    ariaLabel="Filter Penalty Charges by Date"
                    value={penaltyDateFilter}
                    options={BANK_TX_DATE_OPTIONS}
                    onChange={(val) => {
                      setPenaltyDateFilter(val);
                      setPenaltyPage(1);
                    }}
                    showCalendarIcon
                    className="w-full sm:w-[195px]"
                  />

                  <PeriodSelect
                    id="penalty-subhead-filter"
                    ariaLabel="Filter Penalty Charges by Sub Head"
                    value={penaltySubHeadFilter}
                    options={PENALTY_SUBHEAD_OPTIONS}
                    onChange={(val) => {
                      setPenaltySubHeadFilter(val);
                      setPenaltyPage(1);
                    }}
                    className="w-full sm:w-[225px]"
                  />
                </div>

                <ExportMenuButton
                  onExportExcel={() =>
                    exportPenaltyTransactions(
                      'excel',
                      filteredPenaltyRows,
                      filteredPenaltyTotals
                    )
                  }
                  onExportPdf={() =>
                    exportPenaltyTransactions(
                      'pdf',
                      filteredPenaltyRows,
                      filteredPenaltyTotals
                    )
                  }
                />
              </div>

              <ReportTable
                columns={penaltyTxColumns}
                rows={paginatedPenaltyRows}
                showFooter
                embedded
                emptyMessage="No matching penalty charge entries found"
                tableAriaLabel="Penalty Charges transaction details table"
              />

              <PaginationBar
                currentPage={safePenaltyPage}
                totalPages={totalPenaltyPages}
                totalItems={filteredPenaltyRows.length}
                pageSize={TX_PAGE_SIZE}
                itemLabel="entries"
                onPageChange={setPenaltyPage}
              />
            </section>

            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                  Penalty Charges – Financial Year-wise
                </h2>
                <ExportMenuButton
                  onExportExcel={() =>
                    exportPenaltyFySummary(
                      'excel',
                      penaltyFy.rows,
                      penaltyFy.totals
                    )
                  }
                  onExportPdf={() =>
                    exportPenaltyFySummary(
                      'pdf',
                      penaltyFy.rows,
                      penaltyFy.totals
                    )
                  }
                />
              </div>
              <div className="overflow-hidden rounded-b-[8px]">
                <ReportTable
                  columns={penaltyFyColumns}
                  rows={penaltyFy.rows}
                  showFooter
                  embedded
                  tableAriaLabel="Penalty Charges Financial Year-wise summary table"
                />
              </div>
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}
