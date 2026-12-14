import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ExternalLink, FlaskConical, Send } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { formatDate } from '../../utils/formatters';

export function StudentPracticalAssessmentsPage() {
  useDocumentTitle('Practical Assessments');
  const student = useCurrentStudent();
  const { core, submitPracticalExercise } = useErpStore();
  const { showToast } = useToast();

  const [submitTarget, setSubmitTarget] = useState(null);
  const [notes, setNotes] = useState('');

  if (!student || !core) return null;

  const scenarios = core.practicalScenarios.filter(
    (p) => p.batchId === student.batchId || p.id <= 'PRC-14'
  );
  const mySubmissions = core.practicalSubmissions.filter((s) => s.studentId === student.id);

  const handleSubmit = (e) => {
    e.preventDefault();
    submitPracticalExercise({
      scenarioId: submitTarget.id,
      studentId: student.id,
      notes,
    });
    showToast(`Submitted Virtual Hotel snapshot for "${submitTarget.title}" to Faculty.`, 'success');
    setSubmitTarget(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Virtual Hotel Practical Assessments"
        subtitle="Launch your assigned Virtual Hotel scenarios, perform the PMS/POS/Audit operations, and submit your sandbox snapshot for faculty grading."
        actions={
          <Link to="/training/overview" className="inline-flex items-center gap-1.5 rounded-lg bg-gold-500 px-3.5 py-2 text-xs font-bold text-navy-950 hover:bg-gold-400">
            <ExternalLink className="w-3.5 h-3.5" /> Open Virtual Hotel Lab
          </Link>
        }
      />

      <div className="space-y-3">
        {scenarios.slice(0, 14).map((sc) => {
          const sub = mySubmissions.find((s) => s.scenarioId === sc.id);
          return (
            <div key={sc.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-[11px] font-bold text-navy-700">{sc.id}</span>
                  <span className="rounded bg-navy-50 px-2 py-0.5 text-[10px] font-bold text-navy-900">{sc.department}</span>
                  <h2 className="text-sm font-bold text-navy-900">{sc.title}</h2>
                  <StatusBadge status={sub ? sub.status : 'Assigned'} />
                </div>
                <p className="text-xs text-slate-600">{sc.description}</p>
                <p className="text-[11px] text-slate-400">
                  Assigned by {sc.assignedBy} • Due {formatDate(sc.dueDate)} • Level: {sc.difficulty}
                </p>

                {sub && (
                  <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs space-y-1">
                    <p><span className="font-semibold">Submitted Snapshot:</span> {sub.snapshotSummary}</p>
                    <p className="text-slate-600"><span className="font-semibold">Your Notes:</span> {sub.notes}</p>
                    {sub.status === 'Evaluated' && (
                      <p className="text-emerald-700 font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Evaluated Score: {sub.totalScore}/100 — {sub.facultyRemarks} ({sub.evaluatedBy})
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  to={`/training/${sc.moduleKey}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-navy-200 bg-navy-50 px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-navy-100"
                >
                  <FlaskConical className="w-3.5 h-3.5" /> Practice in Lab
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitTarget(sc);
                    setNotes(sub?.notes || `Completed ${sc.title} inside my independent Virtual Hotel sandbox.`);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-800"
                >
                  <Send className="w-3.5 h-3.5" /> {sub ? 'Resubmit' : 'Submit Exercise'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <ModalDialog
        open={Boolean(submitTarget)}
        onClose={() => setSubmitTarget(null)}
        title={`Submit Practical Exercise — ${submitTarget?.id}`}
        subtitle="Automatically captures your live Virtual Hotel Sandbox state for Faculty evaluation."
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setSubmitTarget(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="submit-prac-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Submit Snapshot to Faculty</button>
          </>
        }
      >
        <form id="submit-prac-form" onSubmit={handleSubmit} className="space-y-3">
          <p className="text-xs text-slate-600">{submitTarget?.description}</p>
          <FormField label="Execution Summary / Trainee Remarks" required>
            {(p) => <textarea {...p} rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass} />}
          </FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
