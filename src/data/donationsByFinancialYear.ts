import type { PeriodOption } from './financePeriods';

export type FinancialYearId =
  | 'fy-2023-24'
  | 'fy-2024-25'
  | 'fy-2025-26'
  | 'fy-2026-27';

export type FinancialYearSelection = FinancialYearId | 'all-years';

export interface MonthDefinition {
  index: number;
  shortLabel: string;
  fullLabel: string;
}

/**
 * Indian Financial Year month order: April (0) through March (11).
 */
export const FINANCIAL_MONTHS: MonthDefinition[] = [
  { index: 0, shortLabel: 'Apr', fullLabel: 'April' },
  { index: 1, shortLabel: 'May', fullLabel: 'May' },
  { index: 2, shortLabel: 'Jun', fullLabel: 'June' },
  { index: 3, shortLabel: 'Jul', fullLabel: 'July' },
  { index: 4, shortLabel: 'Aug', fullLabel: 'August' },
  { index: 5, shortLabel: 'Sep', fullLabel: 'September' },
  { index: 6, shortLabel: 'Oct', fullLabel: 'October' },
  { index: 7, shortLabel: 'Nov', fullLabel: 'November' },
  { index: 8, shortLabel: 'Dec', fullLabel: 'December' },
  { index: 9, shortLabel: 'Jan', fullLabel: 'January' },
  { index: 10, shortLabel: 'Feb', fullLabel: 'February' },
  { index: 11, shortLabel: 'Mar', fullLabel: 'March' },
];

export const FINANCIAL_YEAR_META: Record<
  FinancialYearId,
  { label: string; shortLabel: string; startYear: number; endYear: number }
> = {
  'fy-2023-24': {
    label: 'FY 2023–2024',
    shortLabel: '2023–2024',
    startYear: 2023,
    endYear: 2024,
  },
  'fy-2024-25': {
    label: 'FY 2024–2025',
    shortLabel: '2024–2025',
    startYear: 2024,
    endYear: 2025,
  },
  'fy-2025-26': {
    label: 'FY 2025–2026',
    shortLabel: '2025–2026',
    startYear: 2025,
    endYear: 2026,
  },
  'fy-2026-27': {
    label: 'FY 2026–2027',
    shortLabel: '2026–2027',
    startYear: 2026,
    endYear: 2027,
  },
};

export const FINANCIAL_YEAR_IDS: FinancialYearId[] = [
  'fy-2023-24',
  'fy-2024-25',
  'fy-2025-26',
  'fy-2026-27',
];

export const FINANCIAL_YEAR_OPTIONS: PeriodOption[] = [
  { id: 'fy-2023-24', label: 'FY 2023–2024' },
  { id: 'fy-2024-25', label: 'FY 2024–2025' },
  { id: 'fy-2025-26', label: 'FY 2025–2026' },
  { id: 'fy-2026-27', label: 'FY 2026–2027' },
  { id: 'all-years', label: 'All Years' },
];

export const DONATION_PURPOSES: string[] = [
  'Annadanam (Daily Meals)',
  'Festival & Special Meals',
  'Education & Scholarships',
  'Medical & Elder Care',
  'Infrastructure & Kitchen',
  'General Support',
];

export const SAMPLE_DONORS: string[] = [
  'Aarav Sharma',
  'Nandini Iyer',
  'Siddharth Menon',
  'Kavita Joshi',
  'Prakash Reddy',
  'Deepa Krishnan',
  'Harish Bansal',
  'Lakshmi Narayanan',
  'Suresh Patel',
  'Anjali Kapoor',
  'Manoj Deshpande',
  'Shruti Sengupta',
  'Rajeshwari Rao',
  'Vivek Malhotra',
  'Priya Subramanian',
  'Kiran Kulkarni',
  'Neha Agarwal',
  'Gaurav Chatterjee',
  'Sunita Hegde',
  'Tarun Bhatia',
  'Swati Kulkarni',
  'Surya Welfare Foundation',
];

export interface DonationRecord {
  id: string;
  yearId: FinancialYearId;
  monthIndex: number; // 0 = Apr .. 11 = Mar
  purpose: string;
  donor: string;
  bank: number;
  cash: number;
}

/**
 * Generates deterministic fictional sample donation records across FY 2023-24
 * through FY 2026-27. Can be replaced directly with live API/Google Sheet rows.
 */
