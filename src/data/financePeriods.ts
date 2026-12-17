export type FinanceSubtabId =
  | 'contribution-planning'
  | 'donations-by-financial-year'
  | 'donors-summary'
  | 'receipts-summary'
  | 'bank-transaction-summary';

export type SidebarSectionId =
  | 'dashboard'
  | 'content-edit'
  | 'financial-records'
  | 'meal-management'
  | 'calendar'
  | FinanceSubtabId;

export type ContributionPlanningTabId =
  | 'budget-by-period'
  | 'members-contribution-shares'
  | 'receipts-by-period'
  | 'contribution-plan'
  | 'position-as-on-today';

export interface PeriodOption {
  id: string;
  label: string;
  from?: string;
  to?: string;
}

export interface FinanceSubtabMeta {
  id: FinanceSubtabId;
  label: string;
  description: string;
}

export const FINANCE_SUBTABS: FinanceSubtabMeta[] = [
  {
    id: 'contribution-planning',
    label: 'Contribution Planning',
    description:
      'Founders & Managing Trustees contribution budgets, shares, receipts, plans, and balances.',
  },
  {
    id: 'donations-by-financial-year',
    label: 'Donations by Financial Year',
    description: 'Awaiting reference screenshots and report specifications.',
  },
  {
    id: 'donors-summary',
    label: 'Donors Summary',
    description: 'Awaiting reference screenshots and report specifications.',
  },
  {
    id: 'receipts-summary',
    label: 'Receipts Summary',
    description: 'Awaiting reference screenshots and report specifications.',
  },
  {
    id: 'bank-transaction-summary',
    label: 'Bank Transaction Summary',
    description: 'Awaiting reference screenshots and report specifications.',
  },
];

export const CONTRIBUTION_PLANNING_TABS: {
  id: ContributionPlanningTabId;
  label: string;
}[] = [
  { id: 'budget-by-period', label: 'Budget by Period' },
  { id: 'members-contribution-shares', label: 'Members & Contribution Shares' },
  { id: 'receipts-by-period', label: 'Receipts by Period' },
  { id: 'contribution-plan', label: 'Contribution Plan' },
  { id: 'position-as-on-today', label: 'Position as on Today' },
];

export const REPORTING_PERIODS: PeriodOption[] = [
  {
    id: 'inception-to-sep-2024',
    label: 'Since Inception to September 2024',
    from: '01-Dec-2023',
    to: '30-Sep-2024',
  },
  {
    id: 'oct-2024-to-sep-2025',
    label: '1 October 2024 to 30 September 2025',
    from: '01-Oct-2024',
    to: '30-Sep-2025',
  },
  {
    id: 'oct-2025-to-apr-2026',
    label: '1 October 2025 to 15 April 2026',
    from: '01-Oct-2025',
    to: '15-Apr-2026',
  },
  {
    id: 'apr-2026-to-mar-2027',
    label: '16 April 2026 to 31 March 2027',
    from: '16-Apr-2026',
    to: '31-Mar-2027',
  },
  {
    id: 'apr-2027-to-mar-2028',
    label: '1 April 2027 to 31 March 2028',
    from: '01-Apr-2027',
    to: '31-Mar-2028',
  },
];

export const BUDGET_PERIOD_OPTIONS: PeriodOption[] = [
  { id: 'all-periods', label: 'All Periods' },
  ...REPORTING_PERIODS,
];

export const CONTRIBUTION_PLAN_PERIODS: PeriodOption[] = [
  {
    id: 'inception-to-sep-2024',
    label: 'Since Inception to September 2024 (01-Dec-2023 to 30-Sep-2024)',
    from: '01-Dec-2023',
    to: '30-Sep-2024',
  },
  {
    id: 'oct-2024-to-sep-2025',
    label: '1 October 2024 to 30 September 2025 (01-Oct-2024 to 30-Sep-2025)',
    from: '01-Oct-2024',
    to: '30-Sep-2025',
  },
  {
    id: 'oct-2025-to-apr-2026',
    label: '1 October 2025 to 15 April 2026 (01-Oct-2025 to 15-Apr-2026)',
    from: '01-Oct-2025',
    to: '15-Apr-2026',
  },
  {
    id: 'apr-2026-to-mar-2027',
    label: '16 April 2026 to 31 March 2027 (16-Apr-2026 to 31-Mar-2027)',
    from: '16-Apr-2026',
    to: '31-Mar-2027',
  },
  {
    id: 'apr-2027-to-mar-2028',
    label: '1 April 2027 to 31 March 2028 (01-Apr-2027 to 31-Mar-2028)',
    from: '01-Apr-2027',
    to: '31-Mar-2028',
  },
];

// ---------------------------------------------------------------------------
// Illustrative Sample Data (fictional names & amounts; internally consistent)
// ---------------------------------------------------------------------------

export interface BudgetRow {
  periodId: string;
  period: string;
  from: string;
  to: string;
  capitalExpenditure: number;
  mealsDistribution: number;
  total: number;
}

