import {
  FINANCIAL_YEAR_IDS,
  type FinancialYearId,
} from './donationsByFinancialYear';
import type { PeriodOption } from './financePeriods';

export interface BankLedgerTransaction {
  id: string;
  seq: number;
  dateStr: string;
  timestamp: number;
  yearId: FinancialYearId;
  agencyOrName: string;
  refChequeNo: string;
  amount: number;
  narration: string;
}

export interface PenaltyChargeTransaction {
  id: string;
  seq: number;
  dateStr: string;
  timestamp: number;
  yearId: FinancialYearId;
  bankDescription: string;
  subHead: string;
  charged: number;
  credited: number;
  net: number;
}

const FY_INFO: Record<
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
  const meta = FY_INFO[yearId];
  const calYear = monthIndex <= 8 ? meta.startYear : meta.endYear;
  const calMonth = (monthIndex + 3) % 12;
  const dd = String(day).padStart(2, '0');
  return {
    dateStr: `${dd}-${MONTH_ABBR[monthIndex]}-${calYear}`,
    timestamp: Date.UTC(calYear, calMonth, day),
  };
}

function finalizeLedger(
  items: Omit<BankLedgerTransaction, 'seq'>[]
): BankLedgerTransaction[] {
  return [...items]
    .sort((a, b) => a.timestamp - b.timestamp || a.id.localeCompare(b.id))
    .map((item, idx) => ({ ...item, seq: idx + 1 }));
}

const ADVANCE_PEOPLE = [
  'Arjun Rao',
  'Meera Nair',
  'Vikram Kulkarni',
  'Ananya Deshmukh',
  'Rohan Verma',
  'Suresh Patel',
];

function buildCashDeposits(): BankLedgerTransaction[] {
  const specs: {
    yearId: FinancialYearId;
    m: number;
    d: number;
    agency: string;
    ref: string;
    amount: number;
    narration: string;
  }[] = [
    {
      yearId: 'fy-2023-24',
      m: 8,
      d: 12,
      agency: 'Office Cash Chest',
      ref: 'CASH-DEP/HDFC/BR-0412',
      amount: 45000,
      narration: 'Surplus cash collection deposited into trust current account',
    },
    {
      yearId: 'fy-2023-24',
      m: 10,
      d: 18,
      agency: 'Arjun Rao',
      ref: 'CASH-DEP/HDFC/BR-0519',
      amount: 30000,
      narration: 'Cash donations collected during January community drive',
    },
    {
      yearId: 'fy-2023-24',
      m: 11,
      d: 22,
      agency: 'Meera Nair',
      ref: 'CASH-DEP/HDFC/BR-0604',
      amount: 25000,
      narration: 'Year-end cash box reconciliation deposit',
    },
    {
      yearId: 'fy-2024-25',
      m: 1,
      d: 9,
      agency: 'Office Cash Chest',
      ref: 'CASH-DEP/HDFC/BR-0711',
      amount: 40000,
      narration: 'Monthly meal counter cash receipts banked',
    },
    {
      yearId: 'fy-2024-25',
      m: 4,
      d: 14,
      agency: 'Vikram Kulkarni',
      ref: 'CASH-DEP/HDFC/BR-0823',
      amount: 35000,
      narration: 'Independence Day celebration cash donations deposited',
    },
    {
      yearId: 'fy-2024-25',
      m: 6,
      d: 25,
      agency: 'Office Cash Chest',
      ref: 'CASH-DEP/HDFC/BR-0934',
      amount: 55000,
      narration: 'Festival cash box collection deposited in bank',
    },
    {
      yearId: 'fy-2024-25',
      m: 9,
      d: 16,
      agency: 'Ananya Deshmukh',
      ref: 'CASH-DEP/HDFC/BR-1042',
      amount: 28000,
      narration: 'Sankranti cash receipts deposited after verification',
    },
    {
      yearId: 'fy-2025-26',
      m: 0,
      d: 11,
      agency: 'Office Cash Chest',
      ref: 'CASH-DEP/HDFC/BR-1156',
      amount: 42000,
      narration: 'Opening quarter cash counter balance deposited',
    },
    {
      yearId: 'fy-2025-26',
      m: 3,
      d: 19,
      agency: 'Rohan Verma',
      ref: 'CASH-DEP/HDFC/BR-1261',
      amount: 38000,
      narration: 'Donor cash receipts from Annadanam sponsor desk',
    },
    {
      yearId: 'fy-2025-26',
      m: 6,
      d: 27,
      agency: 'Office Cash Chest',
      ref: 'CASH-DEP/HDFC/BR-1378',
      amount: 60000,
      narration: 'Diwali festival cash receipts deposited into bank',
    },
    {
      yearId: 'fy-2025-26',
      m: 10,
      d: 14,
      agency: 'Meera Nair',
      ref: 'CASH-DEP/HDFC/BR-1482',
      amount: 32000,
      narration: 'General cash box surplus banked',
    },
    {
      yearId: 'fy-2026-27',
      m: 1,
      d: 8,
      agency: 'Office Cash Chest',
      ref: 'CASH-DEP/HDFC/BR-1590',
      amount: 46000,
      narration: 'May meal sponsorship cash receipts banked',
    },
    {
      yearId: 'fy-2026-27',
      m: 4,
      d: 21,
      agency: 'Vikram Kulkarni',
      ref: 'CASH-DEP/HDFC/BR-1695',
      amount: 34000,
      narration: 'August cash donations verified and deposited',
    },
    {
      yearId: 'fy-2026-27',
      m: 7,
      d: 12,
      agency: 'Office Cash Chest',
      ref: 'CASH-DEP/HDFC/BR-1788',
      amount: 50000,
      narration: 'November cash counter receipts deposited to bank',
    },
  ];

  return finalizeLedger(
    specs.map((s, idx) => {
      const { dateStr, timestamp } = makeDate(s.yearId, s.m, s.d);
      return {
        id: `cd-${idx + 1}`,
        dateStr,
        timestamp,
        yearId: s.yearId,
        agencyOrName: s.agency,
        refChequeNo: s.ref,
        amount: s.amount,
        narration: s.narration,
      };
    })
  );
}

