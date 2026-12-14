import { useState } from 'react';
import { FileCheck2, Plus, Trash2 } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { Tabs } from '../../components/Tabs';
import { ModalDialog } from '../../components/ModalDialog';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { FormField, inputClass } from '../../components/FormField';
import { MarksEntryPanel } from '../../modules/examinations/MarksEntryPanel';
import { formatDate, generateId, todayISO } from '../../utils/formatters';

export function AdminExaminationsPage() {
  useDocumentTitle('Examination Management');
  const { core, addCollectionItem, deleteCollectionItem } = useErpStore();
  const { showToast } = useToast();

  const [tab, setTab] = useState('schedule');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const exams = core?.exams || [];
  const batches = core?.batches || [];
  const subjects = core?.subjects || [];

  const [form, setForm] = useState({
    title: '',
    batchId: batches[0]?.id || '',
    subjectName: subjects[0]?.name || '',
    examDate: todayISO(),
    type: 'Theory + Practical',
    theoryMax: 70,
    practicalMax: 30,
  });

  const handleSave = (e) => {
    e.preventDefault();
    const batch = batches.find((b) => b.id === form.batchId);
    const id = generateId('EXM', exams, 2);
    addCollectionItem('exams', {
      id,
      ...form,
      courseId: batch?.courseId || '',
      batchCode: batch?.code || '',
      theoryMax: Number(form.theoryMax),
      practicalMax: Number(form.practicalMax),
      maxMarks: Number(form.theoryMax) + Number(form.practicalMax),
      status: 'Scheduled',
    });
    showToast(`Scheduled examination ${id}`, 'success');
    setModalOpen(false);
  };

  const columns = [
    { key: 'id', label: 'Exam ID', sortable: true },
    { key: 'title', label: 'Examination Title', sortable: true },
    { key: 'batchCode', label: 'Batch', sortable: true },
    { key: 'subjectName', label: 'Subject', sortable: true },
    { key: 'examDate', label: 'Date', sortable: true, render: (r) => formatDate(r.examDate) },
    { key: 'type', label: 'Format' },
    { key: 'status', label: 'Status', sortable: true, render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) => (
        <button type="button" onClick={() => setDeleteTarget(r)} className="p-1.5 rounded hover:bg-red-50 text-red-600" aria-label={`Delete ${r.id}`}>
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Examination Management"
        subtitle="Schedule theory & practical viva examinations, enter student marks, and publish official results."
        badge={`${exams.length} Exams`}
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Schedule Exam
          </button>
        }
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { key: 'schedule', label: 'Examination Schedule', count: exams.length, icon: FileCheck2 },
          { key: 'marks', label: 'Marks Entry & Publishing' },
        ]}
      />

      {tab === 'schedule' ? (
        <DataTable data={exams} columns={columns} caption="Examination Schedule" searchPlaceholder="Search exam, batch, subject..." exportFileName="GrandElite_Examinations" />
      ) : (
        <MarksEntryPanel />
      )}

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule Examination"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="exam-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Schedule</button>
          </>
        }
      >
        <form id="exam-form" onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Exam Title" required className="sm:col-span-2">{(p) => <input {...p} type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} placeholder="e.g. End-Sem Practical Culinary Viva" />}</FormField>
          <FormField label="Batch">{(p) => <select {...p} value={form.batchId} onChange={(e) => setForm({ ...form, batchId: e.target.value })} className={inputClass}>{batches.map((b) => <option key={b.id} value={b.id}>{b.code}</option>)}</select>}</FormField>
          <FormField label="Subject">{(p) => <select {...p} value={form.subjectName} onChange={(e) => setForm({ ...form, subjectName: e.target.value })} className={inputClass}>{subjects.slice(0, 10).map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}</select>}</FormField>
          <FormField label="Date">{(p) => <input {...p} type="date" value={form.examDate} onChange={(e) => setForm({ ...form, examDate: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Format">{(p) => <select {...p} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={inputClass}><option value="Theory + Practical">Theory + Practical</option><option value="Practical & Viva">Practical &amp; Viva</option></select>}</FormField>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Examination"
        message={`Remove ${deleteTarget?.title}?`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteCollectionItem('exams', deleteTarget.id);
          showToast(`Deleted exam ${deleteTarget.id}`, 'info');
        }}
      />
    </div>
  );
}