export interface SampleMember {
  id: string;
  role: string;
  name: string;
  bankStatementName: string;
  shareUnits: number;
  shareFraction: number;
  shareLabel: string;
}

export interface ReceiptRow {
  memberId: string;
  role: string;
  name: string;
  bank: number;
  cash: number;
  total: number;
}

export interface ContributionPlanRow {
  memberId: string;
  role: string;
  name: string;
  share: string;
  previousBalance: number;
  capitalExpenditureShare: number;
  mealsDistributionShare: number;
  totalToBeContributed: number;
  contributed: number;
  balance: number;
  adjustedBetweenMembers: number;
  finalBalanceCarriedForward: number;
}

export interface PositionRow {
  memberId: string;
  role: string;
  name: string;
  shareOfBudgets: number;
  contributed: number;
  adjustedBetweenMembers: number;
  balanceToBeContributed: number;
}

export const SAMPLE_MEMBERS: SampleMember[] = [
  {
    id: 'member-1',
    role: 'Founder Trustee',
    name: 'Arjun Rao',
    bankStatementName: 'ARJUN RAO K',
    shareUnits: 3,
    shareFraction: 0.3,
    shareLabel: '30.00%',
  },
  {
    id: 'member-2',
    role: 'Founder Trustee',
    name: 'Meera Nair',
    bankStatementName: 'MEERA S NAIR',
    shareUnits: 3,
    shareFraction: 0.3,
    shareLabel: '30.00%',
  },
  {
    id: 'member-3',
    role: 'Managing Trustee',
    name: 'Vikram Kulkarni',
    bankStatementName: 'VIKRAM D KULKARNI',
    shareUnits: 2,
    shareFraction: 0.2,
    shareLabel: '20.00%',
  },
  {
    id: 'member-4',
    role: 'Managing Trustee',
    name: 'Ananya Deshmukh',
    bankStatementName: 'ANANYA P DESHMUKH',
    shareUnits: 1,
    shareFraction: 0.1,
    shareLabel: '10.00%',
  },
  {
    id: 'member-5',
    role: 'Managing Trustee',
    name: 'Rohan Verma',
    bankStatementName: 'ROHAN M VERMA',
    shareUnits: 1,
    shareFraction: 0.1,
    shareLabel: '10.00%',
  },
];

export const SAMPLE_BUDGETS: BudgetRow[] = [
  {
    periodId: 'inception-to-sep-2024',
    period: 'Since Inception to September 2024',
    from: '01-Dec-2023',
    to: '30-Sep-2024',
    capitalExpenditure: 600000,
    mealsDistribution: 400000,
    total: 1000000,
  },
  {
    periodId: 'oct-2024-to-sep-2025',
    period: '1 October 2024 to 30 September 2025',
    from: '01-Oct-2024',
    to: '30-Sep-2025',
    capitalExpenditure: 500000,
    mealsDistribution: 700000,
    total: 1200000,
  },
  {
    periodId: 'oct-2025-to-apr-2026',
    period: '1 October 2025 to 15 April 2026',
    from: '01-Oct-2025',
    to: '15-Apr-2026',
    capitalExpenditure: 300000,
    mealsDistribution: 500000,
    total: 800000,
  },
  {
    periodId: 'apr-2026-to-mar-2027',
    period: '16 April 2026 to 31 March 2027',
    from: '16-Apr-2026',
    to: '31-Mar-2027',
    capitalExpenditure: 400000,
    mealsDistribution: 800000,
    total: 1200000,
  },
  {
    periodId: 'apr-2027-to-mar-2028',
    period: '1 April 2027 to 31 March 2028',
    from: '01-Apr-2027',
    to: '31-Mar-2028',
    capitalExpenditure: 250000,
    mealsDistribution: 950000,
    total: 1200000,
  },
];

const RECEIPTS_INPUT_BY_PERIOD: Record<
  string,
  Record<string, { bank: number; cash: number }>
> = {
  'inception-to-sep-2024': {
    'member-1': { bank: 270000, cash: 50000 },
    'member-2': { bank: 260000, cash: 40000 },
    'member-3': { bank: 160000, cash: 20000 },
    'member-4': { bank: 85000, cash: 15000 },
    'member-5': { bank: 80000, cash: 10000 },
  },
  'oct-2024-to-sep-2025': {
    'member-1': { bank: 330000, cash: 30000 },
    'member-2': { bank: 340000, cash: 40000 },
    'member-3': { bank: 210000, cash: 25000 },
    'member-4': { bank: 105000, cash: 15000 },
    'member-5': { bank: 115000, cash: 15000 },
  },
  'oct-2025-to-apr-2026': {
    'member-1': { bank: 215000, cash: 25000 },
    'member-2': { bank: 200000, cash: 20000 },
    'member-3': { bank: 145000, cash: 20000 },
    'member-4': { bank: 65000, cash: 10000 },
    'member-5': { bank: 75000, cash: 15000 },
  },
  'apr-2026-to-mar-2027': {
    'member-1': { bank: 280000, cash: 20000 },
    'member-2': { bank: 320000, cash: 50000 },
    'member-3': { bank: 190000, cash: 10000 },
    'member-4': { bank: 95000, cash: 15000 },
    'member-5': { bank: 110000, cash: 15000 },
  },
  'apr-2027-to-mar-2028': {
    'member-1': { bank: 0, cash: 0 },
    'member-2': { bank: 0, cash: 0 },
    'member-3': { bank: 0, cash: 0 },
    'member-4': { bank: 0, cash: 0 },
    'member-5': { bank: 0, cash: 0 },
  },
};