function buildSampleDonationRecords(): DonationRecord[] {
  const records: DonationRecord[] = [];

  const yearConfigs: {
    yearId: FinancialYearId;
    baseAmount: number;
    entriesPerMonth: number;
    activeMonths: number;
  }[] = [
    { yearId: 'fy-2023-24', baseAmount: 18000, entriesPerMonth: 3, activeMonths: 12 },
    { yearId: 'fy-2024-25', baseAmount: 24000, entriesPerMonth: 4, activeMonths: 12 },
    { yearId: 'fy-2025-26', baseAmount: 29000, entriesPerMonth: 4, activeMonths: 12 },
    { yearId: 'fy-2026-27', baseAmount: 26000, entriesPerMonth: 3, activeMonths: 8 },
  ];

  let seq = 1;
  for (let yIdx = 0; yIdx < yearConfigs.length; yIdx++) {
    const cfg = yearConfigs[yIdx];

    for (let monthIndex = 0; monthIndex < cfg.activeMonths; monthIndex++) {
      // Seasonal boost around festival months (Sep/Oct/Nov/Dec)
      const festivalBoost =
        monthIndex === 5 || monthIndex === 6 || monthIndex === 7 || monthIndex === 8
          ? 1.35
          : 1;

      for (let e = 0; e < cfg.entriesPerMonth; e++) {
        const donorIdx =
          (yIdx * 7 + monthIndex * 3 + e * 5) % SAMPLE_DONORS.length;
        const purposeIdx =
          (yIdx * 2 + monthIndex + e * 3) % DONATION_PURPOSES.length;

        const gross =
          Math.round(
            ((cfg.baseAmount *
              festivalBoost *
              (1 + ((monthIndex + e + yIdx) % 4) * 0.25)) /
              500)
          ) * 500;

        // Split between Bank (~75-85%) and Cash (~15-25%), or pure Bank for corporate donor
        const isFoundation =
          SAMPLE_DONORS[donorIdx] === 'Surya Welfare Foundation';
        const cashShare = isFoundation ? 0 : ((monthIndex + e) % 3) * 0.1 + 0.1;
        const cash = Math.round((gross * cashShare) / 500) * 500;
        const bank = gross - cash;

        records.push({
          id: `don-${seq++}`,
          yearId: cfg.yearId,
          monthIndex,
          purpose: DONATION_PURPOSES[purposeIdx],
          donor: SAMPLE_DONORS[donorIdx],
          bank,
          cash,
        });
      }
    }
  }

  return records;
}

export const SAMPLE_DONATION_RECORDS: DonationRecord[] =
  buildSampleDonationRecords();

export interface FinancialYearSummaryRow {
  yearId: FinancialYearSelection;
  financialYear: string;
  bank: number;
  cash: number;
  total: number;
  contributions: number;
  donors: number;
}

export interface MonthlyDonationPoint {
  monthIndex: number;
  month: string;
  tooltipLabel: string;
  bank: number;
  cash: number;
  total: number;
}

export interface MonthlyMatrixRow {
  label: string;
  months: number[]; // length 12, Apr..Mar
  total: number;
}

export function getFinancialYearSummary(): {
  rows: FinancialYearSummaryRow[];
  allYearsRow: FinancialYearSummaryRow;
} {
  const rows: FinancialYearSummaryRow[] = FINANCIAL_YEAR_IDS.map((yearId) => {
    const yearRecords = SAMPLE_DONATION_RECORDS.filter(
      (r) => r.yearId === yearId
    );
    const bank = yearRecords.reduce((sum, r) => sum + r.bank, 0);
    const cash = yearRecords.reduce((sum, r) => sum + r.cash, 0);
    const uniqueDonors = new Set(yearRecords.map((r) => r.donor)).size;

    return {
      yearId,
      financialYear: FINANCIAL_YEAR_META[yearId].shortLabel,
      bank,
      cash,
      total: bank + cash,
      contributions: yearRecords.length,
      donors: uniqueDonors,
    };
  });

  const allBank = rows.reduce((sum, r) => sum + r.bank, 0);
  const allCash = rows.reduce((sum, r) => sum + r.cash, 0);
  const allDonors = new Set(SAMPLE_DONATION_RECORDS.map((r) => r.donor)).size;

  const allYearsRow: FinancialYearSummaryRow = {
    yearId: 'all-years',
    financialYear: 'All Years',
    bank: allBank,
    cash: allCash,
    total: allBank + allCash,
    contributions: SAMPLE_DONATION_RECORDS.length,
    donors: allDonors,
  };

  return { rows, allYearsRow };
}

