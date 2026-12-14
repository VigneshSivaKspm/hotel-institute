import { useState } from 'react';
import { Plus, RefreshCcw } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { PAYMENT_MODES } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function AccountantRefundsPage() {
  useDocumentTitle('Refunds Management');
  const { core, processFeeRefund } = useErpStore();
  const { showToast } = useToast();

  const refunds = core?.refunds || [];
  const students = core?.students || [];
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    studentId: students[0]?.id || '',
    reason: 'Hostel Caution Deposit Refund',
    amount: 5000,
    mode: 'Bank Transfer (NEFT/RTGS)',
  });

  const handleSave = (e) => {
    e.preventDefault();
    processFeeRefund(form);
    showToast(`Processed refund of ${formatCurrency(form.amount)} and updated ledger.`, 'success');
    setOpen(false);
  };

  const columns = [
    { key: 'id', label: 'Refund ID', sortable: true },
    { key: 'studentName', label: 'Student', sortable: true, render: (r) => `${r.studentName} (${r.studentId})` },
    { key: 'reason', label: 'Refund Reason', sortable: true },
    { key: 'mode', label: 'Payment Mode' },
    { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
    { key: 'amount', label: 'Amount', type: 'number', align: 'right', render: (r) => <strong className="text-rose-700">{formatCurrency(r.amount)}</strong> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status="Paid" /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Fee & Security Deposit Refunds"
        subtitle="Process hostel caution deposits, excess fee refunds, and automatically update cash/bank outflows."
        actions={
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Process Refund
          </button>
        }
      />

      <DataTable data={refunds} columns={columns} caption="Processed Refunds" searchPlaceholder="Search student, reason..." exportFileName="GrandElite_Refunds" />

      <ModalDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Issue Student Refund"
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="refund-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Process Refund</button>
          </>
        }
      >
        <form id="refund-form" onSubmit={handleSave} className="space-y-3">
          <FormField label="Student">{(p) => <select {...p} value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className={inputClass}>{students.slice(0, 120).map((s) => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}</select>}</FormField>
          <FormField label="Refund Reason" required>{(p) => <input {...p} type="text" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Refund Amount (₹)">{(p) => <input {...p} type="number" min="100" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Mode">{(p) => <select {...p} value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} className={inputClass}>{PAYMENT_MODES.map((m) => <option key={m} value={m}>{m}</option>)}</select>}</FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
