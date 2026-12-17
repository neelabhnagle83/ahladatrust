import {
  FINANCIAL_MONTHS,
  FINANCIAL_YEAR_IDS,
  FINANCIAL_YEAR_META,
  type FinancialYearId,
  type FinancialYearSelection,
} from './donationsByFinancialYear';
import type { PeriodOption } from './financePeriods';

export const DONOR_SUMMARY_PURPOSES: string[] = [
  'Contribution for Meals',
  'Birthday Contribution',
  'Varshantam',
  'Weekly Contribution – Eggs',
  'Bi-Monthly Contribution – Eggs',
  'One-Time Contribution',
  'Ceremony Contribution',
  'Monthly Contribution',
  'Anniversary',
  'New Year Contribution',
  'Dussera Celebrations',
  'Wedding Anniversary',
  'Job Offer',
  'Festival Seva Contribution',
];

export const DONOR_SUMMARY_NAMES: string[] = [
  'Surya Narayan Welfare Foundation',
  'Raghavendra Prasad Kulkarni',
  'Meenakshi Sundaram Iyer',
  'Anirudh Venkatesh Rao',
  'Lakshmi Narasimha Trust',
  'Padmavathi Subramanian',
  'Karthikeya Sharma',
  'Vasudha Krishnamurthy',
  'Srinivasacharya Deshmukh',
  'Nandita Chatterjee',
  'Harishankar Menon',
  'Gayathri Rajagopalan',
  'Prashanth Reddy',
  'Shailaja Patwardhan',
  'Deepak Malhotra',
  'Sowmya Narayanan',
  'Balaji Enterprises CSR',
  'Kaveri Gopalakrishnan',
  'Aravind Joshi',
  'Revathi Srinivasan',
  'Maheshwarappa Hegde',
  'Chaitanya Verma',
  'Sudha Chandrasekhar',
  'Vikramaditya Kapoor',
];

export type PaymentMode = 'Bank' | 'Cash';

export interface DonorTransaction {
  id: string;
  donor: string;
  purpose: string;
  mode: PaymentMode;
  yearId: FinancialYearId;
  monthIndex: number; // 0 = Apr .. 11 = Mar
  dateStr: string; // DD-MMM-YYYY
  timestamp: number;
  amount: number;
}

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

function formatDateDdMmmYyyy(
  yearId: FinancialYearId,
  monthIndex: number,
  day: number
): { dateStr: string; timestamp: number } {
  const meta = FINANCIAL_YEAR_META[yearId];
  const calendarYear = monthIndex <= 8 ? meta.startYear : meta.endYear;
  const calendarMonth = (monthIndex + 3) % 12; // 0=Jan..11=Dec
  const dd = String(day).padStart(2, '0');
  const mmm = MONTH_ABBR[monthIndex];
  const dateStr = `${dd}-${mmm}-${calendarYear}`;
  const timestamp = Date.UTC(calendarYear, calendarMonth, day);
  return { dateStr, timestamp };
}

/**
 * Generates a realistic, deterministic sample ledger of individual donor
 * contributions from April 2023 through November 2026 so every KPI, chart,
 * and summary table reconciles identically.
 */