function buildCashWithdrawals(): BankLedgerTransaction[] {
  const specs: {
    yearId: FinancialYearId;
    m: number;
    d: number;
    agency: string;
    ref: string;
    amount: number;
    narration: string;
  }[] = [
    {
      yearId: 'fy-2023-24',
      m: 8,
      d: 6,
      agency: 'Arjun Rao',
      ref: 'CHQ/HDFC/001102',
      amount: 35000,
      narration: 'Cash withdrawn for daily vegetable and kitchen supplies',
    },
    {
      yearId: 'fy-2023-24',
      m: 9,
      d: 15,
      agency: 'Vikram Kulkarni',
      ref: 'ATM-WDL/448201',
      amount: 25000,
      narration: 'Petty cash withdrawal for local transport and gas cylinders',
    },
    {
      yearId: 'fy-2023-24',
      m: 11,
      d: 5,
      agency: 'Meera Nair',
      ref: 'CHQ/HDFC/001119',
      amount: 30000,
      narration: 'Cash book replenishment for monthly meal distribution expenses',
    },
    {
      yearId: 'fy-2024-25',
      m: 0,
      d: 10,
      agency: 'Ananya Deshmukh',
      ref: 'CHQ/HDFC/001134',
      amount: 40000,
      narration: 'Cash withdrawal for April kitchen groceries and labour wages',
    },
    {
      yearId: 'fy-2024-25',
      m: 2,
      d: 19,
      agency: 'Rohan Verma',
      ref: 'ATM-WDL/559102',
      amount: 22000,
      narration: 'Cash drawn for cleaning materials and emergency repairs',
    },
    {
      yearId: 'fy-2024-25',
      m: 4,
      d: 11,
      agency: 'Suresh Patel',
      ref: 'CHQ/HDFC/001148',
      amount: 36000,
      narration: 'Site maintenance and daily perishables cash book funding',
    },
    {
      yearId: 'fy-2024-25',
      m: 6,
      d: 22,
      agency: 'Arjun Rao',
      ref: 'CHQ/HDFC/001162',
      amount: 48000,
      narration: 'Festival meal preparation and temporary helper wages',
    },
    {
      yearId: 'fy-2024-25',
      m: 9,
      d: 8,
      agency: 'Vikram Kulkarni',
      ref: 'CHQ/HDFC/001179',
      amount: 32000,
      narration: 'January cash book expenses for dry rations and milk',
    },
    {
      yearId: 'fy-2024-25',
      m: 11,
      d: 14,
      agency: 'Meera Nair',
      ref: 'ATM-WDL/612044',
      amount: 28000,
      narration: 'March cash book closing operational expenses',
    },
    {
      yearId: 'fy-2025-26',
      m: 1,
      d: 7,
      agency: 'Ananya Deshmukh',
      ref: 'CHQ/HDFC/001195',
      amount: 42000,
      narration: 'Summer drinking water and meal packaging supplies',
    },
    {
      yearId: 'fy-2025-26',
      m: 3,
      d: 16,
      agency: 'Suresh Patel',
      ref: 'CHQ/HDFC/001208',
      amount: 34000,
      narration: 'Monsoon kitchen roof maintenance and petty cash',
    },
    {
      yearId: 'fy-2025-26',
      m: 5,
      d: 24,
      agency: 'Rohan Verma',
      ref: 'CHQ/HDFC/001221',
      amount: 38000,
      narration: 'September celebration meal procurement via cash book',
    },
    {
      yearId: 'fy-2025-26',
      m: 7,
      d: 12,
      agency: 'Arjun Rao',
      ref: 'CHQ/HDFC/001239',
      amount: 45000,
      narration: 'November distribution logistics and kitchen cash replenishment',
    },
    {
      yearId: 'fy-2025-26',
      m: 10,
      d: 18,
      agency: 'Vikram Kulkarni',
      ref: 'ATM-WDL/703198',
      amount: 26000,
      narration: 'February cash book petty expenses',
    },
    {
      yearId: 'fy-2026-27',
      m: 0,
      d: 9,
      agency: 'Meera Nair',
      ref: 'CHQ/HDFC/001255',
      amount: 40000,
      narration: 'New FY Q1 cash book kitchen & utility disbursements',
    },
    {
      yearId: 'fy-2026-27',
      m: 3,
      d: 15,
      agency: 'Suresh Patel',
      ref: 'CHQ/HDFC/001271',
      amount: 30000,
      narration: 'July kitchen staff allowances and daily market purchases',
    },
    {
      yearId: 'fy-2026-27',
      m: 5,
      d: 21,
      agency: 'Ananya Deshmukh',
      ref: 'CHQ/HDFC/001286',
      amount: 35000,
      narration: 'September community meal distribution cash expenses',
    },
    {
      yearId: 'fy-2026-27',
      m: 7,
      d: 10,
      agency: 'Arjun Rao',
      ref: 'CHQ/HDFC/001299',
      amount: 44000,
      narration: 'November festival meals and kitchen cash book replenishment',
    },
  ];

  return finalizeLedger(
    specs.map((s, idx) => {
      const { dateStr, timestamp } = makeDate(s.yearId, s.m, s.d);
      return {
        id: `cw-${idx + 1}`,
        dateStr,
        timestamp,
        yearId: s.yearId,
        agencyOrName: s.agency,
        refChequeNo: s.ref,
        amount: s.amount,
        narration: s.narration,
      };
    })
  );
}

