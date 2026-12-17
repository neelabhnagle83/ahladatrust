import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { formatInr } from '../data/financePeriods';
import type {
  BankReceiptTransaction,
  CashReceiptTransaction,
  FinancialYearReceiptRow,
  PersonWiseFyRow,
  PersonWiseReceiptRow,
  RoleWiseTotalRow,
} from '../data/receiptsSummary';

export function exportPersonWiseReceipts(
  format: 'excel' | 'pdf',
  rows: PersonWiseReceiptRow[],
  totals: { bank: number; cash: number; totalReceived: number; entries: number }
): void {
  const headers = [
    'Role',
    'Name',
    'Bank (Rs.)',
    'Cash (Rs.)',
    'Total Received (Rs.)',
    'Entries',
    'First Date',
    'Last Date',
  ];

  if (format === 'excel') {
    const data: (string | number)[][] = [
      ['Founders & Managing Trustees – Receipts Summary: Person-wise Receipts'],
      [],
      headers,
      ...rows.map((r) => [
        r.role,
        r.name,
        r.bank,
        r.cash,
        r.totalReceived,
        r.entries,
        r.firstDate,
        r.lastDate,
      ]),
      [
        'Total',
        '',
        totals.bank,
        totals.cash,
        totals.totalReceived,
        totals.entries,
        '',
        '',
      ],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [
      { wch: 18 },
      { wch: 22 },
      { wch: 15 },
      { wch: 15 },
      { wch: 20 },
      { wch: 10 },
      { wch: 14 },
      { wch: 14 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Person-wise Receipts');
    XLSX.writeFile(wb, 'receipts-summary-person-wise.xlsx');
    return;
  }

  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 24);
  doc.text('Receipts Summary — Person-wise Receipts', 32, 38);

  autoTable(doc, {
    startY: 54,
    margin: { left: 32, right: 32 },
    head: [headers],
    body: rows.map((r) => [
      r.role,
      r.name,
      formatInr(r.bank),
      formatInr(r.cash),
      formatInr(r.totalReceived),
      String(r.entries),
      r.firstDate,
      r.lastDate,
    ]),
    foot: [
      [
        'Total',
        '',
        formatInr(totals.bank),
        formatInr(totals.cash),
        formatInr(totals.totalReceived),
        String(totals.entries),
        '',
        '',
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
      1: { halign: 'left' },
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'right' },
      6: { halign: 'left' },
      7: { halign: 'left' },
    },
  });

  doc.save('receipts-summary-person-wise.pdf');
}

export function exportRoleWiseTotals(
  format: 'excel' | 'pdf',
  rows: RoleWiseTotalRow[],
  total: { bank: number; cash: number; totalReceived: number }
): void {
  const headers = ['Role', 'Bank (Rs.)', 'Cash (Rs.)', 'Total Received (Rs.)'];

  if (format === 'excel') {
    const data: (string | number)[][] = [
      ['Founders & Managing Trustees – Receipts Summary: Role-wise Total'],
      [],
      headers,
      ...rows.map((r) => [r.role, r.bank, r.cash, r.totalReceived]),
      ['Total', total.bank, total.cash, total.totalReceived],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [{ wch: 22 }, { wch: 16 }, { wch: 16 }, { wch: 20 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Role-wise Total');
    XLSX.writeFile(wb, 'receipts-summary-role-wise.xlsx');
    return;
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 24);
  doc.text('Receipts Summary — Role-wise Total', 36, 40);

  autoTable(doc, {
    startY: 58,
    margin: { left: 36, right: 36 },
    head: [headers],
    body: rows.map((r) => [
      r.role,
      formatInr(r.bank),
      formatInr(r.cash),
      formatInr(r.totalReceived),
    ]),
    foot: [
      [
        'Total',
        formatInr(total.bank),
        formatInr(total.cash),
        formatInr(total.totalReceived),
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

  doc.save('receipts-summary-role-wise.pdf');
}

export function exportFyWiseReceipts(
  format: 'excel' | 'pdf',
  rows: FinancialYearReceiptRow[],
  total: { bank: number; cash: number; total: number }
): void {
  const headers = ['Financial Year', 'Bank (Rs.)', 'Cash (Rs.)', 'Total (Rs.)'];

  if (format === 'excel') {
    const data: (string | number)[][] = [
      ['Founders & Managing Trustees – Receipts Summary: Financial Year-wise'],
      [],
      headers,
      ...rows.map((r) => [r.financialYear, r.bank, r.cash, r.total]),
      ['Total', total.bank, total.cash, total.total],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [{ wch: 18 }, { wch: 16 }, { wch: 16 }, { wch: 16 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Financial Year-wise');
    XLSX.writeFile(wb, 'receipts-summary-financial-year-wise.xlsx');
    return;
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 24);
  doc.text('Receipts Summary — Financial Year-wise', 36, 40);

  autoTable(doc, {
    startY: 58,
    margin: { left: 36, right: 36 },
    head: [headers],
    body: rows.map((r) => [
      r.financialYear,
      formatInr(r.bank),
      formatInr(r.cash),
      formatInr(r.total),
    ]),
    foot: [
      [
        'Total',
        formatInr(total.bank),
        formatInr(total.cash),
        formatInr(total.total),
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

  doc.save('receipts-summary-financial-year-wise.pdf');
}

export function exportPersonWiseFyReceipts(
  format: 'excel' | 'pdf',
  rows: PersonWiseFyRow[],
  totals: {
    fy2023_24: number;
    fy2024_25: number;
    fy2025_26: number;
    fy2026_27: number;
    total: number;
  }
): void {
  const headers = [
    'Role',
    'Name',
    '2023–24',
    '2024–25',
    '2025–26',
    '2026–27',
    'Total',
  ];

  if (format === 'excel') {
    const data: (string | number)[][] = [
      [
        'Founders & Managing Trustees – Receipts Summary: Financial Year-wise Person-wise',
      ],
      [],
      headers,
      ...rows.map((r) => [
        r.role,
        r.name,
        r.fy2023_24,
        r.fy2024_25,
        r.fy2025_26,
        r.fy2026_27,
        r.total,
      ]),
      [
        'Total',
        '',
        totals.fy2023_24,
        totals.fy2024_25,
        totals.fy2025_26,
        totals.fy2026_27,
        totals.total,
      ],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [
      { wch: 18 },
      { wch: 22 },
      { wch: 14 },
      { wch: 14 },
      { wch: 14 },
      { wch: 14 },
      { wch: 16 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'FY Person-wise');
    XLSX.writeFile(wb, 'receipts-summary-fy-person-wise.xlsx');
    return;
  }

  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 24);
  doc.text('Receipts Summary — Financial Year-wise Person-wise', 32, 38);

  autoTable(doc, {
    startY: 54,
    margin: { left: 32, right: 32 },
    head: [headers],
    body: rows.map((r) => [
      r.role,
      r.name,
      formatInr(r.fy2023_24),
      formatInr(r.fy2024_25),
      formatInr(r.fy2025_26),
      formatInr(r.fy2026_27),
      formatInr(r.total),
    ]),
    foot: [
      [
        'Total',
        '',
        formatInr(totals.fy2023_24),
        formatInr(totals.fy2024_25),
        formatInr(totals.fy2025_26),
        formatInr(totals.fy2026_27),
        formatInr(totals.total),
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
      1: { halign: 'left' },
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'right' },
      6: { halign: 'right' },
    },
  });

  doc.save('receipts-summary-fy-person-wise.pdf');
}

export function exportBankReceipts(
  format: 'excel' | 'pdf',
  rows: BankReceiptTransaction[],
  totalAmount: number
): void {
  const headers = ['#', 'Date', 'Role', 'Name', 'Ref / Cheque No.', 'Amount (Rs.)'];

  if (format === 'excel') {
    const data: (string | number)[][] = [
      ['Founders & Managing Trustees – Bank Receipts (Bank Statement)'],
      [],
      headers,
      ...rows.map((r) => [
        r.seq,
        r.dateStr,
        r.role,
        r.name,
        r.refChequeNo,
        r.amount,
      ]),
      ['Total', '', '', '', '', totalAmount],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [
      { wch: 6 },
      { wch: 14 },
      { wch: 18 },
      { wch: 20 },
      { wch: 48 },
      { wch: 16 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Bank Receipts');
    XLSX.writeFile(wb, 'receipts-summary-bank-receipts.xlsx');
    return;
  }

  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 24);
  doc.text('Receipts Summary — Bank Receipts', 30, 38);

  autoTable(doc, {
    startY: 54,
    margin: { left: 30, right: 30 },
    head: [headers],
    body: rows.map((r) => [
      String(r.seq),
      r.dateStr,
      r.role,
      r.name,
      r.refChequeNo,
      formatInr(r.amount),
    ]),
    foot: [['Total', '', '', '', '', formatInr(totalAmount)]],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8,
      cellPadding: 5.5,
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
      2: { halign: 'left' },
      3: { halign: 'left' },
      4: { halign: 'left' },
      5: { halign: 'right' },
    },
  });

  doc.save('receipts-summary-bank-receipts.pdf');
}

export function exportCashReceipts(
  format: 'excel' | 'pdf',
  rows: CashReceiptTransaction[],
  totalAmount: number
): void {
  const headers = [
    '#',
    'Date',
    'Role',
    'Name (Received From)',
    'Sub Head',
    'Received Through',
    'Amount (Rs.)',
  ];

  if (format === 'excel') {
    const data: (string | number)[][] = [
      ['Founders & Managing Trustees – Cash Receipts (Cash Ledger)'],
      [],
      headers,
      ...rows.map((r) => [
        r.seq,
        r.dateStr,
        r.role,
        r.name,
        r.subHead,
        r.receivedThrough,
        r.amount,
      ]),
      ['Total', '', '', '', '', '', totalAmount],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [
      { wch: 6 },
      { wch: 14 },
      { wch: 18 },
      { wch: 22 },
      { wch: 30 },
      { wch: 24 },
      { wch: 16 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Cash Receipts');
    XLSX.writeFile(wb, 'receipts-summary-cash-receipts.xlsx');
    return;
  }

  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 24);
  doc.text('Receipts Summary — Cash Receipts', 30, 38);

  autoTable(doc, {
    startY: 54,
    margin: { left: 30, right: 30 },
    head: [headers],
    body: rows.map((r) => [
      String(r.seq),
      r.dateStr,
      r.role,
      r.name,
      r.subHead,
      r.receivedThrough,
      formatInr(r.amount),
    ]),
    foot: [['Total', '', '', '', '', '', formatInr(totalAmount)]],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8,
      cellPadding: 5.5,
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
      2: { halign: 'left' },
      3: { halign: 'left' },
      4: { halign: 'left' },
      5: { halign: 'left' },
      6: { halign: 'right' },
    },
  });

  doc.save('receipts-summary-cash-receipts.pdf');
}