function buildDonorTransactions(): DonorTransaction[] {
  const list: DonorTransaction[] = [];

  const yearConfigs: {
    yearId: FinancialYearId;
    activeMonths: number;
    entriesPerMonth: number;
    baseAmount: number;
  }[] = [
    { yearId: 'fy-2023-24', activeMonths: 12, entriesPerMonth: 5, baseAmount: 14000 },
    { yearId: 'fy-2024-25', activeMonths: 12, entriesPerMonth: 6, baseAmount: 18500 },
    { yearId: 'fy-2025-26', activeMonths: 12, entriesPerMonth: 6, baseAmount: 22000 },
    { yearId: 'fy-2026-27', activeMonths: 8, entriesPerMonth: 5, baseAmount: 20000 },
  ];

  // Donor weight multipliers so Top 15 Donors has a realistic descending curve
  const donorWeight = (donorIdx: number) => {
    if (donorIdx === 0) return 2.8;
    if (donorIdx === 1) return 2.4;
    if (donorIdx === 2) return 2.1;
    if (donorIdx === 4) return 1.95;
    if (donorIdx === 16) return 1.85;
    if (donorIdx < 8) return 1.45;
    if (donorIdx < 15) return 1.1;
    return 0.75;
  };

  let seq = 1;
  for (let yIdx = 0; yIdx < yearConfigs.length; yIdx++) {
    const cfg = yearConfigs[yIdx];

    for (let monthIndex = 0; monthIndex < cfg.activeMonths; monthIndex++) {
      const monthEntries =
        cfg.yearId === 'fy-2026-27' && monthIndex === 7
          ? cfg.entriesPerMonth + 1
          : cfg.entriesPerMonth;
      for (let slot = 0; slot < monthEntries; slot++) {
        // Skew toward earlier donor indices so repeat donors build rich histories
        const rawDonorIdx = (yIdx * 5 + monthIndex * 3 + slot * 7) % 30;
        const donorIdx =
          rawDonorIdx >= DONOR_SUMMARY_NAMES.length
            ? rawDonorIdx % 10
            : rawDonorIdx;

        // Pair donor consistently with 1–2 preferred purposes to keep Donor-wise rows realistic
        const purposeIdx =
          (donorIdx * 3 + (slot % 2) * 5 + (monthIndex % 2)) %
          DONOR_SUMMARY_PURPOSES.length;

        const donor = DONOR_SUMMARY_NAMES[donorIdx];
        const purpose = DONOR_SUMMARY_PURPOSES[purposeIdx];
        const isCorporate =
          donor.includes('Foundation') || donor.includes('CSR');
        const mode: PaymentMode =
          isCorporate || (donorIdx + slot + monthIndex) % 4 !== 0
            ? 'Bank'
            : 'Cash';

        const seasonBoost =
          monthIndex === 7 && cfg.yearId === 'fy-2026-27'
            ? 1.48
            : monthIndex === 5 || monthIndex === 6 || monthIndex === 8
              ? 1.3
              : 1.0;
        const variation = 0.8 + ((monthIndex + slot + yIdx) % 4) * 0.2;
        const amount =
          Math.round(
            (cfg.baseAmount * donorWeight(donorIdx) * seasonBoost * variation) /
              500
          ) * 500;

        const day = 3 + ((slot * 5 + monthIndex * 3 + yIdx * 2) % 24);
        const { dateStr, timestamp } = formatDateDdMmmYyyy(
          cfg.yearId,
          monthIndex,
          day
        );

        list.push({
          id: `tx-${seq++}`,
          donor,
          purpose,
          mode,
          yearId: cfg.yearId,
          monthIndex,
          dateStr,
          timestamp,
          amount,
        });
      }
    }
  }

  return list;
}

export const DONOR_TRANSACTIONS: DonorTransaction[] = buildDonorTransactions();

export interface KpiTrend {
  percent: number;
  label: string;
}

export interface DonorsKpiSummary {
  totalDonations: number;
  bankDonations: number;
  cashDonations: number;
  totalDonors: number;
  totalContributions: number;
  trends: {
    totalDonations: KpiTrend;
    bankDonations: KpiTrend;
    cashDonations: KpiTrend;
    totalDonors: KpiTrend;
    totalContributions: KpiTrend;
  };
}

function calcPercentChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

