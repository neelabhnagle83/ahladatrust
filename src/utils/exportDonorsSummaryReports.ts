import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import type {
  ChronologicalMonthRow,
  DonorWiseDetailRow,
  PurposeWiseSummaryRow,
  TopDonorRow,
  YearWiseSummaryRow,
} from '../data/donorsSummary';
import { formatInr } from '../data/financePeriods';

export function exportDonorsYearWise(
  format: 'excel' | 'pdf',
  rows: YearWiseSummaryRow[],
  allYears: {
    financialYear: string;
    bank: number;
    cash: number;
    total: number;
    contributions: number;
    donors: number;
  }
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
    const data: (string | number)[][] = [
      ['Donors Summary — Year-wise Summary'],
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
        allYears.financialYear,
        allYears.bank,
        allYears.cash,
        allYears.total,
        allYears.contributions,
        allYears.donors,
      ],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [
      { wch: 18 },
      { wch: 16 },
      { wch: 16 },
      { wch: 16 },
      { wch: 14 },
      { wch: 12 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Year-wise Summary');
    XLSX.writeFile(wb, 'donors-summary-year-wise.xlsx');
    return;
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 24);
  doc.text('Donors Summary — Year-wise Summary', 36, 40);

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
        allYears.financialYear,
        formatInr(allYears.bank),
        formatInr(allYears.cash),
        formatInr(allYears.total),
        String(allYears.contributions),
        String(allYears.donors),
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

  doc.save('donors-summary-year-wise.pdf');
}

export function exportDonorsPurposeWise(
  format: 'excel' | 'pdf',
  rows: PurposeWiseSummaryRow[],
  totals: Omit<PurposeWiseSummaryRow, 'purpose'>
): void {
  const headers = [
    'Purpose',
    '2023–24',
    '2024–25',
    '2025–26',
    '2026–27',
    'All Years',
    'Count',
  ];

  if (format === 'excel') {
    const data: (string | number)[][] = [
      ['Donors Summary — Purpose-wise Summary'],
      [],
      headers,
      ...rows.map((r) => [
        r.purpose,
        r.fy2023_24,
        r.fy2024_25,
        r.fy2025_26,
        r.fy2026_27,
        r.allYears,
        r.count,
      ]),
      [
        'Total',
        totals.fy2023_24,
        totals.fy2024_25,
        totals.fy2025_26,
        totals.fy2026_27,
        totals.allYears,
        totals.count,
      ],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [
      { wch: 30 },
      { wch: 14 },
      { wch: 14 },
      { wch: 14 },
      { wch: 14 },
      { wch: 16 },
      { wch: 10 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Purpose-wise Summary');
    XLSX.writeFile(wb, 'donors-summary-purpose-wise.xlsx');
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
  doc.text('Donors Summary — Purpose-wise Summary', 36, 40);

  autoTable(doc, {
    startY: 58,
    margin: { left: 36, right: 36 },
    head: [headers],
    body: rows.map((r) => [
      r.purpose,
      formatInr(r.fy2023_24),
      formatInr(r.fy2024_25),
      formatInr(r.fy2025_26),
      formatInr(r.fy2026_27),
      formatInr(r.allYears),
      String(r.count),
    ]),
    foot: [
      [
        'Total',
        formatInr(totals.fy2023_24),
        formatInr(totals.fy2024_25),
        formatInr(totals.fy2025_26),
        formatInr(totals.fy2026_27),
        formatInr(totals.allYears),
        String(totals.count),
      ],
    ],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      cellPadding: 6,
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
      6: { halign: 'right' },
    },
  });

  doc.save('donors-summary-purpose-wise.pdf');
}

export function exportDonorsMonthWise(
  format: 'excel' | 'pdf',
  filterLabel: string,
  rows: ChronologicalMonthRow[],
  totals: { bank: number; cash: number; total: number; count: number }
): void {
  const headers = ['Month', 'Bank (Rs.)', 'Cash (Rs.)', 'Total (Rs.)', 'Count'];

  if (format === 'excel') {
    const data: (string | number)[][] = [
      ['Donors Summary — Month-wise Donations'],
      [`Scope: ${filterLabel}`],
      [],
      headers,
      ...rows.map((r) => [r.monthLabel, r.bank, r.cash, r.total, r.count]),
      ['Total', totals.bank, totals.cash, totals.total, totals.count],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [
      { wch: 20 },
      { wch: 16 },
      { wch: 16 },
      { wch: 16 },
      { wch: 10 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Month-wise Donations');
    XLSX.writeFile(wb, 'donors-summary-month-wise.xlsx');
    return;
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 24);
  doc.text('Donors Summary — Month-wise Donations', 36, 40);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(109, 109, 109);
  doc.text(`Scope: ${filterLabel}`, 36, 56);

  autoTable(doc, {
    startY: 70,
    margin: { left: 36, right: 36 },
    head: [headers],
    body: rows.map((r) => [
      r.monthLabel,
      formatInr(r.bank),
      formatInr(r.cash),
      formatInr(r.total),
      String(r.count),
    ]),
    foot: [
      [
        'Total',
        formatInr(totals.bank),
        formatInr(totals.cash),
        formatInr(totals.total),
        String(totals.count),
      ],
    ],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      cellPadding: 6,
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
    },
  });

  doc.save('donors-summary-month-wise.pdf');
}

export function exportTop15Donors(
  format: 'excel' | 'pdf',
  rows: TopDonorRow[]
): void {
  const headers = [
    'Rank',
    'Donor',
    'Bank (Rs.)',
    'Cash (Rs.)',
    'Total (Rs.)',
    'Contributions',
  ];

  const totalBank = rows.reduce((s, r) => s + r.bank, 0);
  const totalCash = rows.reduce((s, r) => s + r.cash, 0);
  const grandTotal = rows.reduce((s, r) => s + r.total, 0);
  const totalCount = rows.reduce((s, r) => s + r.count, 0);

  if (format === 'excel') {
    const data: (string | number)[][] = [
      ['Top 15 Donors – All Years'],
      [],
      headers,
      ...rows.map((r) => [
        r.rank,
        r.donor,
        r.bank,
        r.cash,
        r.total,
        r.count,
      ]),
      ['', 'Total (Top 15)', totalBank, totalCash, grandTotal, totalCount],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [
      { wch: 8 },
      { wch: 32 },
      { wch: 15 },
      { wch: 15 },
      { wch: 16 },
      { wch: 14 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Top 15 Donors');
    XLSX.writeFile(wb, 'top-15-donors-all-years.xlsx');
    return;
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 24);
  doc.text('Top 15 Donors – All Years', 36, 40);

  autoTable(doc, {
    startY: 58,
    margin: { left: 36, right: 36 },
    head: [headers],
    body: rows.map((r) => [
      String(r.rank),
      r.donor,
      formatInr(r.bank),
      formatInr(r.cash),
      formatInr(r.total),
      String(r.count),
    ]),
    foot: [
      [
        '',
        'Total (Top 15)',
        formatInr(totalBank),
        formatInr(totalCash),
        formatInr(grandTotal),
        String(totalCount),
      ],
    ],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      cellPadding: 6,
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
      0: { halign: 'right' },
      1: { halign: 'left' },
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'right' },
    },
  });

  doc.save('top-15-donors-all-years.pdf');
}

export function exportDonorWiseSummary(
  format: 'excel' | 'pdf',
  rows: DonorWiseDetailRow[],
  totals: {
    fy2023_24: number;
    fy2024_25: number;
    fy2025_26: number;
    fy2026_27: number;
    total: number;
    count: number;
  }
): void {
  const headers = [
    'Donor',
    'Purpose',
    'Bank / Cash',
    '2023–24',
    '2024–25',
    '2025–26',
    '2026–27',
    'Total (Rs.)',
    'Count',
    'First Date',
    'Last Date',
  ];

  if (format === 'excel') {
    const data: (string | number)[][] = [
      ['Donors Summary — Donor-wise Summary'],
      [],
      headers,
      ...rows.map((r) => [
        r.donor,
        r.purpose,
        r.mode,
        r.fy2023_24,
        r.fy2024_25,
        r.fy2025_26,
        r.fy2026_27,
        r.total,
        r.count,
        r.firstDate,
        r.lastDate,
      ]),
      [
        'Total',
        '',
        '',
        totals.fy2023_24,
        totals.fy2024_25,
        totals.fy2025_26,
        totals.fy2026_27,
        totals.total,
        totals.count,
        '',
        '',
      ],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [
      { wch: 28 },
      { wch: 28 },
      { wch: 12 },
      { wch: 13 },
      { wch: 13 },
      { wch: 13 },
      { wch: 13 },
      { wch: 15 },
      { wch: 9 },
      { wch: 14 },
      { wch: 14 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Donor-wise Summary');
    XLSX.writeFile(wb, 'donors-summary-donor-wise.xlsx');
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
  doc.text('Donors Summary — Donor-wise Summary', 28, 36);

  autoTable(doc, {
    startY: 52,
    margin: { left: 28, right: 28 },
    head: [headers],
    body: rows.map((r) => [
      r.donor,
      r.purpose,
      r.mode,
      formatInr(r.fy2023_24),
      formatInr(r.fy2024_25),
      formatInr(r.fy2025_26),
      formatInr(r.fy2026_27),
      formatInr(r.total),
      String(r.count),
      r.firstDate,
      r.lastDate,
    ]),
    foot: [
      [
        'Total',
        '',
        '',
        formatInr(totals.fy2023_24),
        formatInr(totals.fy2024_25),
        formatInr(totals.fy2025_26),
        formatInr(totals.fy2026_27),
        formatInr(totals.total),
        String(totals.count),
        '',
        '',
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
    columnStyles: {
      0: { halign: 'left' },
      1: { halign: 'left' },
      2: { halign: 'left' },
      3: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'right' },
      6: { halign: 'right' },
      7: { halign: 'right' },
      8: { halign: 'right' },
      9: { halign: 'left' },
      10: { halign: 'left' },
    },
  });

  doc.save('donors-summary-donor-wise.pdf');
}