function filterRecordsBySelection(
  selection: FinancialYearSelection
): DonationRecord[] {
  if (selection === 'all-years') {
    return SAMPLE_DONATION_RECORDS;
  }
  return SAMPLE_DONATION_RECORDS.filter((r) => r.yearId === selection);
}

export function getMonthlyDonationSeries(
  selection: FinancialYearSelection
): {
  points: MonthlyDonationPoint[];
  totalBank: number;
  totalCash: number;
  totalDonations: number;
} {
  const records = filterRecordsBySelection(selection);

  const points: MonthlyDonationPoint[] = FINANCIAL_MONTHS.map((m) => {
    const monthRecords = records.filter((r) => r.monthIndex === m.index);
    const bank = monthRecords.reduce((sum, r) => sum + r.bank, 0);
    const cash = monthRecords.reduce((sum, r) => sum + r.cash, 0);

    let tooltipLabel = `${m.fullLabel} (All Years)`;
    if (selection !== 'all-years') {
      const meta = FINANCIAL_YEAR_META[selection];
      const calYear = m.index <= 8 ? meta.startYear : meta.endYear;
      tooltipLabel = `${m.fullLabel} ${calYear}`;
    }

    return {
      monthIndex: m.index,
      month: m.shortLabel,
      tooltipLabel,
      bank,
      cash,
      total: bank + cash,
    };
  });

  const totalBank = points.reduce((sum, p) => sum + p.bank, 0);
  const totalCash = points.reduce((sum, p) => sum + p.cash, 0);

  return {
    points,
    totalBank,
    totalCash,
    totalDonations: totalBank + totalCash,
  };
}

export function getPurposeByMonthMatrix(
  selection: FinancialYearSelection
): {
  rows: MonthlyMatrixRow[];
  columnTotals: number[];
  grandTotal: number;
} {
  const records = filterRecordsBySelection(selection);

  // Preserve defined order and include any dynamic purposes present in records
  const knownPurposes = new Set<string>(DONATION_PURPOSES);
  for (const r of records) {
    knownPurposes.add(r.purpose);
  }

  const rows: MonthlyMatrixRow[] = Array.from(knownPurposes).map((purpose) => {
    const months = FINANCIAL_MONTHS.map((m) =>
      records
        .filter((r) => r.purpose === purpose && r.monthIndex === m.index)
        .reduce((sum, r) => sum + r.bank + r.cash, 0)
    );
    const total = months.reduce((sum, val) => sum + val, 0);
    return { label: purpose, months, total };
  });

  const columnTotals = FINANCIAL_MONTHS.map((m) =>
    rows.reduce((sum, row) => sum + row.months[m.index], 0)
  );
  const grandTotal = columnTotals.reduce((sum, val) => sum + val, 0);

  return { rows, columnTotals, grandTotal };
}

export function getDonorByMonthMatrix(
  selection: FinancialYearSelection
): {
  rows: MonthlyMatrixRow[];
  columnTotals: number[];
  grandTotal: number;
} {
  const records = filterRecordsBySelection(selection);

  const donorSet = new Set<string>();
  for (const r of records) {
    donorSet.add(r.donor);
  }

  const rows: MonthlyMatrixRow[] = Array.from(donorSet)
    .map((donor) => {
      const months = FINANCIAL_MONTHS.map((m) =>
        records
          .filter((r) => r.donor === donor && r.monthIndex === m.index)
          .reduce((sum, r) => sum + r.bank + r.cash, 0)
      );
      const total = months.reduce((sum, val) => sum + val, 0);
      return { label: donor, months, total };
    })
    .sort((a, b) => b.total - a.total || a.label.localeCompare(b.label));

  const columnTotals = FINANCIAL_MONTHS.map((m) =>
    rows.reduce((sum, row) => sum + row.months[m.index], 0)
  );
  const grandTotal = columnTotals.reduce((sum, val) => sum + val, 0);

  return { rows, columnTotals, grandTotal };
}

export function getSelectionDisplayLabel(
  selection: FinancialYearSelection
): string {
  if (selection === 'all-years') {
    return 'All Years (Consolidated FY 2023–2024 to FY 2026–2027)';
  }
  const meta = FINANCIAL_YEAR_META[selection];
  return `${meta.label} (April ${meta.startYear} – March ${meta.endYear})`;
}