function buildAdvancePaid(): BankLedgerTransaction[] {
  const specs: {
    yearId: FinancialYearId;
    m: number;
    d: number;
    name: string;
    ref: string;
    amount: number;
    narration: string;
  }[] = [
    {
      yearId: 'fy-2023-24',
      m: 8,
      d: 14,
      name: 'Arjun Rao',
      ref: 'NEFT/UTR-23121401',
      amount: 50000,
      narration: 'Advance paid for initial kitchen equipment procurement',
    },
    {
      yearId: 'fy-2023-24',
      m: 10,
      d: 9,
      name: 'Vikram Kulkarni',
      ref: 'IMPS/REF-24010944',
      amount: 35000,
      narration: 'Advance for plumbing and electrical setup at dining hall',
    },
    {
      yearId: 'fy-2024-25',
      m: 1,
      d: 12,
      name: 'Meera Nair',
      ref: 'NEFT/UTR-24051218',
      amount: 45000,
      narration: 'Advance for bulk rice and pulses seasonal purchase',
    },
    {
      yearId: 'fy-2024-25',
      m: 3,
      d: 20,
      name: 'Suresh Patel',
      ref: 'CHQ/HDFC/001142',
      amount: 30000,
      narration: 'Site coordinator advance for roof waterproofing work',
    },
    {
      yearId: 'fy-2024-25',
      m: 6,
      d: 18,
      name: 'Ananya Deshmukh',
      ref: 'NEFT/UTR-24101852',
      amount: 40000,
      narration: 'Festival distribution event arrangements advance',
    },
    {
      yearId: 'fy-2024-25',
      m: 9,
      d: 22,
      name: 'Rohan Verma',
      ref: 'IMPS/REF-25012219',
      amount: 25000,
      narration: 'Advance for printing brochures and donor receipt books',
    },
    {
      yearId: 'fy-2025-26',
      m: 0,
      d: 16,
      name: 'Arjun Rao',
      ref: 'NEFT/UTR-25041609',
      amount: 60000,
      narration: 'Advance for solar water heater installation at kitchen',
    },
    {
      yearId: 'fy-2025-26',
      m: 3,
      d: 11,
      name: 'Vikram Kulkarni',
      ref: 'NEFT/UTR-25071173',
      amount: 45000,
      narration: 'Advance for stainless steel serving counters & vessels',
    },
    {
      yearId: 'fy-2025-26',
      m: 6,
      d: 15,
      name: 'Meera Nair',
      ref: 'NEFT/UTR-25101588',
      amount: 55000,
      narration: 'Festival Annadanam bulk grocery advance',
    },
    {
      yearId: 'fy-2025-26',
      m: 9,
      d: 19,
      name: 'Suresh Patel',
      ref: 'IMPS/REF-26011930',
      amount: 28000,
      narration: 'Advance for storage racks and cold-room servicing',
    },
    {
      yearId: 'fy-2026-27',
      m: 1,
      d: 14,
      name: 'Ananya Deshmukh',
      ref: 'NEFT/UTR-26051466',
      amount: 38000,
      narration: 'Advance for medical camp & hygiene kit procurement',
    },
    {
      yearId: 'fy-2026-27',
      m: 4,
      d: 19,
      name: 'Rohan Verma',
      ref: 'IMPS/REF-26081904',
      amount: 32000,
      narration: 'Advance for community outreach & meal van branding',
    },
    {
      yearId: 'fy-2026-27',
      m: 6,
      d: 24,
      name: 'Arjun Rao',
      ref: 'NEFT/UTR-26102471',
      amount: 42000,
      narration: 'Advance for Diwali special meal sponsorship logistics',
    },
    {
      yearId: 'fy-2026-27',
      m: 7,
      d: 9,
      name: 'Vikram Kulkarni',
      ref: 'NEFT/UTR-26110915',
      amount: 36000,
      narration: 'Advance for winter care essentials and kitchen repairs',
    },
  ];

  return finalizeLedger(
    specs.map((s, idx) => {
      const { dateStr, timestamp } = makeDate(s.yearId, s.m, s.d);
      return {
        id: `ap-${idx + 1}`,
        dateStr,
        timestamp,
        yearId: s.yearId,
        agencyOrName: s.name,
        refChequeNo: s.ref,
        amount: s.amount,
        narration: s.narration,
      };
    })
  );
}