export function getDonorsKpiSummary(): DonorsKpiSummary {
  let bankDonations = 0;
  let cashDonations = 0;
  const donors = new Set<string>();

  for (const tx of DONOR_TRANSACTIONS) {
    if (tx.mode === 'Bank') bankDonations += tx.amount;
    else cashDonations += tx.amount;
    donors.add(tx.donor);
  }

  // Month-over-month comparison: latest active month (Nov 2026) vs previous month (Oct 2026)
  const currTxs = DONOR_TRANSACTIONS.filter(
    (tx) => tx.yearId === 'fy-2026-27' && tx.monthIndex === 7
  );
  const prevTxs = DONOR_TRANSACTIONS.filter(
    (tx) => tx.yearId === 'fy-2026-27' && tx.monthIndex === 6
  );

  const sumByMode = (txs: DonorTransaction[], mode?: PaymentMode) =>
    txs
      .filter((tx) => (mode ? tx.mode === mode : true))
      .reduce((acc, tx) => acc + tx.amount, 0);

  const currTotal = sumByMode(currTxs);
  const prevTotal = sumByMode(prevTxs);
  const currBank = sumByMode(currTxs, 'Bank');
  const prevBank = sumByMode(prevTxs, 'Bank');
  const currCash = sumByMode(currTxs, 'Cash');
  const prevCash = sumByMode(prevTxs, 'Cash');
  const currDonors = new Set(currTxs.map((t) => t.donor)).size;
  const prevDonors = new Set(prevTxs.map((t) => t.donor)).size;

  return {
    totalDonations: bankDonations + cashDonations,
    bankDonations,
    cashDonations,
    totalDonors: donors.size,
    totalContributions: DONOR_TRANSACTIONS.length,
    trends: {
      totalDonations: {
        percent: calcPercentChange(currTotal, prevTotal),
        label: 'from last month',
      },
      bankDonations: {
        percent: calcPercentChange(currBank, prevBank),
        label: 'from last month',
      },
      cashDonations: {
        percent: calcPercentChange(currCash, prevCash),
        label: 'from last month',
      },
      totalDonors: {
        percent: calcPercentChange(currDonors, prevDonors),
        label: 'from last month',
      },
      totalContributions: {
        percent: calcPercentChange(currTxs.length, prevTxs.length),
        label: 'from last month',
      },
    },
  };
}

export interface YearWiseSummaryRow {
  yearId: FinancialYearId;
  financialYear: string;
  shortLabel: string;
  bank: number;
  cash: number;
  total: number;
  contributions: number;
  donors: number;
}

export function getYearWiseSummary(): {
  rows: YearWiseSummaryRow[];
  allYears: {
    financialYear: string;
    bank: number;
    cash: number;
    total: number;
    contributions: number;
    donors: number;
  };
} {
  const rows: YearWiseSummaryRow[] = FINANCIAL_YEAR_IDS.map((yearId) => {
    const yearTxs = DONOR_TRANSACTIONS.filter((tx) => tx.yearId === yearId);
    let bank = 0;
    let cash = 0;
    const donors = new Set<string>();

    for (const tx of yearTxs) {
      if (tx.mode === 'Bank') bank += tx.amount;
      else cash += tx.amount;
      donors.add(tx.donor);
    }

    return {
      yearId,
      financialYear: FINANCIAL_YEAR_META[yearId].shortLabel,
      shortLabel: FINANCIAL_YEAR_META[yearId].shortLabel,
      bank,
      cash,
      total: bank + cash,
      contributions: yearTxs.length,
      donors: donors.size,
    };
  });

  const kpi = getDonorsKpiSummary();

  return {
    rows,
    allYears: {
      financialYear: 'All Years',
      bank: kpi.bankDonations,
      cash: kpi.cashDonations,
      total: kpi.totalDonations,
      contributions: kpi.totalContributions,
      donors: kpi.totalDonors,
    },
  };
}

export interface PurposeWiseSummaryRow {
  purpose: string;
  fy2023_24: number;
  fy2024_25: number;
  fy2025_26: number;
  fy2026_27: number;
  allYears: number;
  count: number;
}

