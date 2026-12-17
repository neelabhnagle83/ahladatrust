import {
  FINANCIAL_YEAR_IDS,
  type FinancialYearId,
} from './donationsByFinancialYear';
import type { PeriodOption } from './financePeriods';

export type TrusteeRole = 'Founders' | 'Managing Trustee';

export interface ReceiptPerson {
  id: string;
  role: TrusteeRole;
  name: string;
}

export const RECEIPT_PEOPLE: ReceiptPerson[] = [
  { id: 'p-1', role: 'Founders', name: 'Arjun Rao' },
  { id: 'p-2', role: 'Founders', name: 'Meera Nair' },
  { id: 'p-3', role: 'Managing Trustee', name: 'Vikram Kulkarni' },
  { id: 'p-4', role: 'Managing Trustee', name: 'Ananya Deshmukh' },
  { id: 'p-5', role: 'Managing Trustee', name: 'Rohan Verma' },
  { id: 'p-6', role: 'Managing Trustee', name: 'Kavita Iyer' },
];

export interface BankReceiptTransaction {
  id: string;
  seq: number;
  dateStr: string;
  timestamp: number;
  yearId: FinancialYearId;
  monthIndex: number; // 0 = Apr .. 11 = Mar
  role: TrusteeRole;
  name: string;
  refChequeNo: string;
  amount: number;
}

export interface CashReceiptTransaction {
  id: string;
  seq: number;
  dateStr: string;
  timestamp: number;
  yearId: FinancialYearId;
  monthIndex: number; // 0 = Apr .. 11 = Mar
  role: TrusteeRole;
  name: string;
  subHead: string;
  receivedThrough: string;
  amount: number;
}

const FY_START_END: Record<
  FinancialYearId,
  { shortLabel: string; startYear: number; endYear: number }
> = {
  'fy-2023-24': { shortLabel: '2023–24', startYear: 2023, endYear: 2024 },
  'fy-2024-25': { shortLabel: '2024–25', startYear: 2024, endYear: 2025 },
  'fy-2025-26': { shortLabel: '2025–26', startYear: 2025, endYear: 2026 },
  'fy-2026-27': { shortLabel: '2026–27', startYear: 2026, endYear: 2027 },
};

const MONTH_ABBR = [
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
  'Jan',
  'Feb',
  'Mar',
];

function makeDate(
  yearId: FinancialYearId,
  monthIndex: number,
  day: number
): { dateStr: string; timestamp: number } {
  const meta = FY_START_END[yearId];
  const calYear = monthIndex <= 8 ? meta.startYear : meta.endYear;
  const calMonth = (monthIndex + 3) % 12;
  const dd = String(day).padStart(2, '0');
  return {
    dateStr: `${dd}-${MONTH_ABBR[monthIndex]}-${calYear}`,
    timestamp: Date.UTC(calYear, calMonth, day),
  };
}

const BANK_MODES = [
  'NEFT/HDFC0001428',
  'RTGS/ICIC0000891',
  'IMPS/SBIN0011294',
  'CHQ/AXIS0004312',
];

const BANK_PURPOSES = [
  'Capital Expenditure & Meals Contribution',
  'Trustee Scheduled Contribution',
  'Quarterly Meals Distribution Pool',
  'Trust Infrastructure & Operations',
];

const CASH_SUB_HEADS = [
  'Meals Distribution Contribution',
  'Capital Expenditure Contribution',
  'Trust Corpus Advance',
  'General Operational Receipt',
];

const CASH_CHANNELS = [
  'Office Receipt Book',
  'Cashier Desk',
  'Managing Trustee Counter',
  'Direct Handover',
];