function buildAdvanceReturned(): BankLedgerTransaction[] {
  const specs: {
    yearId: FinancialYearId;
    m: number;
    d: number;
    name: string;
    ref: string;
    amount: number;
    narration: string;
  }[] = [
    {
      yearId: 'fy-2023-24',
      m: 9,
      d: 20,
      name: 'Arjun Rao',
      ref: 'UPI/HDFC/40129384',
      amount: 32000,
      narration: 'Unutilized balance returned after kitchen equipment billing',
    },
    {
      yearId: 'fy-2023-24',
      m: 11,
      d: 18,
      name: 'Vikram Kulkarni',
      ref: 'NEFT/UTR-24031822',
      amount: 35000,
      narration: 'Full advance settled via bills and excess amount returned',
    },
    {
      yearId: 'fy-2024-25',
      m: 2,
      d: 15,
      name: 'Meera Nair',
      ref: 'UPI/ICIC/41820391',
      amount: 28000,
      narration: 'Excess money returned after seasonal grocery reconciliation',
    },
    {
      yearId: 'fy-2024-25',
      m: 4,
      d: 26,
      name: 'Suresh Patel',
      ref: 'IMPS/REF-24082610',
      amount: 22000,
      narration: 'Excess advance returned post waterproofing completion',
    },
    {
      yearId: 'fy-2024-25',
      m: 7,
      d: 19,
      name: 'Ananya Deshmukh',
      ref: 'UPI/HDFC/43910284',
      amount: 40000,
      narration: 'Festival event advance fully reconciled and surplus returned',
    },
    {
      yearId: 'fy-2024-25',
      m: 10,
      d: 12,
      name: 'Rohan Verma',
      ref: 'UPI/SBI/45102938',
      amount: 18000,
      narration: 'Personal expenditure reconciliation and printing balance return',
    },
    {
      yearId: 'fy-2025-26',
      m: 2,
      d: 10,
      name: 'Arjun Rao',
      ref: 'NEFT/UTR-25061055',
      amount: 48000,
      narration: 'Excess money returned on solar heater invoice settlement',
    },
    {
      yearId: 'fy-2025-26',
      m: 5,
      d: 14,
      name: 'Vikram Kulkarni',
      ref: 'UPI/HDFC/47291044',
      amount: 30000,
      narration: 'Return of unspent advance for kitchen steel vessels',
    },
    {
      yearId: 'fy-2025-26',
      m: 7,
      d: 25,
      name: 'Meera Nair',
      ref: 'NEFT/UTR-25112590',
      amount: 45000,
      narration: 'Post-festival Annadanam advance reconciliation return',
    },
    {
      yearId: 'fy-2025-26',
      m: 10,
      d: 22,
      name: 'Suresh Patel',
      ref: 'UPI/ICIC/49012834',
      amount: 20000,
      narration: 'Balance adjustment return for storage rack installation',
    },
    {
      yearId: 'fy-2026-27',
      m: 3,
      d: 11,
      name: 'Ananya Deshmukh',
      ref: 'UPI/HDFC/51203948',
      amount: 24000,
      narration: 'Unused medical camp advance returned to bank account',
    },
    {
      yearId: 'fy-2026-27',
      m: 7,
      d: 16,
      name: 'Arjun Rao',
      ref: 'NEFT/UTR-26111640',
      amount: 30000,
      narration: 'Diwali logistics advance surplus returned after audit',
    },
  ];

  return finalizeLedger(
    specs.map((s, idx) => {
      const { dateStr, timestamp } = makeDate(s.yearId, s.m, s.d);
      return {
        id: `ar-${idx + 1}`,
        dateStr,
        timestamp,
        yearId: s.yearId,
        agencyOrName: s.name,
        refChequeNo: s.ref,
        amount: s.amount,
        narration: s.narration,
      };
    })
  );
}