export function getPurposeWiseSummary(): {
  rows: PurposeWiseSummaryRow[];
  totals: Omit<PurposeWiseSummaryRow, 'purpose'>;
} {
  const map = new Map<string, PurposeWiseSummaryRow>();

  for (const purpose of DONOR_SUMMARY_PURPOSES) {
    map.set(purpose, {
      purpose,
      fy2023_24: 0,
      fy2024_25: 0,
      fy2025_26: 0,
      fy2026_27: 0,
      allYears: 0,
      count: 0,
    });
  }

  for (const tx of DONOR_TRANSACTIONS) {
    const existing =
      map.get(tx.purpose) ??
      (() => {
        const created: PurposeWiseSummaryRow = {
          purpose: tx.purpose,
          fy2023_24: 0,
          fy2024_25: 0,
          fy2025_26: 0,
          fy2026_27: 0,
          allYears: 0,
          count: 0,
        };
        map.set(tx.purpose, created);
        return created;
      })();

    if (tx.yearId === 'fy-2023-24') existing.fy2023_24 += tx.amount;
    else if (tx.yearId === 'fy-2024-25') existing.fy2024_25 += tx.amount;
    else if (tx.yearId === 'fy-2025-26') existing.fy2025_26 += tx.amount;
    else if (tx.yearId === 'fy-2026-27') existing.fy2026_27 += tx.amount;

    existing.allYears += tx.amount;
    existing.count += 1;
  }

  const rows = Array.from(map.values()).sort(
    (a, b) => b.allYears - a.allYears || a.purpose.localeCompare(b.purpose)
  );

  const totals = rows.reduce(
    (acc, r) => ({
      fy2023_24: acc.fy2023_24 + r.fy2023_24,
      fy2024_25: acc.fy2024_25 + r.fy2024_25,
      fy2025_26: acc.fy2025_26 + r.fy2025_26,
      fy2026_27: acc.fy2026_27 + r.fy2026_27,
      allYears: acc.allYears + r.allYears,
      count: acc.count + r.count,
    }),
    {
      fy2023_24: 0,
      fy2024_25: 0,
      fy2025_26: 0,
      fy2026_27: 0,
      allYears: 0,
      count: 0,
    }
  );

  return { rows, totals };
}

export interface ChronologicalMonthRow {
  key: string;
  monthLabel: string; // e.g. "April 2023"
  shortAxisLabel: string; // e.g. "Apr 23"
  yearId: FinancialYearId;
  monthIndex: number;
  bank: number;
  cash: number;
  total: number;
  count: number;
}

export const MONTH_WISE_YEAR_OPTIONS: PeriodOption[] = [
  { id: 'all-years', label: 'All Years (Apr 2023 – Nov 2026)' },
  { id: 'fy-2023-24', label: 'FY 2023–2024' },
  { id: 'fy-2024-25', label: 'FY 2024–2025' },
  { id: 'fy-2025-26', label: 'FY 2025–2026' },
  { id: 'fy-2026-27', label: 'FY 2026–2027' },
];

export function getMonthWiseDonations(selection: FinancialYearSelection): {
  rows: ChronologicalMonthRow[];
  totals: { bank: number; cash: number; total: number; count: number };
} {
  const targetYears: FinancialYearId[] =
    selection === 'all-years' ? FINANCIAL_YEAR_IDS : [selection];

  const rows: ChronologicalMonthRow[] = [];

  for (const yearId of targetYears) {
    const meta = FINANCIAL_YEAR_META[yearId];
    for (const m of FINANCIAL_MONTHS) {
      const monthTxs = DONOR_TRANSACTIONS.filter(
        (tx) => tx.yearId === yearId && tx.monthIndex === m.index
      );
      if (monthTxs.length === 0 && selection === 'all-years') {
        continue;
      }

      let bank = 0;
      let cash = 0;
      for (const tx of monthTxs) {
        if (tx.mode === 'Bank') bank += tx.amount;
        else cash += tx.amount;
      }

      const calYear = m.index <= 8 ? meta.startYear : meta.endYear;
      const shortYr = String(calYear).slice(-2);

      rows.push({
        key: `${yearId}-${m.index}`,
        monthLabel: `${m.fullLabel} ${calYear}`,
        shortAxisLabel: `${m.shortLabel} '${shortYr}`,
        yearId,
        monthIndex: m.index,
        bank,
        cash,
        total: bank + cash,
        count: monthTxs.length,
      });
    }
  }

  const totals = rows.reduce(
    (acc, r) => ({
      bank: acc.bank + r.bank,
      cash: acc.cash + r.cash,
      total: acc.total + r.total,
      count: acc.count + r.count,
    }),
    { bank: 0, cash: 0, total: 0, count: 0 }
  );

  return { rows, totals };
}

