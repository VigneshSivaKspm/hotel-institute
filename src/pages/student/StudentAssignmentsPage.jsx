import { useState } from 'react';
import { ClipboardList, Send } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { formatDate } from '../../utils/formatters';

export function StudentAssignmentsPage() {
  useDocumentTitle('My Assignments');
  const student = useCurrentStudent();
  const { core, submitAssignment } = useErpStore();
  const { showToast } = useToast();

  const [submitTarget, setSubmitTarget] = useState(null);
  const [responseText, setResponseText] = useState('');

  if (!student || !core) return null;

  const myAssignments = core.assignments.filter(
    (a) => a.batchId === student.batchId || a.courseId === student.courseId
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    submitAssignment({
      assignmentId: submitTarget.id,
      studentId: student.id,
      studentName: student.name,
      responseText,
    });
    showToast(`Submitted assignment "${submitTarget.title}"`, 'success');
    setSubmitTarget(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Coursework Assignments"
        subtitle={`Assignments for Batch ${student.batchCode} • Submit work and track faculty grading.`}
      />

      <div className="space-y-3">
        {myAssignments.map((asn) => {
          const sub = core.assignmentSubmissions.find(
            (s) => s.assignmentId === asn.id && s.studentId === student.id
          );
          const status = sub ? sub.status : 'Pending';
          return (
            <div key={asn.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-[11px] font-bold text-navy-700">{asn.id}</span>
                  <h2 className="text-sm font-bold text-navy-900">{asn.title}</h2>
                  <StatusBadge status={status} />
                </div>
                <p className="text-xs text-slate-600">{asn.instructions}</p>
                <p className="text-[11px] text-slate-500">
                  Subject: {asn.subjectName} • Due: {formatDate(asn.dueDate)} • Max Marks: {asn.maxMarks}
                </p>
                {sub && (
                  <div className="mt-2 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs">
                    <p><span className="font-semibold">Your Submission:</span> {sub.responseText}</p>
                    {sub.status === 'Graded' && (
                      <p className="text-emerald-700 font-semibold mt-1">
                        Grade: {sub.marksObtained}/{asn.maxMarks} — {sub.feedback}
                      </p>
                    )}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSubmitTarget(asn);
                  setResponseText(sub?.responseText || '');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800 shrink-0 self-start sm:self-center"
              >
                <Send className="w-3.5 h-3.5" /> {sub ? 'Update Submission' : 'Submit Work'}
              </button>
            </div>
          );
        })}
      </div>

      <ModalDialog
        open={Boolean(submitTarget)}
        onClose={() => setSubmitTarget(null)}
        title={`Submit Assignment — ${submitTarget?.id}`}
        subtitle={submitTarget?.title}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setSubmitTarget(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="sub-asn-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Submit to Faculty</button>
          </>
        }
      >
        <form id="sub-asn-form" onSubmit={handleSubmit} className="space-y-3">
          <FormField label="Assignment Response / Practical Report Summary" required>
            {(p) => <textarea {...p} rows={5} value={responseText} onChange={(e) => setResponseText(e.target.value)} className={inputClass} placeholder="Write your hospitality analysis, SOP steps, or costing calculations..." />}
          </FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