function buildPenaltyCharges(): PenaltyChargeTransaction[] {
  const specs: {
    yearId: FinancialYearId;
    m: number;
    d: number;
    bankDescription: string;
    subHead: string;
    charged: number;
    credited: number;
  }[] = [
    {
      yearId: 'fy-2023-24',
      m: 9,
      d: 5,
      bankDescription: 'HDFC SMS ALERT QUARTERLY FEE Q4-2023',
      subHead: 'SMS & Alert Charges',
      charged: 354,
      credited: 0,
    },
    {
      yearId: 'fy-2023-24',
      m: 11,
      d: 28,
      bankDescription: 'NON-MAINTENANCE AMB PENALTY CHG MAR24',
      subHead: 'Minimum Balance Charges',
      charged: 1770,
      credited: 0,
    },
    {
      yearId: 'fy-2024-25',
      m: 1,
      d: 15,
      bankDescription: 'AMB PENALTY REVERSAL / TRUST WAIVER CREDIT',
      subHead: 'Charge Reversal / Waiver',
      charged: 0,
      credited: 1770,
    },
    {
      yearId: 'fy-2024-25',
      m: 3,
      d: 7,
      bankDescription: 'NEFT/RTGS OUTWARD PROCESSING FEE JUL24',
      subHead: 'Transaction Processing Fee',
      charged: 413,
      credited: 0,
    },
    {
      yearId: 'fy-2024-25',
      m: 6,
      d: 19,
      bankDescription: 'CHQ RETURN / ECS BOUNCE HANDLING CHG',
      subHead: 'Cheque Return Charges',
      charged: 590,
      credited: 0,
    },
    {
      yearId: 'fy-2024-25',
      m: 9,
      d: 4,
      bankDescription: 'HDFC SMS ALERT QUARTERLY FEE Q3-FY25',
      subHead: 'SMS & Alert Charges',
      charged: 354,
      credited: 0,
    },
    {
      yearId: 'fy-2025-26',
      m: 0,
      d: 12,
      bankDescription: 'DEBIT CARD ANNUAL MAINTENANCE CHG APR25',
      subHead: 'Card & Account Maintenance',
      charged: 590,
      credited: 0,
    },
    {
      yearId: 'fy-2025-26',
      m: 3,
      d: 22,
      bankDescription: 'STOP PAYMENT INSTRUCTION FEE CHQ 001205',
      subHead: 'Cheque Return Charges',
      charged: 236,
      credited: 0,
    },
    {
      yearId: 'fy-2025-26',
      m: 6,
      d: 9,
      bankDescription: 'CASH HANDLING OVER-LIMIT BANK CHARGE',
      subHead: 'Cash Handling Charges',
      charged: 885,
      credited: 0,
    },
    {
      yearId: 'fy-2025-26',
      m: 8,
      d: 17,
      bankDescription: 'FEE WAIVER CREDIT – CHARITABLE TRUST ACCT',
      subHead: 'Charge Reversal / Waiver',
      charged: 0,
      credited: 590,
    },
    {
      yearId: 'fy-2026-27',
      m: 0,
      d: 6,
      bankDescription: 'HDFC SMS ALERT QUARTERLY FEE Q1-FY27',
      subHead: 'SMS & Alert Charges',
      charged: 354,
      credited: 0,
    },
    {
      yearId: 'fy-2026-27',
      m: 4,
      d: 14,
      bankDescription: 'CASH DEPOSIT ABOVE FREE LIMIT CHG AUG26',
      subHead: 'Cash Handling Charges',
      charged: 649,
      credited: 0,
    },
    {
      yearId: 'fy-2026-27',
      m: 6,
      d: 11,
      bankDescription: 'NEFT BATCH PROCESSING CHARGE OCT26',
      subHead: 'Transaction Processing Fee',
      charged: 295,
      credited: 0,
    },
    {
      yearId: 'fy-2026-27',
      m: 7,
      d: 8,
      bankDescription: 'DUPLICATE CHARGE REFUND CREDIT NOV26',
      subHead: 'Charge Reversal / Waiver',
      charged: 0,
      credited: 295,
    },
  ];

  return specs
    .map((s, idx) => {
      const { dateStr, timestamp } = makeDate(s.yearId, s.m, s.d);
      return {
        id: `pen-${idx + 1}`,
        dateStr,
        timestamp,
        yearId: s.yearId,
        bankDescription: s.bankDescription,
        subHead: s.subHead,
        charged: s.charged,
        credited: s.credited,
        net: s.charged - s.credited,
      };
    })
    .sort((a, b) => a.timestamp - b.timestamp || a.id.localeCompare(b.id))
    .map((item, idx) => ({ ...item, seq: idx + 1 }));
}

