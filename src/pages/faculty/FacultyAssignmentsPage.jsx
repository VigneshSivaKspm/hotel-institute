import { useState } from 'react';
import { CheckCircle2, ClipboardList, Plus, Trash2 } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { Tabs } from '../../components/Tabs';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { addDaysISO, formatDate, generateId, todayISO } from '../../utils/formatters';

export function FacultyAssignmentsPage() {
  useDocumentTitle('Assignments & Submissions');
  const { core, addCollectionItem, deleteCollectionItem, gradeAssignmentSubmission } = useErpStore();
  const { user } = useAuth();
  const { showToast } = useToast();

  const assignments = core?.assignments || [];
  const submissions = core?.assignmentSubmissions || [];
  const batches = core?.batches || [];

  const [tab, setTab] = useState('assignments');
  const [createOpen, setCreateOpen] = useState(false);
  const [gradeTarget, setGradeTarget] = useState(null);
  const [gradeForm, setGradeForm] = useState({ marks: 22, feedback: 'Well structured hospitality case report.' });
  const [form, setForm] = useState({
    title: '',
    batchId: batches[0]?.id || '',
    subjectName: 'Food Production & Culinary Foundations',
    dueDate: addDaysISO(todayISO(), 10),
    maxMarks: 25,
    instructions: '',
  });

  const handleCreate = (e) => {
    e.preventDefault();
    const batch = batches.find((b) => b.id === form.batchId);
    const id = generateId('ASN', assignments, 2);
    addCollectionItem('assignments', {
      id,
      title: form.title,
      courseId: batch?.courseId || '',
      batchId: form.batchId,
      subjectName: form.subjectName,
      facultyId: user?.linkedId || 'FAC-01',
      facultyName: user?.name || 'Faculty',
      dueDate: form.dueDate,
      maxMarks: Number(form.maxMarks),
      instructions: form.instructions,
    });
    showToast(`Created assignment ${id}`, 'success');
    setCreateOpen(false);
  };

  const handleGrade = (e) => {
    e.preventDefault();
    gradeAssignmentSubmission(gradeTarget.id, gradeForm.marks, gradeForm.feedback);
    showToast(`Graded submission for ${gradeTarget.studentName}`, 'success');
    setGradeTarget(null);
  };

  const asnCols = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'title', label: 'Assignment Title', sortable: true },
    { key: 'batchId', label: 'Batch', sortable: true },
    { key: 'subjectName', label: 'Subject' },
    { key: 'dueDate', label: 'Due Date', render: (r) => formatDate(r.dueDate) },
    { key: 'maxMarks', label: 'Max Marks', type: 'number' },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) => (
        <button type="button" onClick={() => deleteCollectionItem('assignments', r.id)} className="p-1.5 rounded hover:bg-red-50 text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
      ),
    },
  ];

  const subCols = [
    { key: 'id', label: 'Sub ID', sortable: true },
    { key: 'studentName', label: 'Student', sortable: true, render: (r) => `${r.studentName} (${r.studentId})` },
    { key: 'assignmentId', label: 'Assignment' },
    { key: 'submittedDate', label: 'Submitted', render: (r) => formatDate(r.submittedDate) },
    { key: 'responseText', label: 'Submission Notes' },
    { key: 'marksObtained', label: 'Score', render: (r) => (r.marksObtained !== null ? <strong>{r.marksObtained}/25</strong> : 'Pending') },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Grade',
      noExport: true,
      render: (r) => (
        <button
          type="button"
          onClick={() => {
            setGradeTarget(r);
            setGradeForm({ marks: r.marksObtained ?? 22, feedback: r.feedback || 'Great work on hospitality SOP analysis.' });
          }}
          className="inline-flex items-center gap-1 rounded bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-white"
        >
          <CheckCircle2 className="w-3 h-3" /> {r.status === 'Graded' ? 'Edit Grade' : 'Grade'}
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Assignments & Student Submissions"
        subtitle="Create batch coursework assignments and evaluate student submissions with remarks."
        actions={
          <button type="button" onClick={() => setCreateOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Create Assignment
          </button>
        }
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { key: 'assignments', label: 'Published Assignments', count: assignments.length, icon: ClipboardList },
          { key: 'submissions', label: 'Student Submissions', count: submissions.length },
        ]}
      />

      {tab === 'assignments' ? (
        <DataTable data={assignments} columns={asnCols} caption="Faculty Assignments" searchPlaceholder="Search assignment title, batch..." exportFileName="Faculty_Assignments" />
      ) : (
        <DataTable data={submissions} columns={subCols} caption="Assignment Submissions" searchPlaceholder="Search student, assignment ID..." exportFileName="Assignment_Submissions" />
      )}

      <ModalDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New Assignment"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setCreateOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="asn-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Create</button>
          </>
        }
      >
        <form id="asn-form" onSubmit={handleCreate} className="space-y-3">
          <FormField label="Title" required>{(p) => <input {...p} type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} />}</FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Target Batch">{(p) => <select {...p} value={form.batchId} onChange={(e) => setForm({ ...form, batchId: e.target.value })} className={inputClass}>{batches.map((b) => <option key={b.id} value={b.id}>{b.code}</option>)}</select>}</FormField>
            <FormField label="Due Date">{(p) => <input {...p} type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className={inputClass} />}</FormField>
          </div>
          <FormField label="Subject">{(p) => <input {...p} type="text" value={form.subjectName} onChange={(e) => setForm({ ...form, subjectName: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Instructions" required>{(p) => <textarea {...p} rows={3} value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>

      <ModalDialog
        open={Boolean(gradeTarget)}
        onClose={() => setGradeTarget(null)}
        title={`Grade Submission — ${gradeTarget?.studentName}`}
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setGradeTarget(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="grade-asn-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Save Grade</button>
          </>
        }
      >
        <form id="grade-asn-form" onSubmit={handleGrade} className="space-y-3">
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700">{gradeTarget?.responseText}</div>
          <FormField label="Marks Obtained (Out of 25)" required>{(p) => <input {...p} type="number" min="0" max="25" value={gradeForm.marks} onChange={(e) => setGradeForm({ ...gradeForm, marks: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Faculty Feedback">{(p) => <textarea {...p} rows={2} value={gradeForm.feedback} onChange={(e) => setGradeForm({ ...gradeForm, feedback: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
