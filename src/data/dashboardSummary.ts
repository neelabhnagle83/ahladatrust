import {
  CASH_DEPOSIT_TRANSACTIONS,
  CASH_WITHDRAWAL_TRANSACTIONS,
  ADVANCE_PAID_TRANSACTIONS,
  ADVANCE_RETURN_TRANSACTIONS,
  getBankTransactionKpis,
} from './bankTransactionSummary';
import { INITIAL_CALENDAR_EVENTS, type CalendarEventItem } from './calendarEvents';
import {
  SAMPLE_DONATION_RECORDS,
  getFinancialYearSummary,
} from './donationsByFinancialYear';
import { DONOR_TRANSACTIONS } from './donorsSummary';
import { SAMPLE_BUDGETS } from './financePeriods';
import { BANK_RECEIPT_TRANSACTIONS } from './receiptsSummary';

export type SixMonthPeriodId = 'jan-jun' | 'jul-dec';

export interface DashboardMonthlyPoint {
  month: string;
  tooltipLabel: string;
  bank: number;
  cash: number;
  total: number;
}

export interface DashboardBankTransactionRow {
  id: string;
  dateStr: string;
  particulars: string;
  type: 'Credit' | 'Debit';
  amount: number;
  timestamp: number;
}

export interface DashboardRecentReceiptRow {
  id: string;
  dateStr: string;
  from: string;
  amount: number;
  timestamp: number;
}

export interface DashboardOverviewData {
  totalDonations: number;
  donationsChangePercent: number;
  totalExpenses: number;
  expensesChangePercent: number;
  bankBalance: number;
  cashBalance: number;
  totalEvents: number;
  recentBankTransactions: DashboardBankTransactionRow[];
  recentReceipts: DashboardRecentReceiptRow[];
  upcomingEvents: CalendarEventItem[];
}

/**
 * Returns the 6-month Bank & Cash donation series for calendar year 2026
 * using actual donation records from SAMPLE_DONATION_RECORDS.
 * - Jan–Jun 2026 combines Jan–Mar from FY 2025–26 and Apr–Jun from FY 2026–27.
 * - Jul–Dec 2026 reads Jul–Dec from FY 2026–27.
 */
export function getDashboardMonthlyDonations(
  period: SixMonthPeriodId
): DashboardMonthlyPoint[] {
  const slots: {
    yearId: 'fy-2025-26' | 'fy-2026-27';
    monthIndex: number;
    shortMonth: string;
    fullLabel: string;
  }[] =
    period === 'jan-jun'
      ? [
          { yearId: 'fy-2025-26', monthIndex: 9, shortMonth: 'Jan', fullLabel: 'January 2026' },
          { yearId: 'fy-2025-26', monthIndex: 10, shortMonth: 'Feb', fullLabel: 'February 2026' },
          { yearId: 'fy-2025-26', monthIndex: 11, shortMonth: 'Mar', fullLabel: 'March 2026' },
          { yearId: 'fy-2026-27', monthIndex: 0, shortMonth: 'Apr', fullLabel: 'April 2026' },
          { yearId: 'fy-2026-27', monthIndex: 1, shortMonth: 'May', fullLabel: 'May 2026' },
          { yearId: 'fy-2026-27', monthIndex: 2, shortMonth: 'Jun', fullLabel: 'June 2026' },
        ]
      : [
          { yearId: 'fy-2026-27', monthIndex: 3, shortMonth: 'Jul', fullLabel: 'July 2026' },
          { yearId: 'fy-2026-27', monthIndex: 4, shortMonth: 'Aug', fullLabel: 'August 2026' },
          { yearId: 'fy-2026-27', monthIndex: 5, shortMonth: 'Sep', fullLabel: 'September 2026' },
          { yearId: 'fy-2026-27', monthIndex: 6, shortMonth: 'Oct', fullLabel: 'October 2026' },
          { yearId: 'fy-2026-27', monthIndex: 7, shortMonth: 'Nov', fullLabel: 'November 2026' },
          { yearId: 'fy-2026-27', monthIndex: 8, shortMonth: 'Dec', fullLabel: 'December 2026' },
        ];

  return slots.map((slot) => {
    const matching = SAMPLE_DONATION_RECORDS.filter(
      (r) => r.yearId === slot.yearId && r.monthIndex === slot.monthIndex
    );
    const bank = matching.reduce((sum, r) => sum + r.bank, 0);
    const cash = matching.reduce((sum, r) => sum + r.cash, 0);

    return {
      month: slot.shortMonth,
      tooltipLabel: slot.fullLabel,
      bank,
      cash,
      total: bank + cash,
    };
  });
}

