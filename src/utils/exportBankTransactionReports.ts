import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import type {
  BankLedgerTransaction,
  HeadWiseSummaryRow,
  PenaltyChargeTransaction,
  PenaltyFySummaryRow,
  PersonAdvancePositionRow,
} from '../data/bankTransactionSummary';
import { formatInr } from '../data/financePeriods';

export function exportHeadWiseSummary(
  format: 'excel' | 'pdf',
  rows: HeadWiseSummaryRow[],
  totals: { entries: number; received: number; paid: number }
): void {
  const headers = [
    'Head of Account',
    'No. of Entries',
    'Received (Rs.)',
    'Paid (Rs.)',
    'First Date',
    'Last Date',
  ];

  if (format === 'excel') {
    const data: (string | number)[][] = [
      ['Cash, Advance & Penalty Charges Summary — Head-wise Summary'],
      [],
      headers,
      ...rows.map((r) => [
        r.headOfAccount,
        r.entries,
        r.received ?? '—',
        r.paid ?? '—',
        r.firstDate,
        r.lastDate,
      ]),
      ['Total', totals.entries, totals.received, totals.paid, '—', '—'],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [
      { wch: 22 },
      { wch: 14 },
      { wch: 16 },
      { wch: 16 },
      { wch: 14 },
      { wch: 14 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Head-wise Summary');
    XLSX.writeFile(wb, 'bank-summary-head-wise.xlsx');
    return;
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 24);
  doc.text('Cash, Advance & Penalty Charges — Head-wise Summary', 36, 40);

  autoTable(doc, {
    startY: 58,
    margin: { left: 36, right: 36 },
    head: [headers],
    body: rows.map((r) => [
      r.headOfAccount,
      String(r.entries),
      r.received !== null ? formatInr(r.received) : '—',
      r.paid !== null ? formatInr(r.paid) : '—',
      r.firstDate,
      r.lastDate,
    ]),
    foot: [
      [
        'Total',
        String(totals.entries),
        formatInr(totals.received),
        formatInr(totals.paid),
        '—',
        '—',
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
      4: { halign: 'left' },
      5: { halign: 'left' },
    },
  });

  doc.save('bank-summary-head-wise.pdf');
}

export function exportPersonAdvancePositions(
  format: 'excel' | 'pdf',
  rows: PersonAdvancePositionRow[],
  totals: Omit<PersonAdvancePositionRow, 'name'>
): void {
  const headers = [
    'Name',
    'Advance Paid (Rs.)',
    'Advance Returned (Rs.)',
    'Balance Advance (Paid − Returned)',
    'Cash Withdrawn (Rs.)',
  ];

  if (format === 'excel') {
    const data: (string | number)[][] = [
      ['Cash, Advance & Penalty Charges Summary — Person-wise Advance Position'],
      [],
      headers,
      ...rows.map((r) => [
        r.name,
        r.advancePaid,
        r.advanceReturned,
        r.balanceAdvance,
        r.cashWithdrawn,
      ]),
      [
        'Total',
        totals.advancePaid,
        totals.advanceReturned,
        totals.balanceAdvance,
        totals.cashWithdrawn,
      ],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [
      { wch: 22 },
      { wch: 20 },
      { wch: 22 },
      { wch: 30 },
      { wch: 22 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Advance Position');
    XLSX.writeFile(wb, 'person-wise-advance-position.xlsx');
    return;
  }

  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 24);
  doc.text('Person-wise Advance Position', 36, 40);

  autoTable(doc, {
    startY: 58,
    margin: { left: 36, right: 36 },
    head: [headers],
    body: rows.map((r) => [
      r.name,
      formatInr(r.advancePaid),
      formatInr(r.advanceReturned),
      formatInr(r.balanceAdvance),
      formatInr(r.cashWithdrawn),
    ]),
    foot: [
      [
        'Total',
        formatInr(totals.advancePaid),
        formatInr(totals.advanceReturned),
        formatInr(totals.balanceAdvance),
        formatInr(totals.cashWithdrawn),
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
    },
  });

  doc.save('person-wise-advance-position.pdf');
}

export function exportBankLedgerTab(
  format: 'excel' | 'pdf',
  title: string,
  filenameSlug: string,
  rows: BankLedgerTransaction[],
  totalAmount: number
): void {
  const headers = [
    '#',
    'Date',
    'Name of the Agency',
    'Ref / Cheque No.',
    'Amount (Rs.)',
    'Narration',
  ];

  if (format === 'excel') {
    const data: (string | number)[][] = [
      [`Cash, Advance & Penalty Charges Summary — ${title}`],
      [],
      headers,
      ...rows.map((r) => [
        r.seq,
        r.dateStr,
        r.agencyOrName,
        r.refChequeNo,
        r.amount,
        r.narration,
      ]),
      ['Total', '', '', '', totalAmount, ''],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [
      { wch: 6 },
      { wch: 14 },
      { wch: 24 },
      { wch: 24 },
      { wch: 15 },
      { wch: 48 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, title.slice(0, 31));
    XLSX.writeFile(wb, `${filenameSlug}.xlsx`);
    return;
  }

  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 24);
  doc.text(`Cash, Advance & Penalty Charges — ${title}`, 30, 38);

  autoTable(doc, {
    startY: 54,
    margin: { left: 30, right: 30 },
    head: [headers],
    body: rows.map((r) => [
      String(r.seq),
      r.dateStr,
      r.agencyOrName,
      r.refChequeNo,
      formatInr(r.amount),
      r.narration,
    ]),
    foot: [['Total', '', '', '', formatInr(totalAmount), '']],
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
      4: { halign: 'right' },
      5: { halign: 'left' },
    },
  });

  doc.save(`${filenameSlug}.pdf`);
}

export function exportPenaltyTransactions(
  format: 'excel' | 'pdf',
  rows: PenaltyChargeTransaction[],
  totals: { charged: number; credited: number; net: number }
): void {
  const headers = [
    '#',
    'Date',
    'Bank Description',
    'Sub Head',
    'Charged / Paid (Rs.)',
    'Credited / Received (Rs.)',
    'Net (Rs.)',
  ];

  if (format === 'excel') {
    const data: (string | number)[][] = [
      ['Cash, Advance & Penalty Charges Summary — Penalty Charges'],
      [],
      headers,
      ...rows.map((r) => [
        r.seq,
        r.dateStr,
        r.bankDescription,
        r.subHead,
        r.charged,
        r.credited,
        r.net,
      ]),
      ['Total', '', '', '', totals.charged, totals.credited, totals.net],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [
      { wch: 6 },
      { wch: 14 },
      { wch: 42 },
      { wch: 24 },
      { wch: 20 },
      { wch: 24 },
      { wch: 14 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Penalty Charges');
    XLSX.writeFile(wb, 'penalty-charges-transactions.xlsx');
    return;
  }

  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 24);
  doc.text('Penalty Charges — Transaction Details', 30, 38);

  autoTable(doc, {
    startY: 54,
    margin: { left: 30, right: 30 },
    head: [headers],
    body: rows.map((r) => [
      String(r.seq),
      r.dateStr,
      r.bankDescription,
      r.subHead,
      formatInr(r.charged),
      formatInr(r.credited),
      formatInr(r.net),
    ]),
    foot: [
      [
        'Total',
        '',
        '',
        '',
        formatInr(totals.charged),
        formatInr(totals.credited),
        formatInr(totals.net),
      ],
    ],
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
      4: { halign: 'right' },
      5: { halign: 'right' },
      6: { halign: 'right' },
    },
  });

  doc.save('penalty-charges-transactions.pdf');
}

export function exportPenaltyFySummary(
  format: 'excel' | 'pdf',
  rows: PenaltyFySummaryRow[],
  totals: Omit<PenaltyFySummaryRow, 'financialYear'>
): void {
  const headers = [
    'Financial Year (April–March)',
    'No. of Entries',
    'Charged (Rs.)',
    'Credited (Rs.)',
    'Net (Rs.)',
  ];

  if (format === 'excel') {
    const data: (string | number)[][] = [
      ['Penalty Charges — Financial Year-wise'],
      [],
      headers,
      ...rows.map((r) => [
        r.financialYear,
        r.entries,
        r.charged,
        r.credited,
        r.net,
      ]),
      ['Total', totals.entries, totals.charged, totals.credited, totals.net],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [
      { wch: 28 },
      { wch: 15 },
      { wch: 16 },
      { wch: 16 },
      { wch: 14 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Penalty FY Summary');
    XLSX.writeFile(wb, 'penalty-charges-financial-year-wise.xlsx');
    return;
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 24);
  doc.text('Penalty Charges — Financial Year-wise', 36, 40);

  autoTable(doc, {
    startY: 58,
    margin: { left: 36, right: 36 },
    head: [headers],
    body: rows.map((r) => [
      r.financialYear,
      String(r.entries),
      formatInr(r.charged),
      formatInr(r.credited),
      formatInr(r.net),
    ]),
    foot: [
      [
        'Total',
        String(totals.entries),
        formatInr(totals.charged),
        formatInr(totals.credited),
        formatInr(totals.net),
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
    },
  });

  doc.save('penalty-charges-financial-year-wise.pdf');
}
