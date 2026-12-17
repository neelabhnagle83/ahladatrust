import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import {
  FINANCIAL_MONTHS,
  type FinancialYearSummaryRow,
  type MonthlyDonationPoint,
  type MonthlyMatrixRow,
} from '../data/donationsByFinancialYear';
import { formatInr } from '../data/financePeriods';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function exportFinancialYearSummary(
  format: 'excel' | 'pdf',
  rows: FinancialYearSummaryRow[],
  allYearsRow: FinancialYearSummaryRow
): void {
  const headers = [
    'Financial Year',
    'Bank (Rs.)',
    'Cash (Rs.)',
    'Total (Rs.)',
    'Contributions',
    'Donors',
  ];

  if (format === 'excel') {
    const sheetData: (string | number)[][] = [
      ['Donations by Financial Year — Financial Year Summary'],
      [],
      headers,
      ...rows.map((r) => [
        r.financialYear,
        r.bank,
        r.cash,
        r.total,
        r.contributions,
        r.donors,
      ]),
      [
        allYearsRow.financialYear,
        allYearsRow.bank,
        allYearsRow.cash,
        allYearsRow.total,
        allYearsRow.contributions,
        allYearsRow.donors,
      ],
    ];

    const ws = XLSX.utils.aoa_to_sheet(sheetData);
    ws['!cols'] = [
      { wch: 18 },
      { wch: 16 },
      { wch: 16 },
      { wch: 16 },
      { wch: 15 },
      { wch: 12 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Financial Year Summary');
    XLSX.writeFile(wb, 'financial-year-summary.xlsx');
    return;
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 24);
  doc.text('Donations by Financial Year — Financial Year Summary', 36, 40);

  autoTable(doc, {
    startY: 58,
    margin: { left: 36, right: 36 },
    head: [headers],
    body: rows.map((r) => [
      r.financialYear,
      formatInr(r.bank),
      formatInr(r.cash),
      formatInr(r.total),
      String(r.contributions),
      String(r.donors),
    ]),
    foot: [
      [
        allYearsRow.financialYear,
        formatInr(allYearsRow.bank),
        formatInr(allYearsRow.cash),
        formatInr(allYearsRow.total),
        String(allYearsRow.contributions),
        String(allYearsRow.donors),
      ],
    ],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 9,
      cellPadding: 7,
      textColor: [43, 43, 43],
      lineColor: [232, 232, 232],
      lineWidth: 0.75,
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
      1: { halign: 'right' },
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'right' },
    },
  });

  doc.save('financial-year-summary.pdf');
}

export function exportMonthlyDonations(
  format: 'excel' | 'pdf',
  selectionLabel: string,
  points: MonthlyDonationPoint[],
  totals: { totalBank: number; totalCash: number; totalDonations: number }
): void {
  const headers = ['Month', 'Bank (Rs.)', 'Cash (Rs.)', 'Total (Rs.)'];

  if (format === 'excel') {
    const sheetData: (string | number)[][] = [
      ['Donations by Financial Year — Monthly Donations'],
      [`Period: ${selectionLabel}`],
      [],
      headers,
      ...points.map((p) => [p.tooltipLabel, p.bank, p.cash, p.total]),
      ['Total', totals.totalBank, totals.totalCash, totals.totalDonations],
    ];

    const ws = XLSX.utils.aoa_to_sheet(sheetData);
    ws['!cols'] = [{ wch: 24 }, { wch: 16 }, { wch: 16 }, { wch: 16 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Monthly Donations');
    XLSX.writeFile(wb, `monthly-donations-${slugify(selectionLabel)}.xlsx`);
    return;
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 24);
  doc.text('Donations by Financial Year — Monthly Donations', 36, 40);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(109, 109, 109);
  doc.text(`Period: ${selectionLabel}`, 36, 56);

  autoTable(doc, {
    startY: 72,
    margin: { left: 36, right: 36 },
    head: [headers],
    body: points.map((p) => [
      p.tooltipLabel,
      formatInr(p.bank),
      formatInr(p.cash),
      formatInr(p.total),
    ]),
    foot: [
      [
        'Total',
        formatInr(totals.totalBank),
        formatInr(totals.totalCash),
        formatInr(totals.totalDonations),
      ],
    ],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 9,
      cellPadding: 7,
      textColor: [43, 43, 43],
      lineColor: [232, 232, 232],
      lineWidth: 0.75,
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
      1: { halign: 'right' },
      2: { halign: 'right' },
      3: { halign: 'right' },
    },
  });

  doc.save(`monthly-donations-${slugify(selectionLabel)}.pdf`);
}

export function exportMatrixReport(
  format: 'excel' | 'pdf',
  title: string,
  firstColumnLabel: string,
  selectionLabel: string,
  rows: MonthlyMatrixRow[],
  columnTotals: number[],
  grandTotal: number
): void {
  const headers = [
    firstColumnLabel,
    ...FINANCIAL_MONTHS.map((m) => m.shortLabel),
    'Total',
  ];

  if (format === 'excel') {
    const sheetData: (string | number)[][] = [
      [`Donations by Financial Year — ${title}`],
      [`Period: ${selectionLabel}`],
      [],
      headers,
      ...rows.map((r) => [r.label, ...r.months, r.total]),
      ['Total', ...columnTotals, grandTotal],
    ];

    const ws = XLSX.utils.aoa_to_sheet(sheetData);
    ws['!cols'] = [
      { wch: 26 },
      ...FINANCIAL_MONTHS.map(() => ({ wch: 12 })),
      { wch: 15 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, firstColumnLabel);
    XLSX.writeFile(
      wb,
      `${slugify(title)}-${slugify(selectionLabel)}.xlsx`
    );
    return;
  }

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'pt',
    format: 'a4',
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 24);
  doc.text(`Donations by Financial Year — ${title}`, 30, 36);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(109, 109, 109);
  doc.text(`Period: ${selectionLabel}`, 30, 52);

  const columnStyles: Record<number, { halign: 'left' | 'right' }> = {
    0: { halign: 'left' },
  };
  for (let i = 1; i <= 13; i++) {
    columnStyles[i] = { halign: 'right' };
  }

  autoTable(doc, {
    startY: 66,
    margin: { left: 30, right: 30 },
    head: [headers],
    body: rows.map((r) => [
      r.label,
      ...r.months.map((val) => formatInr(val)),
      formatInr(r.total),
    ]),
    foot: [
      [
        'Total',
        ...columnTotals.map((val) => formatInr(val)),
        formatInr(grandTotal),
      ],
    ],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 7.5,
      cellPadding: 5,
      textColor: [43, 43, 43],
      lineColor: [232, 232, 232],
      lineWidth: 0.75,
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
    columnStyles,
  });

  doc.save(`${slugify(title)}-${slugify(selectionLabel)}.pdf`);
}
