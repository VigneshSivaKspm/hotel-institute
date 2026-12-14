import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { INSTITUTE_INFO } from '../utils/constants';
import { formatDate, formatDateTime } from '../utils/formatters';

function pdfCurrency(amount) {
  const num = Number(amount || 0);
  return `INR ${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(num)}`;
}

export function exportToExcel(rows, sheetName = 'Report', filename = 'report.xlsx') {
  const safeRows = rows && rows.length > 0 ? rows : [{ Info: 'No records available' }];
  const ws = XLSX.utils.json_to_sheet(safeRows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
  XLSX.writeFile(wb, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

export function exportMultiSheetExcel(sheets = [], filename = 'erp_workbook.xlsx') {
  const wb = XLSX.utils.book_new();
  sheets.forEach((s, idx) => {
    const safeData = s.data && s.data.length > 0 ? s.data : [{ Info: 'No records' }];
    const ws = XLSX.utils.json_to_sheet(safeData);
    XLSX.utils.book_append_sheet(wb, ws, (s.name || `Sheet${idx + 1}`).slice(0, 31));
  });
  XLSX.writeFile(wb, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

export function exportToCSV(rows, filename = 'export.csv') {
  const safeRows = rows && rows.length > 0 ? rows : [{ Info: 'No records available' }];
  const headers = Object.keys(safeRows[0]);
  const escapeCell = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvLines = [
    headers.map(escapeCell).join(','),
    ...safeRows.map((row) => headers.map((h) => escapeCell(row[h])).join(',')),
  ];
  const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function drawInstituteHeader(doc, title, subtitle, isSimulation = false) {
  const pageWidth = doc.internal.pageSize.getWidth();
  doc.setFillColor(15, 37, 68);
  doc.rect(0, 0, pageWidth, 26, 'F');
  doc.setFillColor(212, 166, 74);
  doc.rect(0, 26, pageWidth, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(INSTITUTE_INFO.name, 14, 11);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(219, 234, 254);
  doc.text(INSTITUTE_INFO.address, 14, 17);
  doc.text(`Generated: ${formatDateTime(new Date().toISOString())}`, 14, 22);

  if (isSimulation) {
    doc.setFillColor(245, 158, 11);
    doc.roundedRect(pageWidth - 78, 6, 64, 14, 2, 2, 'F');
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('TRAINING SIMULATION', pageWidth - 46, 12, { align: 'center' });
    doc.setFontSize(6.8);
    doc.text('NON-REAL TRANSACTION', pageWidth - 46, 16.8, { align: 'center' });
  }

  doc.setTextColor(15, 37, 68);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 14, 37);

  if (subtitle) {
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(subtitle, 14, 43);
  }

  return subtitle ? 48 : 44;
}

export function exportTableToPDF({
  title,
  subtitle = '',
  columns = [],
  rows = [],
  filename = 'report.pdf',
  orientation = 'landscape',
  isSimulation = false,
  footerNote = '',
}) {
  const doc = new jsPDF({ orientation, unit: 'mm', format: 'a4' });
  const startY = drawInstituteHeader(doc, title, subtitle, isSimulation);

  autoTable(doc, {
    startY,
    head: [columns],
    body: rows.length > 0 ? rows : [['No records found']],
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
      textColor: [15, 23, 42],
    },
    headStyles: {
      fillColor: [15, 37, 68],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    didDrawPage: (data) => {
      const pageCount = doc.internal.getNumberOfPages();
      const pageSize = doc.internal.pageSize;
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(
        footerNote || `${INSTITUTE_INFO.shortName} | Page ${data.pageNumber} of ${pageCount}`,
        14,
        pageSize.getHeight() - 8
      );
    },
  });

  doc.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
}

export function generateFeeReceiptPDF(txn, student, course) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  let y = drawInstituteHeader(doc, 'OFFICIAL FEE PAYMENT RECEIPT', `Receipt No: ${txn.receiptNo || txn.id}`);

  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, y, 182, 36, 2, 2, 'FD');

  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.text('Student Details', 18, y + 7);
  doc.text('Transaction Details', 110, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`Student Name: ${student?.name || txn.studentName}`, 18, y + 14);
  doc.text(`Student ID: ${student?.id || txn.studentId}`, 18, y + 20);
  doc.text(`Course: ${course?.name || txn.courseName || 'Hospitality Program'}`, 18, y + 26);
  doc.text(`Batch: ${student?.batchId || txn.batchId || '—'}`, 18, y + 32);

  doc.text(`Payment Date: ${formatDate(txn.date)}`, 110, y + 14);
  doc.text(`Payment Mode: ${txn.mode}`, 110, y + 20);
  doc.text(`Reference / UTR: ${txn.reference || 'N/A'}`, 110, y + 26);
  doc.text(`Academic Year: ${txn.academicYear || '2025-26'}`, 110, y + 32);

  y += 44;

  autoTable(doc, {
    startY: y,
    head: [['Particulars', 'Category', 'Amount']],
    body: [
      [txn.description || 'Academic & Practical Fee Installment', txn.feeHead || 'Tuition & Lab Fee', pdfCurrency(txn.amount)],
      ['Total Amount Paid', '', pdfCurrency(txn.amount)],
    ],
    headStyles: { fillColor: [15, 37, 68] },
    styles: { fontSize: 9, cellPadding: 3.5 },
  });

  const finalY = doc.lastAutoTable.finalY + 12;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(`Remaining Balance After Payment: ${pdfCurrency(student?.pendingFee ?? 0)}`, 14, finalY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('This is a computer-generated receipt issued by Grand Elite IHMCT Accounts Office.', 14, finalY + 12);
  doc.text('Authorized Signatory (Bursar Office)', 140, finalY + 28);

  doc.save(`Fee_Receipt_${txn.receiptNo || txn.id}.pdf`);
}

export function generateCertificatePDF(cert, student, course) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  // Outer Navy & Gold frame
  doc.setDrawColor(15, 37, 68);
  doc.setLineWidth(3);
  doc.rect(10, 10, w - 20, h - 20);
  doc.setDrawColor(212, 166, 74);
  doc.setLineWidth(1);
  doc.rect(14, 14, w - 28, h - 28);

  doc.setTextColor(15, 37, 68);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(INSTITUTE_INFO.name, w / 2, 34, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(INSTITUTE_INFO.affiliation, w / 2, 41, { align: 'center' });

  doc.setTextColor(184, 132, 35);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  doc.text('CERTIFICATE OF ACHIEVEMENT', w / 2, 62, { align: 'center' });

  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text('This is to proudly certify that', w / 2, 78, { align: 'center' });

  doc.setTextColor(15, 37, 68);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(student?.name || cert.studentName, w / 2, 93, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `Student ID: ${student?.id || cert.studentId}  |  Batch: ${student?.batchId || cert.batchId || 'N/A'}`,
    w / 2,
    103,
    { align: 'center' }
  );

  doc.setFontSize(12);
  doc.text(`has successfully fulfilled all academic and practical requirements for`, w / 2, 116, { align: 'center' });

  doc.setTextColor(15, 37, 68);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(cert.title || course?.name || 'Hospitality & Hotel Management Excellence', w / 2, 128, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Category: ${cert.type || 'Academic Certification'}  |  Grade / Standing: ${cert.grade || 'Distinction'}`,
    w / 2,
    139,
    { align: 'center' }
  );

  doc.setFontSize(9.5);
  doc.text(`Verification Code: ${cert.verificationCode || cert.id}`, 28, h - 32);
  doc.text(`Date of Issue: ${formatDate(cert.issueDate)}`, 28, h - 25);

  doc.line(w - 90, h - 36, w - 28, h - 36);
  doc.setFont('helvetica', 'bold');
  doc.text('Director & Principal', w - 59, h - 30, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.text('Grand Elite IHMCT', w - 59, h - 24, { align: 'center' });

  doc.save(`Certificate_${cert.id}.pdf`);
}

export function generateMarksheetPDF(student, course, marksList = []) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const startY = drawInstituteHeader(
    doc,
    'OFFICIAL STATEMENT OF MARKS',
    `${student?.name} (${student?.id}) — ${course?.name || student?.courseId}`
  );

  const body = marksList.map((m, idx) => [
    String(idx + 1),
    m.examTitle || m.subjectName || 'Subject',
    `${m.theoryMarks ?? 0} / ${m.theoryMax ?? 70}`,
    `${m.practicalMarks ?? 0} / ${m.practicalMax ?? 30}`,
    `${m.totalMarks ?? 0} / ${m.maxMarks ?? 100}`,
    m.grade || 'A',
    m.status || 'Pass',
  ]);

  autoTable(doc, {
    startY,
    head: [['#', 'Examination / Subject', 'Theory', 'Practical', 'Total', 'Grade', 'Result']],
    body: body.length > 0 ? body : [['1', 'No published exam marks yet', '-', '-', '-', '-', '-']],
    headStyles: { fillColor: [15, 37, 68] },
    styles: { fontSize: 8.5, cellPadding: 3 },
  });

  doc.save(`Marksheet_${student?.id || 'Student'}.pdf`);
}

export function generateResumePDF(resume) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const w = doc.internal.pageSize.getWidth();

  doc.setFillColor(15, 37, 68);
  doc.rect(0, 0, w, 34, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(resume.fullName || 'Hospitality Candidate', 14, 15);
  doc.setFontSize(10);
  doc.setTextColor(212, 166, 74);
  doc.text(resume.headline || 'Hospitality Management Graduate', 14, 22);
  doc.setFontSize(8.5);
  doc.setTextColor(226, 232, 240);
  doc.text(`${resume.email || ''}  |  ${resume.phone || ''}  |  ${resume.location || 'Mumbai, India'}`, 14, 29);

  let y = 44;
  const addSection = (heading, lines) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 37, 68);
    doc.text(heading, 14, y);
    doc.setDrawColor(212, 166, 74);
    doc.line(14, y + 1.5, w - 14, y + 1.5);
    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    lines.forEach((line) => {
      const wrapped = doc.splitTextToSize(String(line), w - 28);
      doc.text(wrapped, 14, y);
      y += wrapped.length * 4.8 + 1.5;
    });
    y += 3;
  };

  addSection('PROFESSIONAL SUMMARY', [resume.summary || '']);
  addSection('EDUCATION', [resume.education || '']);
  addSection('INDUSTRIAL INTERNSHIP & TRAINING', resume.experience?.length ? resume.experience : ['Completed practical hospitality modules']);
  addSection('HOSPITALITY & PMS COMPETENCIES', [resume.skills || '']);
  addSection('CERTIFICATIONS & ACHIEVEMENTS', resume.certifications?.length ? resume.certifications : ['Grand Elite IHMCT Verified Skill Passport']);

  doc.save(`Resume_${(resume.fullName || 'Student').replace(/\s+/g, '_')}.pdf`);
}

export function generateHotelInvoicePDF({
  invoiceNo,
  title = 'GUEST FOLIO / TAX INVOICE',
  guestName,
  roomNumber,
  checkIn,
  checkOut,
  items = [],
  subtotal = 0,
  taxAmount = 0,
  discount = 0,
  grandTotal = 0,
  paymentMode = 'Settled',
  studentName = 'Trainee',
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  let y = drawInstituteHeader(
    doc,
    `${title} (SIMULATED HOTEL FOLIO)`,
    `Invoice: ${invoiceNo}  |  Trainee Operator: ${studentName}`,
    true
  );

  // Diagonal simulation watermark
  doc.setTextColor(241, 245, 249);
  doc.setFontSize(34);
  doc.setFont('helvetica', 'bold');
  doc.text('TRAINING SIMULATION ONLY', 26, 155, { angle: 35 });

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Guest Name: ${guestName || 'Walk-in Guest'}`, 14, y);
  doc.text(`Room / Table: ${roomNumber || 'N/A'}`, 120, y);
  y += 6;
  if (checkIn) {
    doc.text(`Check-In: ${formatDate(checkIn)}   Check-Out: ${formatDate(checkOut || checkIn)}`, 14, y);
    y += 6;
  }
  doc.text(`Settlement Mode: ${paymentMode}`, 14, y);
  y += 6;

  autoTable(doc, {
    startY: y,
    head: [['Date / Code', 'Charge Description', 'Qty', 'Rate', 'Tax / GST', 'Total']],
    body: items.map((it) => [
      it.date || it.code || '-',
      it.description || it.name,
      String(it.qty || 1),
      pdfCurrency(it.rate ?? it.price ?? 0),
      pdfCurrency(it.tax ?? 0),
      pdfCurrency(it.total ?? (Number(it.qty || 1) * Number(it.rate ?? it.price ?? 0) + Number(it.tax || 0))),
    ]),
    headStyles: { fillColor: [15, 37, 68] },
    styles: { fontSize: 8.5, cellPadding: 2.8 },
  });

  const endY = doc.lastAutoTable.finalY + 8;
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`Subtotal: ${pdfCurrency(subtotal)}`, 135, endY);
  doc.text(`GST / Taxes: ${pdfCurrency(taxAmount)}`, 135, endY + 6);
  if (discount > 0) {
    doc.text(`Discount: -${pdfCurrency(discount)}`, 135, endY + 12);
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Grand Total: ${pdfCurrency(grandTotal)}`, 135, endY + (discount > 0 ? 19 : 13));

  doc.setFillColor(254, 243, 199);
  doc.rect(14, endY + 26, 182, 12, 'F');
  doc.setFontSize(8);
  doc.setTextColor(146, 64, 14);
  doc.text(
    'EDUCATIONAL TRAINING SIMULATION: Generated inside Grand Elite Virtual Hotel Practical Lab. Not valid for real fiscal/tax filing.',
    105,
    endY + 33,
    { align: 'center' }
  );

  doc.save(`Simulation_Invoice_${invoiceNo}.pdf`);
}

export function generateNightAuditPDF(audit, studentName) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const startY = drawInstituteHeader(
    doc,
    'NIGHT AUDIT & MANAGER FLASH REPORT',
    `Business Date: ${formatDate(audit.businessDate)}  |  Night Auditor: ${studentName}`,
    true
  );

  autoTable(doc, {
    startY,
    head: [['Operational Metric', 'Value']],
    body: [
      ['Total Hotel Rooms', String(audit.totalRooms)],
      ['Occupied Rooms Posted', String(audit.occupiedRooms)],
      ['Occupancy Percentage', `${audit.occupancyPct}%`],
      ['Average Daily Rate (ADR)', pdfCurrency(audit.adr)],
      ['RevPAR', pdfCurrency(audit.revpar)],
      ['Room Revenue Posted', pdfCurrency(audit.roomRevenue)],
      ['F&B / Restaurant Revenue', pdfCurrency(audit.fbRevenue)],
      ['Laundry & Misc Revenue', pdfCurrency(audit.laundryRevenue)],
      ['Total GST Collected (Simulated)', pdfCurrency(audit.totalTax)],
      ['Cash Drawer Closing Variance', pdfCurrency(audit.cashVariance)],
      ['Audit Status', audit.status || 'Completed'],
    ],
    headStyles: { fillColor: [15, 37, 68] },
    styles: { fontSize: 9, cellPadding: 3 },
  });

  doc.save(`Night_Audit_${audit.businessDate}.pdf`);
}
