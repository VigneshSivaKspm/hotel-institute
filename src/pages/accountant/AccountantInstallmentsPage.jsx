import { useState } from 'react';
import { CalendarClock, Layers, Plus } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { FeePaymentModal } from '../../modules/billing/FeePaymentModal';
import { addDaysISO, formatCurrency, formatDate, generateId, todayISO } from '../../utils/formatters';

export function AccountantInstallmentsPage() {
  useDocumentTitle('Installment Management');
  const { core, addCollectionItem, updateCollectionItem } = useErpStore();
  const { showToast } = useToast();

  const installments = core?.installments || [];
  const students = core?.students || [];

  const [createOpen, setCreateOpen] = useState(false);
  const [payStudentId, setPayStudentId] = useState('');
  const [payOpen, setPayOpen] = useState(false);

  const [form, setForm] = useState({
    studentId: students.find((s) => s.pendingFee > 0)?.id || students[0]?.id || '',
    installmentNo: 3,
    dueDate: addDaysISO(todayISO(), 15),
    amount: 25000,
  });

  const handleSave = (e) => {
    e.preventDefault();
    const st = students.find((s) => s.id === form.studentId);
    if (!st) return;
    const id = generateId('INS', installments, 3);
    addCollectionItem('installments', {
      id,
      studentId: st.id,
      studentName: st.name,
      batchId: st.batchId,
      installmentNo: Number(form.installmentNo),
      dueDate: form.dueDate,
      amount: Number(form.amount),
      status: 'Upcoming',
    });
    showToast(`Created installment schedule ${id} for ${st.name}`, 'success');
    setCreateOpen(false);
  };

  const columns = [
    { key: 'id', label: 'Plan ID', sortable: true },
    { key: 'studentName', label: 'Student', sortable: true, render: (r) => <div><p className="font-semibold">{r.studentName}</p><p className="text-[11px] text-slate-500">{r.studentId} • {r.batchId}</p></div> },
    { key: 'installmentNo', label: 'Inst #', type: 'number' },
    { key: 'dueDate', label: 'Due Date', sortable: true, render: (r) => formatDate(r.dueDate) },
    { key: 'amount', label: 'Installment Amount', type: 'number', sortable: true, align: 'right', render: (r) => <strong className="tabular-nums">{formatCurrency(r.amount)}</strong> },
    { key: 'status', label: 'Status', sortable: true, render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) =>
        r.status !== 'Paid' && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                updateCollectionItem('installments', r.id, { dueDate: addDaysISO(r.dueDate, 15), status: 'Upcoming' });
                showToast(`Extended due date by 15 days for ${r.id}`, 'info');
              }}
              className="rounded border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
            >
              +15d Grace
            </button>
            <button
              type="button"
              onClick={() => {
                setPayStudentId(r.studentId);
                setPayOpen(true);
              }}
              className="rounded bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-navy-800"
            >
              Collect
            </button>
          </div>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Installment Management"
        subtitle="Manage structured student fee installment plans, extend due dates, and record settlements."
        badge={`${installments.length} Schedules`}
        actions={
          <button type="button" onClick={() => setCreateOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Add Installment Plan
          </button>
        }
      />

      <DataTable
        data={installments}
        columns={columns}
        caption="Student Fee Installment Schedules"
        searchPlaceholder="Search student, plan ID..."
        filters={[{ key: 'status', label: 'Status', options: ['Upcoming', 'Overdue', 'Paid'] }]}
        exportFileName="GrandElite_Installments"
      />

      <ModalDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Schedule Fee Installment"
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setCreateOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="ins-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Save Plan</button>
          </>
        }
      >
        <form id="ins-form" onSubmit={handleSave} className="space-y-3">
          <FormField label="Student">{(p) => <select {...p} value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className={inputClass}>{students.slice(0, 120).map((s) => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}</select>}</FormField>
          <FormField label="Installment No">{(p) => <input {...p} type="number" min="1" value={form.installmentNo} onChange={(e) => setForm({ ...form, installmentNo: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Due Date">{(p) => <input {...p} type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Installment Amount (₹)">{(p) => <input {...p} type="number" min="500" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>

      <FeePaymentModal open={payOpen} onClose={() => setPayOpen(false)} initialStudentId={payStudentId} />
    </div>
  );
}