export interface TopDonorRow {
  rank: number;
  donor: string;
  bank: number;
  cash: number;
  total: number;
  count: number;
}

export function getTop15Donors(): TopDonorRow[] {
  const map = new Map<
    string,
    { bank: number; cash: number; total: number; count: number }
  >();

  for (const tx of DONOR_TRANSACTIONS) {
    const cur = map.get(tx.donor) ?? {
      bank: 0,
      cash: 0,
      total: 0,
      count: 0,
    };
    if (tx.mode === 'Bank') cur.bank += tx.amount;
    else cur.cash += tx.amount;
    cur.total += tx.amount;
    cur.count += 1;
    map.set(tx.donor, cur);
  }

  return Array.from(map.entries())
    .map(([donor, vals]) => ({ donor, ...vals }))
    .sort((a, b) => b.total - a.total || a.donor.localeCompare(b.donor))
    .slice(0, 15)
    .map((item, idx) => ({ rank: idx + 1, ...item }));
}

export interface DonorWiseDetailRow {
  key: string;
  donor: string;
  purpose: string;
  mode: PaymentMode;
  fy2023_24: number;
  fy2024_25: number;
  fy2025_26: number;
  fy2026_27: number;
  total: number;
  count: number;
  firstDate: string;
  lastDate: string;
}

export function getDonorWiseSummaryRows(): {
  rows: DonorWiseDetailRow[];
  purposes: string[];
} {
  interface Accumulator {
    donor: string;
    purpose: string;
    mode: PaymentMode;
    fy2023_24: number;
    fy2024_25: number;
    fy2025_26: number;
    fy2026_27: number;
    total: number;
    count: number;
    firstTimestamp: number;
    firstDate: string;
    lastTimestamp: number;
    lastDate: string;
  }

  const map = new Map<string, Accumulator>();
  const purposeSet = new Set<string>();

  for (const tx of DONOR_TRANSACTIONS) {
    purposeSet.add(tx.purpose);
    const key = `${tx.donor}__${tx.purpose}__${tx.mode}`;
    let acc = map.get(key);

    if (!acc) {
      acc = {
        donor: tx.donor,
        purpose: tx.purpose,
        mode: tx.mode,
        fy2023_24: 0,
        fy2024_25: 0,
        fy2025_26: 0,
        fy2026_27: 0,
        total: 0,
        count: 0,
        firstTimestamp: tx.timestamp,
        firstDate: tx.dateStr,
        lastTimestamp: tx.timestamp,
        lastDate: tx.dateStr,
      };
      map.set(key, acc);
    }

    if (tx.yearId === 'fy-2023-24') acc.fy2023_24 += tx.amount;
    else if (tx.yearId === 'fy-2024-25') acc.fy2024_25 += tx.amount;
    else if (tx.yearId === 'fy-2025-26') acc.fy2025_26 += tx.amount;
    else if (tx.yearId === 'fy-2026-27') acc.fy2026_27 += tx.amount;

    acc.total += tx.amount;
    acc.count += 1;

    if (tx.timestamp < acc.firstTimestamp) {
      acc.firstTimestamp = tx.timestamp;
      acc.firstDate = tx.dateStr;
    }
    if (tx.timestamp > acc.lastTimestamp) {
      acc.lastTimestamp = tx.timestamp;
      acc.lastDate = tx.dateStr;
    }
  }

  const rows: DonorWiseDetailRow[] = Array.from(map.entries())
    .map(([key, acc]) => ({
      key,
      donor: acc.donor,
      purpose: acc.purpose,
      mode: acc.mode,
      fy2023_24: acc.fy2023_24,
      fy2024_25: acc.fy2024_25,
      fy2025_26: acc.fy2025_26,
      fy2026_27: acc.fy2026_27,
      total: acc.total,
      count: acc.count,
      firstDate: acc.firstDate,
      lastDate: acc.lastDate,
    }))
    .sort((a, b) => b.total - a.total || a.donor.localeCompare(b.donor));

  return {
    rows,
    purposes: Array.from(purposeSet).sort((a, b) => a.localeCompare(b)),
  };
}