export function getDashboardOverviewData(): DashboardOverviewData {
  const fySummary = getFinancialYearSummary();
  const bankKpis = getBankTransactionKpis();

  const totalDonations = fySummary.allYearsRow.total;

  // Compare FY 2025-26 vs FY 2024-25 from actual FY donation summary
  const fy2425 = fySummary.rows.find((r) => r.yearId === 'fy-2024-25')?.total ?? 0;
  const fy2526 = fySummary.rows.find((r) => r.yearId === 'fy-2025-26')?.total ?? 0;
  const donationsChangePercent =
    fy2425 > 0 ? Math.round(((fy2526 - fy2425) / fy2425) * 100) : 0;

  // Reconciled Expenses, Bank Balance, Cash Balance across actual app datasets:
  // Completed program budgets (periods 1-3) + outstanding advances + net bank penalty charges
  const completedProgramBudgets = SAMPLE_BUDGETS.slice(0, 3).reduce(
    (sum, row) => sum + row.total,
    0
  );
  const cashBookExpenses = bankKpis.totalCashWithdrawals;
  const bankDirectProgramExpenses = completedProgramBudgets - cashBookExpenses;
  const totalExpenses =
    completedProgramBudgets +
    bankKpis.outstandingAdvance +
    bankKpis.netPenaltyCharges;

  // Budget period growth: Oct 2024–Sep 2025 vs Since Inception–Sep 2024
  const prevBudget = SAMPLE_BUDGETS[0]?.total ?? 0;
  const currBudget = SAMPLE_BUDGETS[1]?.total ?? 0;
  const expensesChangePercent =
    prevBudget > 0 ? Math.round(((currBudget - prevBudget) / prevBudget) * 100) : 0;

  const bankBalance =
    fySummary.allYearsRow.bank +
    bankKpis.totalCashDeposits -
    bankKpis.totalCashWithdrawals -
    bankKpis.outstandingAdvance -
    bankKpis.netPenaltyCharges -
    bankDirectProgramExpenses;

  const cashBalance =
    fySummary.allYearsRow.cash +
    bankKpis.totalCashWithdrawals -
    bankKpis.totalCashDeposits -
    cashBookExpenses;

  // Combine latest actual bank transactions across Credit and Debit ledgers
  const combinedBankTxs: DashboardBankTransactionRow[] = [
    ...BANK_RECEIPT_TRANSACTIONS.map((tx) => ({
      id: tx.id,
      dateStr: tx.dateStr,
      particulars: `Receipt from ${tx.name}`,
      type: 'Credit' as const,
      amount: tx.amount,
      timestamp: tx.timestamp,
    })),
    ...CASH_DEPOSIT_TRANSACTIONS.map((tx) => ({
      id: tx.id,
      dateStr: tx.dateStr,
      particulars: `Cash Deposit (${tx.agencyOrName})`,
      type: 'Credit' as const,
      amount: tx.amount,
      timestamp: tx.timestamp,
    })),
    ...CASH_WITHDRAWAL_TRANSACTIONS.map((tx) => ({
      id: tx.id,
      dateStr: tx.dateStr,
      particulars: `Meals Cash Withdrawal`,
      type: 'Debit' as const,
      amount: tx.amount,
      timestamp: tx.timestamp,
    })),
    ...ADVANCE_PAID_TRANSACTIONS.map((tx) => ({
      id: tx.id,
      dateStr: tx.dateStr,
      particulars: `Advance Paid (${tx.agencyOrName})`,
      type: 'Debit' as const,
      amount: tx.amount,
      timestamp: tx.timestamp,
    })),
    ...ADVANCE_RETURN_TRANSACTIONS.map((tx) => ({
      id: tx.id,
      dateStr: tx.dateStr,
      particulars: `Advance Return (${tx.agencyOrName})`,
      type: 'Credit' as const,
      amount: tx.amount,
      timestamp: tx.timestamp,
    })),
  ];

  const sortedBankTxs = [...combinedBankTxs].sort(
    (a, b) => b.timestamp - a.timestamp || b.id.localeCompare(a.id)
  );
  const topCredits = sortedBankTxs.filter((t) => t.type === 'Credit').slice(0, 2);
  const topDebit = sortedBankTxs.filter((t) => t.type === 'Debit').slice(0, 1);
  const recentBankTransactions = [...topCredits, ...topDebit].sort(
    (a, b) => b.timestamp - a.timestamp || b.id.localeCompare(a.id)
  );

  // Latest 3 donor receipts from DONOR_TRANSACTIONS
  const recentReceipts: DashboardRecentReceiptRow[] = [...DONOR_TRANSACTIONS]
    .sort((a, b) => b.timestamp - a.timestamp || b.id.localeCompare(a.id))
    .slice(0, 3)
    .map((tx) => ({
      id: tx.id,
      dateStr: tx.dateStr,
      from: tx.donor,
      amount: tx.amount,
      timestamp: tx.timestamp,
    }));

  // Upcoming events relative to current date (17 Dec 2026)
  const upcomingEvents = [...INITIAL_CALENDAR_EVENTS]
    .filter((evt) => evt.dateIso >= '2026-12-17')
    .sort((a, b) => a.dateIso.localeCompare(b.dateIso))
    .slice(0, 3);

  return {
    totalDonations,
    donationsChangePercent,
    totalExpenses,
    expensesChangePercent,
    bankBalance,
    cashBalance,
    totalEvents: INITIAL_CALENDAR_EVENTS.length,
    recentBankTransactions,
    recentReceipts,
    upcomingEvents,
  };
}
