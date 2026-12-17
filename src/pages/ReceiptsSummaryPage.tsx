import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ExportMenuButton } from '../components/ExportMenuButton';
import { PeriodSelect } from '../components/PeriodSelect';
import {
  FyWiseStackedChart,
  PersonWiseFyGroupedChart,
  PersonWiseStackedChart,
  RoleWiseDonutChart,
} from '../components/ReceiptsSummaryCharts';
import { ReportTable, type TableColumn } from '../components/ReportTable';
import { UnderlineTabs } from '../components/UnderlineTabs';
import { formatInr } from '../data/financePeriods';
import {
  BANK_RECEIPT_TRANSACTIONS,
  CASH_RECEIPT_TRANSACTIONS,
  CASH_SUBHEAD_FILTER_OPTIONS,
  RECEIPT_DATE_FILTER_OPTIONS,
  RECEIPT_NAME_FILTER_OPTIONS,
  RECEIPT_ROLE_FILTER_OPTIONS,
  getFinancialYearReceipts,
  getPersonWiseFyReceipts,
  getPersonWiseReceipts,
  getReceiptsKpiSummary,
  getRoleWiseTotals,
  type BankReceiptTransaction,
  type CashReceiptTransaction,
  type FinancialYearReceiptRow,
  type PersonWiseFyRow,
  type PersonWiseReceiptRow,
  type RoleWiseTotalRow,
} from '../data/receiptsSummary';
import {
  exportBankReceipts,
  exportCashReceipts,
  exportFyWiseReceipts,
  exportPersonWiseFyReceipts,
  exportPersonWiseReceipts,
  exportRoleWiseTotals,
} from '../utils/exportReceiptsSummaryReports';

type ReceiptsTabId =
  | 'person-wise-receipts'
  | 'role-wise-total'
  | 'financial-year-wise'
  | 'financial-year-wise-person-wise'
  | 'bank-receipts'
  | 'cash-receipts';

