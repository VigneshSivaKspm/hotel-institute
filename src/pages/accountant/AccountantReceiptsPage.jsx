import { useState } from 'react';
import { Download, Eye, Printer } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { generateFeeReceiptPDF } from '../../services/exportService';
import { INSTITUTE_INFO, PAYMENT_MODES } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function AccountantReceiptsPage() {
  useDocumentTitle('Fee Receipts');
  const { core } = useErpStore();
  const [previewTxn, setPreviewTxn] = useState(null);

  const txns = core?.feeTransactions || [];
  const students = core?.students || [];
  const courses = core?.courses || [];

  const downloadPdf = (txn) => {
    const st = students.find((s) => s.id === txn.studentId);
    const crs = courses.find((c) => c.id === txn.courseId);
    generateFeeReceiptPDF(txn, st, crs);
  };

  const columns = [
    { key: 'receiptNo', label: 'Receipt No', sortable: true },
    { key: 'date', label: 'Date', sortable: true, render: (r) => formatDate(r.date) },
    { key: 'studentName', label: 'Student', sortable: true, render: (r) => <div><p className="font-semibold">{r.studentName}</p><p className="text-[11px] text-slate-500">{r.studentId}</p></div> },
    { key: 'feeHead', label: 'Fee Head' },
    { key: 'mode', label: 'Mode', sortable: true },
    { key: 'reference', label: 'Ref / UTR' },
    { key: 'amount', label: 'Amount', type: 'number', sortable: true, align: 'right', render: (r) => <strong className="text-emerald-700 tabular-nums">{formatCurrency(r.amount)}</strong> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) => (
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setPreviewTxn(r)} className="p-1.5 rounded hover:bg-blue-50 text-blue-600" aria-label={`Preview ${r.receiptNo}`}><Eye className="w-3.5 h-3.5" /></button>
          <button type="button" onClick={() => downloadPdf(r)} className="inline-flex items-center gap-1 rounded bg-navy-900 px-2 py-1 text-[11px] font-semibold text-white"><Download className="w-3 h-3" /> PDF</button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Fee Receipts Archive"
        subtitle="Search, preview, print, or download PDF fee receipts across all 1,000+ transactions."
        badge={`${txns.length} Receipts`}
      />

      <DataTable
        data={txns}
        columns={columns}
        caption="Official Fee Receipts"
        searchPlaceholder="Search receipt no, student name, UTR..."
        searchKeys={['receiptNo', 'studentName', 'studentId', 'reference']}
        filters={[{ key: 'mode', label: 'Payment Modes', options: PAYMENT_MODES }]}
        exportFileName="GrandElite_Fee_Receipts"
      />

      <ModalDialog
        open={Boolean(previewTxn)}
        onClose={() => setPreviewTxn(null)}
        title={`Official Receipt — ${previewTxn?.receiptNo}`}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold"><Printer className="w-3.5 h-3.5" /> Print</button>
            <button type="button" onClick={() => downloadPdf(previewTxn)} className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white"><Download className="w-3.5 h-3.5" /> Download PDF</button>
          </>
        }
      >
        {previewTxn && (
          <div className="rounded-xl border border-slate-200 p-5 space-y-4 text-xs">
            <div className="border-b border-slate-200 pb-3">
              <p className="font-bold text-navy-900 text-sm">{INSTITUTE_INFO.name}</p>
              <p className="text-slate-500">{INSTITUTE_INFO.address}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <p><span className="text-slate-500">Receipt No:</span> <strong>{previewTxn.receiptNo}</strong></p>
              <p><span className="text-slate-500">Date:</span> <strong>{formatDate(previewTxn.date)}</strong></p>
              <p><span className="text-slate-500">Student:</span> <strong>{previewTxn.studentName} ({previewTxn.studentId})</strong></p>
              <p><span className="text-slate-500">Course:</span> <strong>{previewTxn.courseName}</strong></p>
              <p><span className="text-slate-500">Payment Mode:</span> <strong>{previewTxn.mode}</strong></p>
              <p><span className="text-slate-500">UTR / Reference:</span> <strong>{previewTxn.reference}</strong></p>
            </div>
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 flex items-center justify-between">
              <span className="font-semibold text-emerald-900">{previewTxn.feeHead}</span>
              <strong className="text-base text-emerald-800 tabular-nums">{formatCurrency(previewTxn.amount)}</strong>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
