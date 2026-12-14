import { useState } from 'react';
import { Building2, Plus, Trash2 } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { FormField, inputClass } from '../../components/FormField';
import { addDaysISO, formatCurrency, formatDate, generateId, todayISO } from '../../utils/formatters';

export function AdminInternshipsPage() {
  useDocumentTitle('Internship Management');
  const { core, addCollectionItem, updateCollectionItem, deleteCollectionItem } = useErpStore();
  const { showToast } = useToast();

  const internships = core?.internships || [];
  const students = core?.students || [];
  const partners = core?.partners || [];

  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    studentId: students[0]?.id || '',
    partnerId: partners[0]?.id || '',
    department: 'Front Office & Guest Relations',
    startDate: todayISO(),
    endDate: addDaysISO(todayISO(), 180),
    stipend: 12000,
    status: 'Ongoing',
  });

  const handleSave = (e) => {
    e.preventDefault();
    const st = students.find((s) => s.id === form.studentId);
    const prt = partners.find((p) => p.id === form.partnerId);
    if (!st || !prt) return;
    const id = generateId('INT', internships, 3);
    addCollectionItem('internships', {
      id,
      studentId: st.id,
      studentName: st.name,
      batchId: st.batchId,
      partnerId: prt.id,
      partnerName: prt.name,
      department: form.department,
      startDate: form.startDate,
      endDate: form.endDate,
      stipend: Number(form.stipend),
      mentorName: prt.hrContact,
      rating: '4.6',
      status: form.status,
    });
    showToast(`Assigned industrial internship ${id} for ${st.name}`, 'success');
    setModalOpen(false);
  };

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'studentName', label: 'Student', sortable: true, render: (r) => <div><p className="font-semibold">{r.studentName}</p><p className="text-[11px] text-slate-500">{r.studentId} • {r.batchId}</p></div> },
    { key: 'partnerName', label: 'Hotel Partner', sortable: true },
    { key: 'department', label: 'Rotation Dept', sortable: true },
    { key: 'startDate', label: 'Period', render: (r) => `${formatDate(r.startDate)} → ${formatDate(r.endDate)}` },
    { key: 'stipend', label: 'Stipend/mo', type: 'number', align: 'right', render: (r) => formatCurrency(r.stipend) },
    { key: 'status', label: 'Status', sortable: true, render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) => (
        <div className="flex items-center gap-1">
          {r.status !== 'Completed' && (
            <button
              type="button"
              onClick={() => {
                updateCollectionItem('internships', r.id, { status: 'Completed' });
                showToast(`Marked internship ${r.id} Completed`, 'success');
              }}
              className="rounded bg-emerald-50 border border-emerald-200 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
            >
              Complete
            </button>
          )}
          <button type="button" onClick={() => setDeleteTarget(r)} className="p-1.5 rounded hover:bg-red-50 text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Industrial Internship Management"
        subtitle="Manage mandatory 22-week hospitality industrial training placements across 25 hotel partners."
        badge={`${internships.length} Records`}
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Assign Internship
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
        <StatCard label="Total Internships" value={internships.length} icon={Building2} accent="navy" />
        <StatCard label="Ongoing Training" value={internships.filter((i) => i.status === 'Ongoing').length} icon={Building2} accent="blue" />
        <StatCard label="Completed Training" value={internships.filter((i) => i.status === 'Completed').length} icon={Building2} accent="emerald" />
      </div>

      <DataTable
        data={internships}
        columns={columns}
        caption="Industrial Internships"
        searchPlaceholder="Search student, hotel partner, department..."
        filters={[{ key: 'status', label: 'Status', options: ['Ongoing', 'Completed', 'Scheduled'] }]}
        exportFileName="GrandElite_Internships"
      />

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Assign Industrial Internship"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="int-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Assign</button>
          </>
        }
      >
        <form id="int-form" onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Student" className="sm:col-span-2">{(p) => <select {...p} value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className={inputClass}>{students.slice(0, 120).map((s) => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}</select>}</FormField>
          <FormField label="Hotel Partner" className="sm:col-span-2">{(p) => <select {...p} value={form.partnerId} onChange={(e) => setForm({ ...form, partnerId: e.target.value })} className={inputClass}>{partners.map((pt) => <option key={pt.id} value={pt.id}>{pt.name} ({pt.city})</option>)}</select>}</FormField>
          <FormField label="Department">{(p) => <select {...p} value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className={inputClass}><option value="Front Office & Guest Relations">Front Office &amp; Guest Relations</option><option value="Food Production & Bakery">Food Production &amp; Bakery</option><option value="F&B Service & Banquets">F&amp;B Service &amp; Banquets</option><option value="Housekeeping & Rooms Division">Housekeeping &amp; Rooms Division</option></select>}</FormField>
          <FormField label="Monthly Stipend (₹)">{(p) => <input {...p} type="number" value={form.stipend} onChange={(e) => setForm({ ...form, stipend: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Start Date">{(p) => <input {...p} type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="End Date">{(p) => <input {...p} type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Internship Record"
        message={`Delete internship ${deleteTarget?.id}?`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteCollectionItem('internships', deleteTarget.id);
          showToast(`Deleted internship ${deleteTarget.id}`, 'info');
        }}
      />
    </div>
  );
}