function buildReceiptsLedger(): {
  bankTransactions: BankReceiptTransaction[];
  cashTransactions: CashReceiptTransaction[];
} {
  const rawBank: Omit<BankReceiptTransaction, 'seq'>[] = [];
  const rawCash: Omit<CashReceiptTransaction, 'seq'>[] = [];

  const yearSchedules: {
    yearId: FinancialYearId;
    months: number[];
    baseBank: number;
    baseCash: number;
  }[] = [
    {
      yearId: 'fy-2023-24',
      months: [8, 9, 10, 11], // Dec 2023 – Mar 2024
      baseBank: 85000,
      baseCash: 18000,
    },
    {
      yearId: 'fy-2024-25',
      months: [0, 2, 4, 6, 8, 10],
      baseBank: 95000,
      baseCash: 22000,
    },
    {
      yearId: 'fy-2025-26',
      months: [1, 3, 5, 7, 9, 11],
      baseBank: 110000,
      baseCash: 24000,
    },
    {
      yearId: 'fy-2026-27',
      months: [0, 2, 4, 6, 7], // Apr 2026 – Nov 2026
      baseBank: 105000,
      baseCash: 20000,
    },
  ];

  let bId = 1;
  let cId = 1;

  for (let yIdx = 0; yIdx < yearSchedules.length; yIdx++) {
    const sch = yearSchedules[yIdx];

    for (let mPos = 0; mPos < sch.months.length; mPos++) {
      const monthIndex = sch.months[mPos];

      // 2–3 Bank entries per scheduled month
      const bankCount = monthIndex === 7 && sch.yearId === 'fy-2026-27' ? 3 : 2;
      for (let i = 0; i < bankCount; i++) {
        const person =
          RECEIPT_PEOPLE[(yIdx * 2 + mPos + i * 2) % RECEIPT_PEOPLE.length];
        const day = 4 + ((mPos * 5 + i * 7 + yIdx) % 22);
        const { dateStr, timestamp } = makeDate(sch.yearId, monthIndex, day);
        const roleMultiplier = person.role === 'Founders' ? 1.35 : 0.9;
        const amount =
          Math.round(
            (sch.baseBank * roleMultiplier * (0.85 + ((i + mPos) % 3) * 0.2)) /
              500
          ) * 500;
        const modePrefix = BANK_MODES[(bId + i) % BANK_MODES.length];
        const purposeText =
          BANK_PURPOSES[(bId + mPos) % BANK_PURPOSES.length];
        const refNum = 410280 + bId * 137;

        rawBank.push({
          id: `bank-${bId}`,
          dateStr,
          timestamp,
          yearId: sch.yearId,
          monthIndex,
          role: person.role,
          name: person.name,
          refChequeNo: `${modePrefix}/UTR-${refNum} (${purposeText})`,
          amount,
        });
        bId++;
      }

      // 1–2 Cash entries per scheduled month
      const cashCount = mPos % 2 === 0 || (monthIndex === 6 && sch.yearId === 'fy-2026-27') ? 2 : 1;
      for (let j = 0; j < cashCount; j++) {
        const person =
          RECEIPT_PEOPLE[(yIdx + mPos * 3 + j + 1) % RECEIPT_PEOPLE.length];
        const day = 6 + ((mPos * 4 + j * 9 + yIdx) % 20);
        const { dateStr, timestamp } = makeDate(sch.yearId, monthIndex, day);
        const roleMultiplier = person.role === 'Founders' ? 1.2 : 0.85;
        const amount =
          Math.round(
            (sch.baseCash * roleMultiplier * (0.8 + ((j + mPos) % 3) * 0.2)) /
              500
          ) * 500;
        const subHead = CASH_SUB_HEADS[(cId + j) % CASH_SUB_HEADS.length];
        const channel = CASH_CHANNELS[(cId + mPos) % CASH_CHANNELS.length];
        const bookSuffix = channel === 'Office Receipt Book' ? ` #${10 + cId}` : '';

        rawCash.push({
          id: `cash-${cId}`,
          dateStr,
          timestamp,
          yearId: sch.yearId,
          monthIndex,
          role: person.role,
          name: person.name,
          subHead,
          receivedThrough: `${channel}${bookSuffix}`,
          amount,
        });
        cId++;
      }
    }
  }

  rawBank.sort((a, b) => a.timestamp - b.timestamp || a.id.localeCompare(b.id));
  rawCash.sort((a, b) => a.timestamp - b.timestamp || a.id.localeCompare(b.id));

  return {
    bankTransactions: rawBank.map((r, idx) => ({ ...r, seq: idx + 1 })),
    cashTransactions: rawCash.map((r, idx) => ({ ...r, seq: idx + 1 })),
  };
}

