import { useState } from 'react';
import { Percent, Plus } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function AccountantDiscountsPage() {
  useDocumentTitle('Discounts & Fee Waivers');
  const { core, applyFeeDiscount } = useErpStore();
  const { showToast } = useToast();

  const discounts = core?.discounts || [];
  const students = core?.students || [];
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    studentId: students[0]?.id || '',
    reason: 'Early Bird / Sibling Concession',
    amount: 5000,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    applyFeeDiscount(form);
    showToast(`Applied ${formatCurrency(form.amount)} fee discount to student ledger.`, 'success');
    setOpen(false);
  };

  const columns = [
    { key: 'id', label: 'Waiver ID', sortable: true },
    { key: 'studentName', label: 'Student', sortable: true, render: (r) => `${r.studentName} (${r.studentId})` },
    { key: 'reason', label: 'Concession Reason', sortable: true },
    { key: 'approvedBy', label: 'Approved By' },
    { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
    { key: 'amount', label: 'Discount Amount', type: 'number', align: 'right', render: (r) => <strong className="text-blue-700">{formatCurrency(r.amount)}</strong> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status === 'Applied' ? 'Paid' : r.status} /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Fee Discounts & Waivers"
        subtitle="Apply early-bird, sibling, and special management fee concessions with instant ledger balance updates."
        actions={
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Apply Fee Discount
          </button>
        }
      />

      <DataTable data={discounts} columns={columns} caption="Applied Fee Discounts" searchPlaceholder="Search student, reason..." exportFileName="GrandElite_Discounts" />

      <ModalDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Apply Student Fee Discount"
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="disc-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Apply Waiver</button>
          </>
        }
      >
        <form id="disc-form" onSubmit={handleSubmit} className="space-y-3">
          <FormField label="Student">{(p) => <select {...p} value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className={inputClass}>{students.slice(0, 120).map((s) => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}</select>}</FormField>
          <FormField label="Discount Reason" required>{(p) => <input {...p} type="text" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Waiver Amount (₹)">{(p) => <input {...p} type="number" min="500" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