const ADJUSTMENTS_BY_PERIOD: Record<string, Record<string, number>> = {
  'inception-to-sep-2024': {
    'member-1': 20000,
    'member-2': 0,
    'member-3': -20000,
    'member-4': 0,
    'member-5': 0,
  },
  'oct-2024-to-sep-2025': {},
  'oct-2025-to-apr-2026': {
    'member-1': 0,
    'member-2': 0,
    'member-3': 0,
    'member-4': -5000,
    'member-5': 5000,
  },
  'apr-2026-to-mar-2027': {},
  'apr-2027-to-mar-2028': {},
};

export function getSampleReceiptsByPeriod(periodId: string): ReceiptRow[] {
  const periodReceipts = RECEIPTS_INPUT_BY_PERIOD[periodId] ?? {};
  return SAMPLE_MEMBERS.map((member) => {
    const entry = periodReceipts[member.id] ?? { bank: 0, cash: 0 };
    return {
      memberId: member.id,
      role: member.role,
      name: member.name,
      bank: entry.bank,
      cash: entry.cash,
      total: entry.bank + entry.cash,
    };
  });
}

function buildContributionPlans(): Record<string, ContributionPlanRow[]> {
  const plansByPeriod: Record<string, ContributionPlanRow[]> = {};
  const carryForwardByMember: Record<string, number> = {};

  for (const member of SAMPLE_MEMBERS) {
    carryForwardByMember[member.id] = 0;
  }

  for (const budget of SAMPLE_BUDGETS) {
    const periodReceipts = RECEIPTS_INPUT_BY_PERIOD[budget.periodId] ?? {};
    const periodAdjustments = ADJUSTMENTS_BY_PERIOD[budget.periodId] ?? {};

    plansByPeriod[budget.periodId] = SAMPLE_MEMBERS.map((member) => {
      const previousBalance = carryForwardByMember[member.id] ?? 0;
      const capitalExpenditureShare = Math.round(
        budget.capitalExpenditure * member.shareFraction
      );
      const mealsDistributionShare = Math.round(
        budget.mealsDistribution * member.shareFraction
      );
      const totalToBeContributed =
        previousBalance + capitalExpenditureShare + mealsDistributionShare;
      const receipt = periodReceipts[member.id] ?? { bank: 0, cash: 0 };
      const contributed = receipt.bank + receipt.cash;
      const balance = totalToBeContributed - contributed;
      const adjustedBetweenMembers = periodAdjustments[member.id] ?? 0;
      const finalBalanceCarriedForward = balance + adjustedBetweenMembers;

      carryForwardByMember[member.id] = finalBalanceCarriedForward;

      return {
        memberId: member.id,
        role: member.role,
        name: member.name,
        share: member.shareLabel,
        previousBalance,
        capitalExpenditureShare,
        mealsDistributionShare,
        totalToBeContributed,
        contributed,
        balance,
        adjustedBetweenMembers,
        finalBalanceCarriedForward,
      };
    });
  }

  return plansByPeriod;
}

export const SAMPLE_CONTRIBUTION_PLANS: Record<
  string,
  ContributionPlanRow[]
> = buildContributionPlans();

export const SAMPLE_POSITION_AS_ON_TODAY: PositionRow[] = SAMPLE_MEMBERS.map(
  (member) => {
    let shareOfBudgets = 0;
    let contributed = 0;
    let adjustedBetweenMembers = 0;

    for (const budget of SAMPLE_BUDGETS) {
      const planRow = SAMPLE_CONTRIBUTION_PLANS[budget.periodId]?.find(
        (r) => r.memberId === member.id
      );
      if (planRow) {
        shareOfBudgets +=
          planRow.capitalExpenditureShare + planRow.mealsDistributionShare;
        contributed += planRow.contributed;
        adjustedBetweenMembers += planRow.adjustedBetweenMembers;
      }
    }

    return {
      memberId: member.id,
      role: member.role,
      name: member.name,
      shareOfBudgets,
      contributed,
      adjustedBetweenMembers,
      balanceToBeContributed:
        shareOfBudgets - contributed + adjustedBetweenMembers,
    };
  }
);

/**
 * Formats an integer INR amount using Indian numbering grouping (e.g. 12,00,000).
 */
export function formatInr(amount: number): string {
  const isNegative = amount < 0;
  const formatted = Math.abs(amount).toLocaleString('en-IN');
  return isNegative ? `- ${formatted}` : formatted;
}