export const CASH_DEPOSIT_TRANSACTIONS = buildCashDeposits();
export const CASH_WITHDRAWAL_TRANSACTIONS = buildCashWithdrawals();
export const ADVANCE_PAID_TRANSACTIONS = buildAdvancePaid();
export const ADVANCE_RETURN_TRANSACTIONS = buildAdvanceReturned();
export const PENALTY_CHARGE_TRANSACTIONS = buildPenaltyCharges();

export interface BankTransactionKpis {
  totalCashDeposits: number;
  totalCashWithdrawals: number;
  advancePaid: number;
  advanceReturned: number;
  outstandingAdvance: number;
  netPenaltyCharges: number;
  counts: {
    cashDeposits: number;
    cashWithdrawals: number;
    advancePaid: number;
    advanceReturned: number;
  };
}

export function getBankTransactionKpis(): BankTransactionKpis {
  const totalCashDeposits = CASH_DEPOSIT_TRANSACTIONS.reduce(
    (s, r) => s + r.amount,
    0
  );
  const totalCashWithdrawals = CASH_WITHDRAWAL_TRANSACTIONS.reduce(
    (s, r) => s + r.amount,
    0
  );
  const advancePaid = ADVANCE_PAID_TRANSACTIONS.reduce(
    (s, r) => s + r.amount,
    0
  );
  const advanceReturned = ADVANCE_RETURN_TRANSACTIONS.reduce(
    (s, r) => s + r.amount,
    0
  );
  const penaltyCharged = PENALTY_CHARGE_TRANSACTIONS.reduce(
    (s, r) => s + r.charged,
    0
  );
  const penaltyCredited = PENALTY_CHARGE_TRANSACTIONS.reduce(
    (s, r) => s + r.credited,
    0
  );

  return {
    totalCashDeposits,
    totalCashWithdrawals,
    advancePaid,
    advanceReturned,
    outstandingAdvance: advancePaid - advanceReturned,
    netPenaltyCharges: penaltyCharged - penaltyCredited,
    counts: {
      cashDeposits: CASH_DEPOSIT_TRANSACTIONS.length,
      cashWithdrawals: CASH_WITHDRAWAL_TRANSACTIONS.length,
      advancePaid: ADVANCE_PAID_TRANSACTIONS.length,
      advanceReturned: ADVANCE_RETURN_TRANSACTIONS.length,
    },
  };
}