const LEDGER = buildReceiptsLedger();
export const BANK_RECEIPT_TRANSACTIONS: BankReceiptTransaction[] =
  LEDGER.bankTransactions;
export const CASH_RECEIPT_TRANSACTIONS: CashReceiptTransaction[] =
  LEDGER.cashTransactions;

export interface ReceiptsKpiSummary {
  totalReceipts: number;
  bankReceipts: number;
  cashReceipts: number;
  totalEntries: number;
  peopleContributed: number;
  trends: {
    totalReceipts: number;
    bankReceipts: number;
    cashReceipts: number;
    totalEntries: number;
    peopleContributed: number;
  };
}

function pctDelta(curr: number, prev: number): number {
  if (prev === 0) return curr > 0 ? 100 : 0;
  return Math.round(((curr - prev) / prev) * 100);
}

export function getReceiptsKpiSummary(): ReceiptsKpiSummary {
  const bankReceipts = BANK_RECEIPT_TRANSACTIONS.reduce(
    (s, r) => s + r.amount,
    0
  );
  const cashReceipts = CASH_RECEIPT_TRANSACTIONS.reduce(
    (s, r) => s + r.amount,
    0
  );
  const people = new Set<string>();
  for (const r of BANK_RECEIPT_TRANSACTIONS) people.add(r.name);
  for (const r of CASH_RECEIPT_TRANSACTIONS) people.add(r.name);

  // Latest month (Nov 2026) vs previous month (Oct 2026)
  const currBankTxs = BANK_RECEIPT_TRANSACTIONS.filter(
    (r) => r.yearId === 'fy-2026-27' && r.monthIndex === 7
  );
  const prevBankTxs = BANK_RECEIPT_TRANSACTIONS.filter(
    (r) => r.yearId === 'fy-2026-27' && r.monthIndex === 6
  );
  const currCashTxs = CASH_RECEIPT_TRANSACTIONS.filter(
    (r) => r.yearId === 'fy-2026-27' && r.monthIndex === 7
  );
  const prevCashTxs = CASH_RECEIPT_TRANSACTIONS.filter(
    (r) => r.yearId === 'fy-2026-27' && r.monthIndex === 6
  );

  const currBankAmt = currBankTxs.reduce((s, r) => s + r.amount, 0);
  const prevBankAmt = prevBankTxs.reduce((s, r) => s + r.amount, 0);
  const currCashAmt = currCashTxs.reduce((s, r) => s + r.amount, 0);
  const prevCashAmt = prevCashTxs.reduce((s, r) => s + r.amount, 0);

  const currPeople = new Set([
    ...currBankTxs.map((r) => r.name),
    ...currCashTxs.map((r) => r.name),
  ]).size;
  const prevPeople = new Set([
    ...prevBankTxs.map((r) => r.name),
    ...prevCashTxs.map((r) => r.name),
  ]).size;

  return {
    totalReceipts: bankReceipts + cashReceipts,
    bankReceipts,
    cashReceipts,
    totalEntries:
      BANK_RECEIPT_TRANSACTIONS.length + CASH_RECEIPT_TRANSACTIONS.length,
    peopleContributed: people.size,
    trends: {
      totalReceipts: pctDelta(
        currBankAmt + currCashAmt,
        prevBankAmt + prevCashAmt
      ),
      bankReceipts: pctDelta(currBankAmt, prevBankAmt),
      cashReceipts: pctDelta(currCashAmt, prevCashAmt),
      totalEntries: pctDelta(
        currBankTxs.length + currCashTxs.length,
        prevBankTxs.length + prevCashTxs.length
      ),
      peopleContributed: pctDelta(currPeople, prevPeople),
    },
  };
}

export interface PersonWiseReceiptRow {
  role: TrusteeRole;
  name: string;
  bank: number;
  cash: number;
  totalReceived: number;
  entries: number;
  firstDate: string;
  lastDate: string;
}