const RECEIPTS_TABS: { id: ReceiptsTabId; label: string }[] = [
  { id: 'person-wise-receipts', label: 'Person-wise Receipts' },
  { id: 'role-wise-total', label: 'Role-wise Total' },
  { id: 'financial-year-wise', label: 'Financial Year-wise' },
  {
    id: 'financial-year-wise-person-wise',
    label: 'Financial Year-wise Person-wise',
  },
  { id: 'bank-receipts', label: 'Bank Receipts' },
  { id: 'cash-receipts', label: 'Cash Receipts' },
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

export function ReceiptsSummaryPage() {
  const [activeTab, setActiveTab] =
    useState<ReceiptsTabId>('person-wise-receipts');

  // Tab 5 (Bank Receipts) filters & pagination
  const [bankSearch, setBankSearch] = useState('');
  const [bankDateFilter, setBankDateFilter] = useState('all');
  const [bankRoleFilter, setBankRoleFilter] = useState('all');
  const [bankNameFilter, setBankNameFilter] = useState('all');
  const [bankPage, setBankPage] = useState(1);

  // Tab 6 (Cash Receipts) filters & pagination
  const [cashSearch, setCashSearch] = useState('');
  const [cashDateFilter, setCashDateFilter] = useState('all');
  const [cashRoleFilter, setCashRoleFilter] = useState('all');
  const [cashNameFilter, setCashNameFilter] = useState('all');
  const [cashSubHeadFilter, setCashSubHeadFilter] = useState('all');
  const [cashPage, setCashPage] = useState(1);

  const kpi = useMemo(() => getReceiptsKpiSummary(), []);
  const personWise = useMemo(() => getPersonWiseReceipts(), []);
  const roleWise = useMemo(() => getRoleWiseTotals(), []);
  const fyWise = useMemo(() => getFinancialYearReceipts(), []);
  const personFyWise = useMemo(() => getPersonWiseFyReceipts(), []);

  const kpiCards = useMemo(
    () => [
      {
        label: 'Total Receipts',
        value: `₹ ${formatInr(kpi.totalReceipts)}`,
        percent: kpi.trends.totalReceipts,
      },
      {
        label: 'Bank Receipts',
        value: `₹ ${formatInr(kpi.bankReceipts)}`,
        percent: kpi.trends.bankReceipts,
      },
      {
        label: 'Cash Receipts',
        value: `₹ ${formatInr(kpi.cashReceipts)}`,
        percent: kpi.trends.cashReceipts,
      },
      {
        label: 'Total Entries',
        value: String(kpi.totalEntries),
        percent: kpi.trends.totalEntries,
      },
      {
        label: 'People Contributed',
        value: String(kpi.peopleContributed),
        percent: kpi.trends.peopleContributed,
      },
    ],
    [kpi]
  );

  // Tab 1 Columns
  const personWiseColumns: TableColumn<PersonWiseReceiptRow>[] = useMemo(
    () => [
      {
        key: 'role',
        label: 'Role',
        minWidthClass: 'min-w-[145px]',
        render: (row) => (
          <span className="text-[0.75rem] font-medium text-[#6d6d6d]">
            {row.role}
          </span>
        ),
        renderFooter: () => 'Total',
      },
      {
        key: 'name',
        label: 'Name',
        minWidthClass: 'min-w-[170px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">{row.name}</span>
        ),
      },
      {
        key: 'bank',
        label: 'Bank (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[130px]',
        render: (row) => formatInr(row.bank),
        renderFooter: () => formatInr(personWise.totals.bank),
      },
      {
        key: 'cash',
        label: 'Cash (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[125px]',
        render: (row) => formatInr(row.cash),
        renderFooter: () => formatInr(personWise.totals.cash),
      },
      {
        key: 'totalReceived',
        label: 'Total Received (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[160px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {formatInr(row.totalReceived)}
          </span>
        ),
        renderFooter: () => formatInr(personWise.totals.totalReceived),
      },
      {
        key: 'entries',
        label: 'Entries',
        align: 'right',
        minWidthClass: 'min-w-[90px]',
        render: (row) => row.entries,
        renderFooter: () => personWise.totals.entries,
      },
      {
        key: 'firstDate',
        label: 'First Date',
        minWidthClass: 'min-w-[120px]',
        render: (row) => (
          <span className="text-[0.75rem] text-[#6d6d6d]">{row.firstDate}</span>
        ),
        renderFooter: () => '',
      },
      {
        key: 'lastDate',
        label: 'Last Date',
        minWidthClass: 'min-w-[120px]',
        render: (row) => (
          <span className="text-[0.75rem] text-[#6d6d6d]">{row.lastDate}</span>
        ),
        renderFooter: () => '',
      },
    ],
    [personWise.totals]
  );

  // Tab 2 Columns
  const roleWiseColumns: TableColumn<RoleWiseTotalRow>[] = useMemo(
    () => [
      {
        key: 'role',
        label: 'Role',
        minWidthClass: 'min-w-[155px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">{row.role}</span>
        ),
        renderFooter: () => 'Total',
      },
      {
        key: 'bank',
        label: 'Bank (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[130px]',
        render: (row) => formatInr(row.bank),
        renderFooter: () => formatInr(roleWise.total.bank),
      },
      {
        key: 'cash',
        label: 'Cash (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[120px]',
        render: (row) => formatInr(row.cash),
        renderFooter: () => formatInr(roleWise.total.cash),
      },
      {
        key: 'totalReceived',
        label: 'Total Received (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[155px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {formatInr(row.totalReceived)}
          </span>
        ),
        renderFooter: () => formatInr(roleWise.total.totalReceived),
      },
    ],
    [roleWise.total]
  );

  // Tab 3 Columns
  const fyWiseColumns: TableColumn<FinancialYearReceiptRow>[] = useMemo(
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
        renderFooter: () => 'Total',
      },
      {
        key: 'bank',
        label: 'Bank (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[140px]',
        render: (row) => formatInr(row.bank),
        renderFooter: () => formatInr(fyWise.total.bank),
      },
      {
        key: 'cash',
        label: 'Cash (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[140px]',
        render: (row) => formatInr(row.cash),
        renderFooter: () => formatInr(fyWise.total.cash),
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
        renderFooter: () => formatInr(fyWise.total.total),
      },
    ],
    [fyWise.total]
  );

  // Tab 4 Columns
  const personFyColumns: TableColumn<PersonWiseFyRow>[] = useMemo(
    () => [
      {
        key: 'role',
        label: 'Role',
        minWidthClass: 'min-w-[145px]',
        render: (row) => (
          <span className="text-[0.75rem] font-medium text-[#6d6d6d]">
            {row.role}
          </span>
        ),
        renderFooter: () => 'Total',
      },
      {
        key: 'name',
        label: 'Name',
        minWidthClass: 'min-w-[165px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">{row.name}</span>
        ),
      },
      {
        key: 'fy2023_24',
        label: '2023–24',
        align: 'right',
        minWidthClass: 'min-w-[120px]',
        render: (row) =>
          row.fy2023_24 === 0 ? '—' : formatInr(row.fy2023_24),
        renderFooter: () => formatInr(personFyWise.totals.fy2023_24),
      },
      {
        key: 'fy2024_25',
        label: '2024–25',
        align: 'right',
        minWidthClass: 'min-w-[120px]',
        render: (row) =>
          row.fy2024_25 === 0 ? '—' : formatInr(row.fy2024_25),
        renderFooter: () => formatInr(personFyWise.totals.fy2024_25),
      },
      {
        key: 'fy2025_26',
        label: '2025–26',
        align: 'right',
        minWidthClass: 'min-w-[120px]',
        render: (row) =>
          row.fy2025_26 === 0 ? '—' : formatInr(row.fy2025_26),
        renderFooter: () => formatInr(personFyWise.totals.fy2025_26),
      },
      {
        key: 'fy2026_27',
        label: '2026–27',
        align: 'right',
        minWidthClass: 'min-w-[120px]',
        render: (row) =>
          row.fy2026_27 === 0 ? '—' : formatInr(row.fy2026_27),
        renderFooter: () => formatInr(personFyWise.totals.fy2026_27),
      },
      {
        key: 'total',
        label: 'Total',
        align: 'right',
        minWidthClass: 'min-w-[140px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {formatInr(row.total)}
          </span>
        ),
        renderFooter: () => formatInr(personFyWise.totals.total),
      },
    ],
    [personFyWise.totals]
  );

  // Tab 5 (Bank Receipts) filtering, pagination & columns
  const filteredBankRows = useMemo(() => {
    const q = bankSearch.trim().toLowerCase();
    return BANK_RECEIPT_TRANSACTIONS.filter((row) => {
      if (bankDateFilter !== 'all' && row.yearId !== bankDateFilter) {
        return false;
      }
      if (bankRoleFilter !== 'all' && row.role !== bankRoleFilter) {
        return false;
      }
      if (bankNameFilter !== 'all' && row.name !== bankNameFilter) {
        return false;
      }
      if (
        q &&
        !row.name.toLowerCase().includes(q) &&
        !row.refChequeNo.toLowerCase().includes(q) &&
        !row.dateStr.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [bankSearch, bankDateFilter, bankRoleFilter, bankNameFilter]);

  const filteredBankTotal = useMemo(
    () => filteredBankRows.reduce((s, r) => s + r.amount, 0),
    [filteredBankRows]
  );

  const totalBankPages = Math.max(
    1,
    Math.ceil(filteredBankRows.length / TX_PAGE_SIZE)
  );
  const safeBankPage = Math.min(bankPage, totalBankPages);
  const paginatedBankRows = useMemo(
    () =>
      filteredBankRows.slice(
        (safeBankPage - 1) * TX_PAGE_SIZE,
        safeBankPage * TX_PAGE_SIZE
      ),
    [filteredBankRows, safeBankPage]
  );

  const bankColumns: TableColumn<BankReceiptTransaction>[] = useMemo(
    () => [
      {
        key: 'seq',
        label: '#',
        align: 'right',
        minWidthClass: 'w-[60px] min-w-[60px]',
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
        key: 'role',
        label: 'Role',
        minWidthClass: 'min-w-[140px]',
        render: (row) => (
          <span className="text-[0.75rem] font-medium text-[#6d6d6d]">
            {row.role}
          </span>
        ),
      },
      {
        key: 'name',
        label: 'Name',
        minWidthClass: 'min-w-[160px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">{row.name}</span>
        ),
      },
      {
        key: 'refChequeNo',
        label: 'Ref / Cheque No.',
        minWidthClass: 'min-w-[300px]',
        allowWrap: true,
        render: (row) => row.refChequeNo,
      },
      {
        key: 'amount',
        label: 'Amount (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[135px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {formatInr(row.amount)}
          </span>
        ),
        renderFooter: () => formatInr(filteredBankTotal),
      },
    ],
    [filteredBankTotal]
  );

  // Tab 6 (Cash Receipts) filtering, pagination & columns
  const filteredCashRows = useMemo(() => {
    const q = cashSearch.trim().toLowerCase();
    return CASH_RECEIPT_TRANSACTIONS.filter((row) => {
      if (cashDateFilter !== 'all' && row.yearId !== cashDateFilter) {
        return false;
      }
      if (cashRoleFilter !== 'all' && row.role !== cashRoleFilter) {
        return false;
      }
      if (cashNameFilter !== 'all' && row.name !== cashNameFilter) {
        return false;
      }
      if (cashSubHeadFilter !== 'all' && row.subHead !== cashSubHeadFilter) {
        return false;
      }
      if (
        q &&
        !row.name.toLowerCase().includes(q) &&
        !row.subHead.toLowerCase().includes(q) &&
        !row.receivedThrough.toLowerCase().includes(q) &&
        !row.dateStr.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [
    cashSearch,
    cashDateFilter,
    cashRoleFilter,
    cashNameFilter,
    cashSubHeadFilter,
  ]);

  const filteredCashTotal = useMemo(
    () => filteredCashRows.reduce((s, r) => s + r.amount, 0),
    [filteredCashRows]
  );

  const totalCashPages = Math.max(
    1,
    Math.ceil(filteredCashRows.length / TX_PAGE_SIZE)
  );
  const safeCashPage = Math.min(cashPage, totalCashPages);
  const paginatedCashRows = useMemo(
    () =>
      filteredCashRows.slice(
        (safeCashPage - 1) * TX_PAGE_SIZE,
        safeCashPage * TX_PAGE_SIZE
      ),
    [filteredCashRows, safeCashPage]
  );

  const cashColumns: TableColumn<CashReceiptTransaction>[] = useMemo(
    () => [
      {
        key: 'seq',
        label: '#',
        align: 'right',
        minWidthClass: 'w-[60px] min-w-[60px]',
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
        key: 'role',
        label: 'Role',
        minWidthClass: 'min-w-[140px]',
        render: (row) => (
          <span className="text-[0.75rem] font-medium text-[#6d6d6d]">
            {row.role}
          </span>
        ),
      },
      {
        key: 'name',
        label: 'Name (Received From)',
        minWidthClass: 'min-w-[180px]',
        allowWrap: true,
        render: (row) => (
          <span className="font-semibold text-[#181818]">{row.name}</span>
        ),
      },
      {
        key: 'subHead',
        label: 'Sub Head',
        minWidthClass: 'min-w-[210px]',
        allowWrap: true,
        render: (row) => row.subHead,
      },
      {
        key: 'receivedThrough',
        label: 'Received Through',
        minWidthClass: 'min-w-[180px]',
        allowWrap: true,
        render: (row) => row.receivedThrough,
      },
      {
        key: 'amount',
        label: 'Amount (Rs.)',
        align: 'right',
        minWidthClass: 'min-w-[135px]',
        render: (row) => (
          <span className="font-semibold text-[#181818]">
            {formatInr(row.amount)}
          </span>
        ),
        renderFooter: () => formatInr(filteredCashTotal),
      },
    ],
    [filteredCashTotal]
  );

  return (
    <div className="flex w-full flex-col gap-[1.25rem]">
      {/* Page Heading + Subtitle + As-of Date */}
      <div className="flex flex-col gap-[0.25rem]">
        <h1 className="font-heading-display text-[1.375rem] font-bold leading-[1.75rem] tracking-[-0.015em] text-[#181818] sm:text-[1.5rem] sm:leading-[1.875rem]">
          Founders &amp; Managing Trustees – Receipts Summary
        </h1>
        <p className="text-[0.875rem] font-normal leading-[1.25rem] text-[#6d6d6d]">
          Consolidated record of receipts received through bank and cash
          contributions.
        </p>
        <p className="text-[0.75rem] font-normal leading-[1.125rem] text-[#6d6d6d]">
          As on 21 November 2026
        </p>
      </div>

      {/* Five Compact KPI Cards */}
      <div className="grid grid-cols-1 gap-[0.75rem] sm:grid-cols-2 lg:grid-cols-5">
        {kpiCards.map((card) => {
          const isNegative = card.percent < 0;
          const percentText = isNegative
            ? `${card.percent}%`
            : `+${card.percent}%`;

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
                <span className="text-[#6d6d6d]">from last month</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Six Horizontal Internal Tabs + Active Tab Content */}
      <div className="flex w-full flex-col gap-[1.125rem]">
        <div className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
          <UnderlineTabs
            tabs={RECEIPTS_TABS}
            activeTab={activeTab}
            onChange={setActiveTab}
            ariaLabel="Receipts Summary sections"
            className="rounded-t-[8px] border-b-0 pt-[1.125rem]"
          />
        </div>

        {/* Tab 1: Person-wise Receipts (Table + Stacked Bar Chart) */}
        {activeTab === 'person-wise-receipts' ? (
          <div
            id="panel-person-wise-receipts"
            role="tabpanel"
            aria-labelledby="tab-person-wise-receipts"
            className="flex w-full flex-col gap-[1.125rem]"
          >
            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                  Person-wise Receipts
                </h2>
                <ExportMenuButton
                  onExportExcel={() =>
                    exportPersonWiseReceipts(
                      'excel',
                      personWise.rows,
                      personWise.totals
                    )
                  }
                  onExportPdf={() =>
                    exportPersonWiseReceipts(
                      'pdf',
                      personWise.rows,
                      personWise.totals
                    )
                  }
                />
              </div>
              <div className="overflow-hidden rounded-b-[8px]">
                <ReportTable
                  columns={personWiseColumns}
                  rows={personWise.rows}
                  showFooter
                  embedded
                  tableAriaLabel="Person-wise Receipts table"
                />
              </div>
            </section>

            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                  Bank &amp; Cash Receipts by Person
                </h2>
                <ExportMenuButton
                  onExportExcel={() =>
                    exportPersonWiseReceipts(
                      'excel',
                      personWise.rows,
                      personWise.totals
                    )
                  }
                  onExportPdf={() =>
                    exportPersonWiseReceipts(
                      'pdf',
                      personWise.rows,
                      personWise.totals
                    )
                  }
                />
              </div>
              <div className="px-[1.25rem] py-[1.125rem]">
                <PersonWiseStackedChart rows={personWise.rows} />
              </div>
            </section>
          </div>
        ) : null}

        {/* Tab 2: Role-wise Total (Table + Donut Chart) */}
        {activeTab === 'role-wise-total' ? (
          <div
            id="panel-role-wise-total"
            role="tabpanel"
            aria-labelledby="tab-role-wise-total"
            className="grid w-full grid-cols-1 gap-[1.125rem] lg:grid-cols-12"
          >
            <section className="rounded-[8px] border border-[#e8e8e8] bg-white lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                  Role-wise Total
                </h2>
                <ExportMenuButton
                  onExportExcel={() =>
                    exportRoleWiseTotals('excel', roleWise.rows, roleWise.total)
                  }
                  onExportPdf={() =>
                    exportRoleWiseTotals('pdf', roleWise.rows, roleWise.total)
                  }
                />
              </div>
              <div className="overflow-hidden rounded-b-[8px]">
                <ReportTable
                  columns={roleWiseColumns}
                  rows={roleWise.rows}
                  showFooter
                  embedded
                  tableAriaLabel="Role-wise Total table"
                />
              </div>
            </section>

            <section className="rounded-[8px] border border-[#e8e8e8] bg-white lg:col-span-5">
              <div className="flex items-center justify-between border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                  Distribution by Role
                </h2>
              </div>
              <div className="px-[1.25rem] py-[1.125rem]">
                <RoleWiseDonutChart
                  rows={roleWise.rows}
                  overallTotal={roleWise.total.totalReceived}
                />
              </div>
            </section>
          </div>
        ) : null}

        {/* Tab 3: Financial Year-wise (Table + Stacked Bar Chart) */}
        {activeTab === 'financial-year-wise' ? (
          <div
            id="panel-financial-year-wise"
            role="tabpanel"
            aria-labelledby="tab-financial-year-wise"
            className="flex w-full flex-col gap-[1.125rem]"
          >
            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                  Financial Year-wise Receipts
                </h2>
                <ExportMenuButton
                  onExportExcel={() =>
                    exportFyWiseReceipts('excel', fyWise.rows, fyWise.total)
                  }
                  onExportPdf={() =>
                    exportFyWiseReceipts('pdf', fyWise.rows, fyWise.total)
                  }
                />
              </div>
              <div className="overflow-hidden rounded-b-[8px]">
                <ReportTable
                  columns={fyWiseColumns}
                  rows={fyWise.rows}
                  showFooter
                  embedded
                  tableAriaLabel="Financial Year-wise Receipts table"
                />
              </div>
            </section>

            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                  Bank &amp; Cash Receipts by Financial Year
                </h2>
                <ExportMenuButton
                  onExportExcel={() =>
                    exportFyWiseReceipts('excel', fyWise.rows, fyWise.total)
                  }
                  onExportPdf={() =>
                    exportFyWiseReceipts('pdf', fyWise.rows, fyWise.total)
                  }
                />
              </div>
              <div className="px-[1.25rem] py-[1.125rem]">
                <FyWiseStackedChart rows={fyWise.rows} />
              </div>
            </section>
          </div>
        ) : null}

        {/* Tab 4: Financial Year-wise Person-wise (Table + Grouped Bar Chart) */}
        {activeTab === 'financial-year-wise-person-wise' ? (
          <div
            id="panel-financial-year-wise-person-wise"
            role="tabpanel"
            aria-labelledby="tab-financial-year-wise-person-wise"
            className="flex w-full flex-col gap-[1.125rem]"
          >
            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                  Financial Year-wise Person-wise
                </h2>
                <ExportMenuButton
                  onExportExcel={() =>
                    exportPersonWiseFyReceipts(
                      'excel',
                      personFyWise.rows,
                      personFyWise.totals
                    )
                  }
                  onExportPdf={() =>
                    exportPersonWiseFyReceipts(
                      'pdf',
                      personFyWise.rows,
                      personFyWise.totals
                    )
                  }
                />
              </div>
              <div className="overflow-hidden rounded-b-[8px]">
                <ReportTable
                  columns={personFyColumns}
                  rows={personFyWise.rows}
                  showFooter
                  embedded
                  tableAriaLabel="Financial Year-wise Person-wise table"
                />
              </div>
            </section>

            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <h2 className="font-heading-display text-[1.125rem] font-semibold leading-[1.5rem] tracking-[-0.01em] text-[#181818]">
                  Person-wise Contributions Across Financial Years
                </h2>
                <ExportMenuButton
                  onExportExcel={() =>
                    exportPersonWiseFyReceipts(
                      'excel',
                      personFyWise.rows,
                      personFyWise.totals
                    )
                  }
                  onExportPdf={() =>
                    exportPersonWiseFyReceipts(
                      'pdf',
                      personFyWise.rows,
                      personFyWise.totals
                    )
                  }
                />
              </div>
              <div className="px-[1.25rem] py-[1.125rem]">
                <PersonWiseFyGroupedChart data={personFyWise.chartData} />
              </div>
            </section>
          </div>
        ) : null}

        {/* Tab 5: Bank Receipts (Full-width Transaction Table) */}
        {activeTab === 'bank-receipts' ? (
          <div
            id="panel-bank-receipts"
            role="tabpanel"
            aria-labelledby="tab-bank-receipts"
            className="w-full"
          >
            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <div className="flex flex-1 flex-wrap items-center gap-[0.625rem]">
                  <div className="relative min-w-[200px] flex-1 sm:max-w-[250px]">
                    <Search
                      aria-hidden="true"
                      className="pointer-events-none absolute left-[0.75rem] top-1/2 size-[15px] -translate-y-1/2 text-[#6d6d6d]"
                    />
                    <input
                      type="text"
                      value={bankSearch}
                      onChange={(e) => {
                        setBankSearch(e.target.value);
                        setBankPage(1);
                      }}
                      placeholder="Search name, ref or cheque..."
                      aria-label="Search bank receipts"
                      className="h-[38px] w-full rounded-[8px] border border-[#e8e8e8] bg-white pl-[2.25rem] pr-[0.75rem] text-[0.75rem] font-normal text-[#181818] placeholder:text-[#6d6d6d] focus:border-[#b23801] focus:outline-none"
                    />
                  </div>

                  <PeriodSelect
                    id="bank-date-filter"
                    ariaLabel="Filter Bank Receipts by Financial Year"
                    value={bankDateFilter}
                    options={RECEIPT_DATE_FILTER_OPTIONS}
                    onChange={(val) => {
                      setBankDateFilter(val);
                      setBankPage(1);
                    }}
                    showCalendarIcon
                    className="w-full sm:w-[195px]"
                  />

                  <PeriodSelect
                    id="bank-role-filter"
                    ariaLabel="Filter Bank Receipts by Role"
                    value={bankRoleFilter}
                    options={RECEIPT_ROLE_FILTER_OPTIONS}
                    onChange={(val) => {
                      setBankRoleFilter(val);
                      setBankPage(1);
                    }}
                    className="w-full sm:w-[175px]"
                  />

                  <PeriodSelect
                    id="bank-name-filter"
                    ariaLabel="Filter Bank Receipts by Name"
                    value={bankNameFilter}
                    options={RECEIPT_NAME_FILTER_OPTIONS}
                    onChange={(val) => {
                      setBankNameFilter(val);
                      setBankPage(1);
                    }}
                    className="w-full sm:w-[185px]"
                  />
                </div>

                <ExportMenuButton
                  onExportExcel={() =>
                    exportBankReceipts(
                      'excel',
                      filteredBankRows,
                      filteredBankTotal
                    )
                  }
                  onExportPdf={() =>
                    exportBankReceipts(
                      'pdf',
                      filteredBankRows,
                      filteredBankTotal
                    )
                  }
                />
              </div>

              <ReportTable
                columns={bankColumns}
                rows={paginatedBankRows}
                showFooter
                embedded
                emptyMessage="No matching bank receipts found"
                tableAriaLabel="Bank Receipts transaction table"
              />

              <PaginationBar
                currentPage={safeBankPage}
                totalPages={totalBankPages}
                totalItems={filteredBankRows.length}
                pageSize={TX_PAGE_SIZE}
                itemLabel="bank receipts"
                onPageChange={setBankPage}
              />
            </section>
          </div>
        ) : null}

        {/* Tab 6: Cash Receipts (Full-width Transaction Table) */}
        {activeTab === 'cash-receipts' ? (
          <div
            id="panel-cash-receipts"
            role="tabpanel"
            aria-labelledby="tab-cash-receipts"
            className="w-full"
          >
            <section className="w-full rounded-[8px] border border-[#e8e8e8] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-b border-[#e8e8e8] px-[1.25rem] py-[1rem]">
                <div className="flex flex-1 flex-wrap items-center gap-[0.625rem]">
                  <div className="relative min-w-[200px] flex-1 sm:max-w-[230px]">
                    <Search
                      aria-hidden="true"
                      className="pointer-events-none absolute left-[0.75rem] top-1/2 size-[15px] -translate-y-1/2 text-[#6d6d6d]"
                    />
                    <input
                      type="text"
                      value={cashSearch}
                      onChange={(e) => {
                        setCashSearch(e.target.value);
                        setCashPage(1);
                      }}
                      placeholder="Search name, sub head..."
                      aria-label="Search cash receipts"
                      className="h-[38px] w-full rounded-[8px] border border-[#e8e8e8] bg-white pl-[2.25rem] pr-[0.75rem] text-[0.75rem] font-normal text-[#181818] placeholder:text-[#6d6d6d] focus:border-[#b23801] focus:outline-none"
                    />
                  </div>

                  <PeriodSelect
                    id="cash-date-filter"
                    ariaLabel="Filter Cash Receipts by Financial Year"
                    value={cashDateFilter}
                    options={RECEIPT_DATE_FILTER_OPTIONS}
                    onChange={(val) => {
                      setCashDateFilter(val);
                      setCashPage(1);
                    }}
                    showCalendarIcon
                    className="w-full sm:w-[190px]"
                  />

                  <PeriodSelect
                    id="cash-role-filter"
                    ariaLabel="Filter Cash Receipts by Role"
                    value={cashRoleFilter}
                    options={RECEIPT_ROLE_FILTER_OPTIONS}
                    onChange={(val) => {
                      setCashRoleFilter(val);
                      setCashPage(1);
                    }}
                    className="w-full sm:w-[165px]"
                  />

                  <PeriodSelect
                    id="cash-name-filter"
                    ariaLabel="Filter Cash Receipts by Name"
                    value={cashNameFilter}
                    options={RECEIPT_NAME_FILTER_OPTIONS}
                    onChange={(val) => {
                      setCashNameFilter(val);
                      setCashPage(1);
                    }}
                    className="w-full sm:w-[175px]"
                  />

                  <PeriodSelect
                    id="cash-subhead-filter"
                    ariaLabel="Filter Cash Receipts by Sub Head"
                    value={cashSubHeadFilter}
                    options={CASH_SUBHEAD_FILTER_OPTIONS}
                    onChange={(val) => {
                      setCashSubHeadFilter(val);
                      setCashPage(1);
                    }}
                    className="w-full sm:w-[220px]"
                  />
                </div>

                <ExportMenuButton
                  onExportExcel={() =>
                    exportCashReceipts(
                      'excel',
                      filteredCashRows,
                      filteredCashTotal
                    )
                  }
                  onExportPdf={() =>
                    exportCashReceipts(
                      'pdf',
                      filteredCashRows,
                      filteredCashTotal
                    )
                  }
                />
              </div>

              <ReportTable
                columns={cashColumns}
                rows={paginatedCashRows}
                showFooter
                embedded
                emptyMessage="No matching cash receipts found"
                tableAriaLabel="Cash Receipts transaction table"
              />

              <PaginationBar
                currentPage={safeCashPage}
                totalPages={totalCashPages}
                totalItems={filteredCashRows.length}
                pageSize={TX_PAGE_SIZE}
                itemLabel="cash receipts"
                onPageChange={setCashPage}
              />
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}
