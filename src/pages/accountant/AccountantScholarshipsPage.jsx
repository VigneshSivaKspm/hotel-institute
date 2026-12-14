import { useState } from 'react';
import { Award, Plus } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function AccountantScholarshipsPage() {
  useDocumentTitle('Scholarships Management');
  const { core, awardScholarship } = useErpStore();
  const { showToast } = useToast();

  const scholarships = core?.scholarships || [];
  const students = core?.students || [];
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    studentId: students[0]?.id || '',
    schemeName: 'Dean Merit Hospitality Scholarship',
    amount: 15000,
    approvedBy: 'Dr. Vikramaditya Oberoi',
  });

  const handleAward = (e) => {
    e.preventDefault();
    awardScholarship(form);
    showToast(`Awarded ${formatCurrency(form.amount)} scholarship and adjusted student fee balance.`, 'success');
    setModalOpen(false);
  };

  const totalAwarded = scholarships.reduce((s, x) => s + Number(x.amount || 0), 0);

  const columns = [
    { key: 'id', label: 'Grant ID', sortable: true },
    { key: 'studentName', label: 'Student', sortable: true, render: (r) => <div><p className="font-semibold">{r.studentName}</p><p className="text-[11px] text-slate-500">{r.studentId}</p></div> },
    { key: 'schemeName', label: 'Scholarship Scheme', sortable: true },
    { key: 'approvedBy', label: 'Sanctioned By' },
    { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
    { key: 'amount', label: 'Grant Amount', type: 'number', sortable: true, align: 'right', render: (r) => <strong className="text-emerald-700 tabular-nums">{formatCurrency(r.amount)}</strong> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Scholarships & Financial Aid"
        subtitle="Sanction merit, EWS, and industry-sponsored hospitality grants directly into student fee accounts."
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Award Scholarship
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <StatCard label="Total Scholarships Disbursed" value={formatCurrency(totalAwarded)} icon={Award} accent="gold" />
        <StatCard label="Beneficiary Students" value={scholarships.length} icon={Award} accent="navy" />
        <StatCard label="Avg Grant / Student" value={formatCurrency(Math.round(totalAwarded / Math.max(1, scholarships.length)))} icon={Award} accent="emerald" />
      </div>

      <DataTable data={scholarships} columns={columns} caption="Scholarship Disbursements" searchPlaceholder="Search student, scheme..." exportFileName="GrandElite_Scholarships" />

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Sanction Student Scholarship"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="sch-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Award &amp; Adjust Ledger</button>
          </>
        }
      >
        <form id="sch-form" onSubmit={handleAward} className="space-y-3">
          <FormField label="Recipient Student">{(p) => <select {...p} value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className={inputClass}>{students.slice(0, 120).map((s) => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}</select>}</FormField>
          <FormField label="Scholarship Scheme">{(p) => <input {...p} type="text" required value={form.schemeName} onChange={(e) => setForm({ ...form, schemeName: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Scholarship Amount (₹)">{(p) => <input {...p} type="number" min="1000" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