export interface HeadWiseSummaryRow {
  headOfAccount: string;
  entries: number;
  received: number | null;
  paid: number | null;
  firstDate: string;
  lastDate: string;
}

export function getHeadWiseSummary(): {
  rows: HeadWiseSummaryRow[];
  totals: { entries: number; received: number; paid: number };
} {
  const firstLast = (items: { dateStr: string }[]) => ({
    firstDate: items[0]?.dateStr ?? '—',
    lastDate: items[items.length - 1]?.dateStr ?? '—',
  });

  const cdSum = CASH_DEPOSIT_TRANSACTIONS.reduce((s, r) => s + r.amount, 0);
  const cwSum = CASH_WITHDRAWAL_TRANSACTIONS.reduce((s, r) => s + r.amount, 0);
  const apSum = ADVANCE_PAID_TRANSACTIONS.reduce((s, r) => s + r.amount, 0);
  const arSum = ADVANCE_RETURN_TRANSACTIONS.reduce((s, r) => s + r.amount, 0);
  const penCharged = PENALTY_CHARGE_TRANSACTIONS.reduce(
    (s, r) => s + r.charged,
    0
  );
  const penCredited = PENALTY_CHARGE_TRANSACTIONS.reduce(
    (s, r) => s + r.credited,
    0
  );

  const rows: HeadWiseSummaryRow[] = [
    {
      headOfAccount: 'Cash Deposit',
      entries: CASH_DEPOSIT_TRANSACTIONS.length,
      received: cdSum,
      paid: null,
      ...firstLast(CASH_DEPOSIT_TRANSACTIONS),
    },
    {
      headOfAccount: 'Cash Withdrawal',
      entries: CASH_WITHDRAWAL_TRANSACTIONS.length,
      received: null,
      paid: cwSum,
      ...firstLast(CASH_WITHDRAWAL_TRANSACTIONS),
    },
    {
      headOfAccount: 'Advance Paid',
      entries: ADVANCE_PAID_TRANSACTIONS.length,
      received: null,
      paid: apSum,
      ...firstLast(ADVANCE_PAID_TRANSACTIONS),
    },
    {
      headOfAccount: 'Advance Return',
      entries: ADVANCE_RETURN_TRANSACTIONS.length,
      received: arSum,
      paid: null,
      ...firstLast(ADVANCE_RETURN_TRANSACTIONS),
    },
    {
      headOfAccount: 'Penalty Charges',
      entries: PENALTY_CHARGE_TRANSACTIONS.length,
      received: penCredited > 0 ? penCredited : null,
      paid: penCharged > 0 ? penCharged : null,
      ...firstLast(PENALTY_CHARGE_TRANSACTIONS),
    },
  ];

  const totals = rows.reduce(
    (acc, r) => ({
      entries: acc.entries + r.entries,
      received: acc.received + (r.received ?? 0),
      paid: acc.paid + (r.paid ?? 0),
    }),
    { entries: 0, received: 0, paid: 0 }
  );

  return { rows, totals };
}

export interface PersonAdvancePositionRow {
  name: string;
  advancePaid: number;
  advanceReturned: number;
  balanceAdvance: number;
  cashWithdrawn: number;
}