export function getPersonWiseReceipts(): {
  rows: PersonWiseReceiptRow[];
  totals: { bank: number; cash: number; totalReceived: number; entries: number };
} {
  const rows: PersonWiseReceiptRow[] = RECEIPT_PEOPLE.map((person) => {
    const bankTxs = BANK_RECEIPT_TRANSACTIONS.filter(
      (r) => r.name === person.name
    );
    const cashTxs = CASH_RECEIPT_TRANSACTIONS.filter(
      (r) => r.name === person.name
    );
    const bank = bankTxs.reduce((s, r) => s + r.amount, 0);
    const cash = cashTxs.reduce((s, r) => s + r.amount, 0);
    const allDates = [
      ...bankTxs.map((r) => ({ ts: r.timestamp, str: r.dateStr })),
      ...cashTxs.map((r) => ({ ts: r.timestamp, str: r.dateStr })),
    ].sort((a, b) => a.ts - b.ts);

    return {
      role: person.role,
      name: person.name,
      bank,
      cash,
      totalReceived: bank + cash,
      entries: bankTxs.length + cashTxs.length,
      firstDate: allDates[0]?.str ?? '—',
      lastDate: allDates[allDates.length - 1]?.str ?? '—',
    };
  });

  const totals = rows.reduce(
    (acc, r) => ({
      bank: acc.bank + r.bank,
      cash: acc.cash + r.cash,
      totalReceived: acc.totalReceived + r.totalReceived,
      entries: acc.entries + r.entries,
    }),
    { bank: 0, cash: 0, totalReceived: 0, entries: 0 }
  );

  return { rows, totals };
}

export interface RoleWiseTotalRow {
  role: TrusteeRole;
  bank: number;
  cash: number;
  totalReceived: number;
  percentage: number;
}

export function getRoleWiseTotals(): {
  rows: RoleWiseTotalRow[];
  total: { bank: number; cash: number; totalReceived: number };
} {
  const roles: TrusteeRole[] = ['Managing Trustee', 'Founders'];
  const raw = roles.map((role) => {
    const bank = BANK_RECEIPT_TRANSACTIONS.filter(
      (r) => r.role === role
    ).reduce((s, r) => s + r.amount, 0);
    const cash = CASH_RECEIPT_TRANSACTIONS.filter(
      (r) => r.role === role
    ).reduce((s, r) => s + r.amount, 0);
    return { role, bank, cash, totalReceived: bank + cash };
  });

  const totalBank = raw.reduce((s, r) => s + r.bank, 0);
  const totalCash = raw.reduce((s, r) => s + r.cash, 0);
  const grandTotal = totalBank + totalCash;

  const rows: RoleWiseTotalRow[] = raw.map((r) => ({
    ...r,
    percentage:
      grandTotal > 0 ? Math.round((r.totalReceived / grandTotal) * 1000) / 10 : 0,
  }));

  return {
    rows,
    total: { bank: totalBank, cash: totalCash, totalReceived: grandTotal },
  };
}

export interface FinancialYearReceiptRow {
  yearId: FinancialYearId;
  financialYear: string;
  bank: number;
  cash: number;
  total: number;
}

export function getFinancialYearReceipts(): {
  rows: FinancialYearReceiptRow[];
  total: { bank: number; cash: number; total: number };
} {
  const rows: FinancialYearReceiptRow[] = FINANCIAL_YEAR_IDS.map((yearId) => {
    const bank = BANK_RECEIPT_TRANSACTIONS.filter(
      (r) => r.yearId === yearId
    ).reduce((s, r) => s + r.amount, 0);
    const cash = CASH_RECEIPT_TRANSACTIONS.filter(
      (r) => r.yearId === yearId
    ).reduce((s, r) => s + r.amount, 0);

    return {
      yearId,
      financialYear: FY_START_END[yearId].shortLabel,
      bank,
      cash,
      total: bank + cash,
    };
  });

  const total = rows.reduce(
    (acc, r) => ({
      bank: acc.bank + r.bank,
      cash: acc.cash + r.cash,
      total: acc.total + r.total,
    }),
    { bank: 0, cash: 0, total: 0 }
  );

  return { rows, total };
}

