import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { formatInr, type ContributionPlanRow } from '../data/financePeriods';

const HEADERS = [
  'Role',
  'Name',
  'Share',
  'Previous Balance (Rs.)',
  'Capital Expenditure Share (Rs.)',
  'Meals Distribution Share (Rs.)',
  'Total to be Contributed (Rs.)',
  'Contributed (Rs.)',
  'Balance (Rs.)',
  'Adjusted Between Members (Rs.)',
  'Final Balance Carried Forward (Rs.)',
];

function slugifyPeriod(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function computeTotals(rows: ContributionPlanRow[]) {
  return rows.reduce(
    (acc, r) => ({
      previousBalance: acc.previousBalance + r.previousBalance,
      capitalExpenditureShare:
        acc.capitalExpenditureShare + r.capitalExpenditureShare,
      mealsDistributionShare:
        acc.mealsDistributionShare + r.mealsDistributionShare,
      totalToBeContributed: acc.totalToBeContributed + r.totalToBeContributed,
      contributed: acc.contributed + r.contributed,
      balance: acc.balance + r.balance,
      adjustedBetweenMembers:
        acc.adjustedBetweenMembers + r.adjustedBetweenMembers,
      finalBalanceCarriedForward:
        acc.finalBalanceCarriedForward + r.finalBalanceCarriedForward,
    }),
    {
      previousBalance: 0,
      capitalExpenditureShare: 0,
      mealsDistributionShare: 0,
      totalToBeContributed: 0,
      contributed: 0,
      balance: 0,
      adjustedBetweenMembers: 0,
      finalBalanceCarriedForward: 0,
    }
  );
}

export function exportContributionPlanToExcel(
  periodLabel: string,
  rows: ContributionPlanRow[]
): void {
  const totals = computeTotals(rows);

  const sheetData: (string | number)[][] = [
    ['Founders & Managing Trustees: Contribution Planning — Contribution Plan'],
    ['As on 21 November 2026'],
    [`Selected Contribution Period: ${periodLabel}`],
    [],
    HEADERS,
    ...rows.map((r) => [
      r.role,
      r.name,
      r.share,
      r.previousBalance,
      r.capitalExpenditureShare,
      r.mealsDistributionShare,
      r.totalToBeContributed,
      r.contributed,
      r.balance,
      r.adjustedBetweenMembers,
      r.finalBalanceCarriedForward,
    ]),
    [
      'Total',
      '',
      '100.00%',
      totals.previousBalance,
      totals.capitalExpenditureShare,
      totals.mealsDistributionShare,
      totals.totalToBeContributed,
      totals.contributed,
      totals.balance,
      totals.adjustedBetweenMembers,
      totals.finalBalanceCarriedForward,
    ],
  ];

  const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
  worksheet['!cols'] = [
    { wch: 18 },
    { wch: 20 },
    { wch: 10 },
    { wch: 22 },
    { wch: 28 },
    { wch: 27 },
    { wch: 26 },
    { wch: 18 },
    { wch: 15 },
    { wch: 28 },
    { wch: 30 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Contribution Plan');

  const filename = `contribution-plan-${slugifyPeriod(periodLabel)}.xlsx`;
  XLSX.writeFile(workbook, filename);
}

export function exportContributionPlanToPdf(
  periodLabel: string,
  rows: ContributionPlanRow[]
): void {
  const totals = computeTotals(rows);
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'pt',
    format: 'a4',
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 24);
  doc.text(
    'Founders & Managing Trustees: Contribution Planning — Contribution Plan',
    36,
    38
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(109, 109, 109);
  doc.text('As on 21 November 2026', 36, 54);

  doc.setTextColor(24, 24, 24);
  doc.setFontSize(10);
  doc.text(`Selected Contribution Period: ${periodLabel}`, 36, 72);

  const bodyRows = rows.map((r) => [
    r.role,
    r.name,
    r.share,
    formatInr(r.previousBalance),
    formatInr(r.capitalExpenditureShare),
    formatInr(r.mealsDistributionShare),
    formatInr(r.totalToBeContributed),
    formatInr(r.contributed),
    formatInr(r.balance),
    formatInr(r.adjustedBetweenMembers),
    formatInr(r.finalBalanceCarriedForward),
  ]);

  const totalRow = [
    'Total',
    '',
    '100.00%',
    formatInr(totals.previousBalance),
    formatInr(totals.capitalExpenditureShare),
    formatInr(totals.mealsDistributionShare),
    formatInr(totals.totalToBeContributed),
    formatInr(totals.contributed),
    formatInr(totals.balance),
    formatInr(totals.adjustedBetweenMembers),
    formatInr(totals.finalBalanceCarriedForward),
  ];

  autoTable(doc, {
    startY: 86,
    margin: { left: 36, right: 36 },
    head: [HEADERS],
    body: bodyRows,
    foot: [totalRow],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8,
      cellPadding: 6,
      textColor: [43, 43, 43],
      lineColor: [232, 232, 232],
      lineWidth: 0.75,
      valign: 'middle',
    },
    headStyles: {
      fillColor: [255, 249, 242],
      textColor: [24, 24, 24],
      fontStyle: 'bold',
    },
    footStyles: {
      fillColor: [255, 249, 242],
      textColor: [178, 56, 1],
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { halign: 'left' },
      1: { halign: 'left' },
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'right' },
      6: { halign: 'right' },
      7: { halign: 'right' },
      8: { halign: 'right' },
      9: { halign: 'right' },
      10: { halign: 'right' },
    },
  });

  const filename = `contribution-plan-${slugifyPeriod(periodLabel)}.pdf`;
  doc.save(filename);
}