export function getPersonAdvancePositions(): {
  rows: PersonAdvancePositionRow[];
  totals: Omit<PersonAdvancePositionRow, 'name'>;
} {
  const names = new Set<string>(ADVANCE_PEOPLE);
  for (const r of ADVANCE_PAID_TRANSACTIONS) names.add(r.agencyOrName);
  for (const r of ADVANCE_RETURN_TRANSACTIONS) names.add(r.agencyOrName);
  for (const r of CASH_WITHDRAWAL_TRANSACTIONS) names.add(r.agencyOrName);

  const rows: PersonAdvancePositionRow[] = Array.from(names).map((name) => {
    const advancePaid = ADVANCE_PAID_TRANSACTIONS.filter(
      (r) => r.agencyOrName === name
    ).reduce((s, r) => s + r.amount, 0);
    const advanceReturned = ADVANCE_RETURN_TRANSACTIONS.filter(
      (r) => r.agencyOrName === name
    ).reduce((s, r) => s + r.amount, 0);
    const cashWithdrawn = CASH_WITHDRAWAL_TRANSACTIONS.filter(
      (r) => r.agencyOrName === name
    ).reduce((s, r) => s + r.amount, 0);

    return {
      name,
      advancePaid,
      advanceReturned,
      balanceAdvance: advancePaid - advanceReturned,
      cashWithdrawn,
    };
  });

  const totals = rows.reduce(
    (acc, r) => ({
      advancePaid: acc.advancePaid + r.advancePaid,
      advanceReturned: acc.advanceReturned + r.advanceReturned,
      balanceAdvance: acc.balanceAdvance + r.balanceAdvance,
      cashWithdrawn: acc.cashWithdrawn + r.cashWithdrawn,
    }),
    { advancePaid: 0, advanceReturned: 0, balanceAdvance: 0, cashWithdrawn: 0 }
  );

  return { rows, totals };
}

export interface PenaltyFySummaryRow {
  financialYear: string;
  entries: number;
  charged: number;
  credited: number;
  net: number;
}

export function getPenaltyFySummary(): {
  rows: PenaltyFySummaryRow[];
  totals: Omit<PenaltyFySummaryRow, 'financialYear'>;
} {
  const rows: PenaltyFySummaryRow[] = FINANCIAL_YEAR_IDS.map((yearId) => {
    const list = PENALTY_CHARGE_TRANSACTIONS.filter((r) => r.yearId === yearId);
    const charged = list.reduce((s, r) => s + r.charged, 0);
    const credited = list.reduce((s, r) => s + r.credited, 0);

    return {
      financialYear: FY_INFO[yearId].shortLabel,
      entries: list.length,
      charged,
      credited,
      net: charged - credited,
    };
  });

  const totals = rows.reduce(
    (acc, r) => ({
      entries: acc.entries + r.entries,
      charged: acc.charged + r.charged,
      credited: acc.credited + r.credited,
      net: acc.net + r.net,
    }),
    { entries: 0, charged: 0, credited: 0, net: 0 }
  );

  return { rows, totals };
}

export const BANK_TX_DATE_OPTIONS: PeriodOption[] = [
  { id: 'all', label: 'All Dates (All Years)' },
  { id: 'fy-2023-24', label: 'FY 2023–24' },
  { id: 'fy-2024-25', label: 'FY 2024–25' },
  { id: 'fy-2025-26', label: 'FY 2025–26' },
  { id: 'fy-2026-27', label: 'FY 2026–27' },
];

export function buildEntityFilterOptions(
  allLabel: string,
  items: { agencyOrName: string }[]
): PeriodOption[] {
  const unique = Array.from(new Set(items.map((i) => i.agencyOrName))).sort(
    (a, b) => a.localeCompare(b)
  );
  return [{ id: 'all', label: allLabel }, ...unique.map((v) => ({ id: v, label: v }))];
}

export const PENALTY_SUBHEAD_OPTIONS: PeriodOption[] = [
  { id: 'all', label: 'All Sub Heads' },
  ...Array.from(new Set(PENALTY_CHARGE_TRANSACTIONS.map((r) => r.subHead)))
    .sort((a, b) => a.localeCompare(b))
    .map((sh) => ({ id: sh, label: sh })),
];