export interface PersonWiseFyRow {
  role: TrusteeRole;
  name: string;
  fy2023_24: number;
  fy2024_25: number;
  fy2025_26: number;
  fy2026_27: number;
  total: number;
}

export function getPersonWiseFyReceipts(): {
  rows: PersonWiseFyRow[];
  totals: {
    fy2023_24: number;
    fy2024_25: number;
    fy2025_26: number;
    fy2026_27: number;
    total: number;
  };
  chartData: Record<string, string | number>[];
} {
  const rows: PersonWiseFyRow[] = RECEIPT_PEOPLE.map((person) => {
    const sumYear = (yearId: FinancialYearId) =>
      BANK_RECEIPT_TRANSACTIONS.filter(
        (r) => r.name === person.name && r.yearId === yearId
      ).reduce((s, r) => s + r.amount, 0) +
      CASH_RECEIPT_TRANSACTIONS.filter(
        (r) => r.name === person.name && r.yearId === yearId
      ).reduce((s, r) => s + r.amount, 0);

    const fy2023_24 = sumYear('fy-2023-24');
    const fy2024_25 = sumYear('fy-2024-25');
    const fy2025_26 = sumYear('fy-2025-26');
    const fy2026_27 = sumYear('fy-2026-27');

    return {
      role: person.role,
      name: person.name,
      fy2023_24,
      fy2024_25,
      fy2025_26,
      fy2026_27,
      total: fy2023_24 + fy2024_25 + fy2025_26 + fy2026_27,
    };
  });

  const totals = rows.reduce(
    (acc, r) => ({
      fy2023_24: acc.fy2023_24 + r.fy2023_24,
      fy2024_25: acc.fy2024_25 + r.fy2024_25,
      fy2025_26: acc.fy2025_26 + r.fy2025_26,
      fy2026_27: acc.fy2026_27 + r.fy2026_27,
      total: acc.total + r.total,
    }),
    { fy2023_24: 0, fy2024_25: 0, fy2025_26: 0, fy2026_27: 0, total: 0 }
  );

  const chartData = FINANCIAL_YEAR_IDS.map((yearId) => {
    const entry: Record<string, string | number> = {
      financialYear: FY_START_END[yearId].shortLabel,
    };
    for (const row of rows) {
      if (yearId === 'fy-2023-24') entry[row.name] = row.fy2023_24;
      else if (yearId === 'fy-2024-25') entry[row.name] = row.fy2024_25;
      else if (yearId === 'fy-2025-26') entry[row.name] = row.fy2025_26;
      else if (yearId === 'fy-2026-27') entry[row.name] = row.fy2026_27;
    }
    return entry;
  });

  return { rows, totals, chartData };
}

export const RECEIPT_DATE_FILTER_OPTIONS: PeriodOption[] = [
  { id: 'all', label: 'All Dates (All Years)' },
  { id: 'fy-2023-24', label: 'FY 2023–24' },
  { id: 'fy-2024-25', label: 'FY 2024–25' },
  { id: 'fy-2025-26', label: 'FY 2025–26' },
  { id: 'fy-2026-27', label: 'FY 2026–27' },
];

export const RECEIPT_ROLE_FILTER_OPTIONS: PeriodOption[] = [
  { id: 'all', label: 'All Roles' },
  { id: 'Founders', label: 'Founders' },
  { id: 'Managing Trustee', label: 'Managing Trustee' },
];

export const RECEIPT_NAME_FILTER_OPTIONS: PeriodOption[] = [
  { id: 'all', label: 'All Names' },
  ...RECEIPT_PEOPLE.map((p) => ({ id: p.name, label: p.name })),
];

export const CASH_SUBHEAD_FILTER_OPTIONS: PeriodOption[] = [
  { id: 'all', label: 'All Sub Heads' },
  ...Array.from(
    new Set(CASH_RECEIPT_TRANSACTIONS.map((r) => r.subHead))
  )
    .sort((a, b) => a.localeCompare(b))
    .map((sh) => ({ id: sh, label: sh })),
];
