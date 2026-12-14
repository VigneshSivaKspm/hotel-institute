import { useState } from 'react';
import { FileCheck2, Plus, Trash2 } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { formatDate, generateId } from '../../utils/formatters';

export function FacultyExamsPage() {
  useDocumentTitle('Online Examinations');
  const { core, addCollectionItem, updateCollectionItem, deleteCollectionItem } = useErpStore();
  const { showToast } = useToast();

  const tests = core?.onlineTests || [];
  const attempts = core?.onlineTestAttempts || [];
  const batches = core?.batches || [];

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    batchId: batches[0]?.id || 'BAT-01',
    durationMinutes: 15,
    qText: 'Which GST rate applies to standard hotel room tariffs between ₹1,001 and ₹7,500?',
    optA: '5% GST',
    optB: '12% GST (6% CGST + 6% SGST)',
    optC: '18% GST',
    optD: '0% Exempt',
    correctIndex: 1,
  });

  const handleSave = (e) => {
    e.preventDefault();
    const id = generateId('TST', tests, 2);
    addCollectionItem('onlineTests', {
      id,
      title: form.title,
      courseId: 'CRS-01',
      batchId: form.batchId,
      durationMinutes: Number(form.durationMinutes),
      maxMarks: 10,
      published: true,
      questions: [
        {
          id: 'Q1',
          question: form.qText,
          options: [form.optA, form.optB, form.optC, form.optD],
          correctIndex: Number(form.correctIndex),
          marks: 10,
        },
      ],
    });
    showToast(`Published online examination ${id}`, 'success');
    setOpen(false);
  };

  const attemptCols = [
    { key: 'id', label: 'Attempt ID', sortable: true },
    { key: 'studentName', label: 'Student', sortable: true, render: (r) => `${r.studentName} (${r.studentId})` },
    { key: 'testId', label: 'Test ID', sortable: true },
    { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
    { key: 'score', label: 'Score', render: (r) => <strong>{r.score} / {r.maxMarks}</strong> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Online Examinations & Quizzes"
        subtitle="Author timed CBT assessments for students and monitor automated evaluation results."
        actions={
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Create Online Test
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tests.map((t) => (
          <div key={t.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono text-[11px] font-bold text-navy-700">{t.id} • {t.batchId}</span>
                <h2 className="text-sm font-bold text-navy-900">{t.title}</h2>
              </div>
              <StatusBadge status={t.published ? 'Published' : 'Pending'} />
            </div>
            <p className="text-xs text-slate-500">
              {t.questions.length} Questions • {t.durationMinutes} Minutes • Max Score: {t.maxMarks}
            </p>
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
              <button
                type="button"
                onClick={() => updateCollectionItem('onlineTests', t.id, { published: !t.published })}
                className="font-semibold text-blue-600 hover:underline"
              >
                {t.published ? 'Unpublish' : 'Publish Now'}
              </button>
              <button
                type="button"
                onClick={() => deleteCollectionItem('onlineTests', t.id)}
                className="text-red-600 hover:underline inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <DataTable data={attempts} columns={attemptCols} caption="Online Exam Student Attempts" searchPlaceholder="Search student, test ID..." exportFileName="Online_Exam_Attempts" />

      <ModalDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Create Online CBT Examination"
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="cbt-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Create &amp; Publish</button>
          </>
        }
      >
        <form id="cbt-form" onSubmit={handleSave} className="space-y-3">
          <FormField label="Examination Title" required>{(p) => <input {...p} type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} />}</FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Target Batch">{(p) => <select {...p} value={form.batchId} onChange={(e) => setForm({ ...form, batchId: e.target.value })} className={inputClass}>{batches.map((b) => <option key={b.id} value={b.id}>{b.code}</option>)}</select>}</FormField>
            <FormField label="Duration (Minutes)">{(p) => <input {...p} type="number" min="5" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })} className={inputClass} />}</FormField>
          </div>
          <FormField label="Sample Question 1" required>{(p) => <input {...p} type="text" value={form.qText} onChange={(e) => setForm({ ...form, qText: e.target.value })} className={inputClass} />}</FormField>
          <div className="grid grid-cols-2 gap-2.5">
            <FormField label="Option A">{(p) => <input {...p} type="text" value={form.optA} onChange={(e) => setForm({ ...form, optA: e.target.value })} className={inputClass} />}</FormField>
            <FormField label="Option B">{(p) => <input {...p} type="text" value={form.optB} onChange={(e) => setForm({ ...form, optB: e.target.value })} className={inputClass} />}</FormField>
            <FormField label="Option C">{(p) => <input {...p} type="text" value={form.optC} onChange={(e) => setForm({ ...form, optC: e.target.value })} className={inputClass} />}</FormField>
            <FormField label="Option D">{(p) => <input {...p} type="text" value={form.optD} onChange={(e) => setForm({ ...form, optD: e.target.value })} className={inputClass} />}</FormField>
          </div>
          <FormField label="Correct Answer Option">
            {(p) => (
              <select {...p} value={form.correctIndex} onChange={(e) => setForm({ ...form, correctIndex: e.target.value })} className={inputClass}>
                <option value={0}>Option A</option>
                <option value={1}>Option B</option>
                <option value={2}>Option C</option>
                <option value={3}>Option D</option>
              </select>
            )}
          </FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
