import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, CheckCircle2, ExternalLink, FlaskConical, Sparkles } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { formatDate } from '../../utils/formatters';

export function FacultyAssessmentsPage() {
  useDocumentTitle('Student Practical Assessment');
  const navigate = useNavigate();
  const { core, ensureSandbox, setActiveTrainingStudentId, evaluatePracticalSubmission } = useErpStore();
  const { user } = useAuth();
  const { showToast } = useToast();

  const submissions = core?.practicalSubmissions || [];
  const [evalTarget, setEvalTarget] = useState(null);
  const [scores, setScores] = useState({ technical: 32, financial: 27, etiquette: 18, turnaround: 13 });
  const [remarks, setRemarks] = useState('');

  const openEvaluate = (sub) => {
    setEvalTarget(sub);
    setScores(sub.scores || { technical: 32, financial: 27, etiquette: 18, turnaround: 13 });
    setRemarks(sub.facultyRemarks || 'Accurate PMS workflow execution and hospitality SOP compliance.');
  };

  const inspectStudentSandbox = (studentId) => {
    setActiveTrainingStudentId(studentId);
    navigate('/training/overview');
  };

  const handleSaveEvaluation = (e) => {
    e.preventDefault();
    evaluatePracticalSubmission({
      submissionId: evalTarget.id,
      scores,
      facultyRemarks: remarks,
      evaluatedBy: user?.name || 'Faculty Evaluator',
    });
    const total = Number(scores.technical) + Number(scores.financial) + Number(scores.etiquette) + Number(scores.turnaround);
    showToast(`Evaluated ${evalTarget.studentName}: ${total}/100. Updated Skill Passport!`, 'success');
    setEvalTarget(null);
  };

  const targetSandbox = evalTarget ? ensureSandbox(evalTarget.studentId) : null;

  const columns = [
    { key: 'id', label: 'Sub ID', sortable: true },
    {
      key: 'studentName',
      label: 'Student',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900">{r.studentName}</p>
          <p className="text-[11px] text-slate-500">{r.studentId} • {r.batchId}</p>
        </div>
      ),
    },
    { key: 'scenarioTitle', label: 'Practical Exercise', sortable: true },
    { key: 'snapshotSummary', label: 'Sandbox Snapshot' },
    { key: 'submittedAt', label: 'Submitted', render: (r) => formatDate(r.submittedAt) },
    {
      key: 'totalScore',
      label: 'Score',
      type: 'number',
      render: (r) => (r.totalScore !== null ? <strong className="text-navy-900 tabular-nums">{r.totalScore} / 100</strong> : '—'),
    },
    { key: 'status', label: 'Status', sortable: true, render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Evaluate',
      noExport: true,
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => inspectStudentSandbox(r.studentId)}
            title="Open Student's Live Virtual Hotel Sandbox"
            className="inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
          >
            <ExternalLink className="w-3 h-3" /> Sandbox
          </button>
          <button
            type="button"
            onClick={() => openEvaluate(r)}
            className="inline-flex items-center gap-1 rounded bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-navy-800"
          >
            <CheckCircle2 className="w-3 h-3" /> {r.status === 'Evaluated' ? 'Review' : 'Evaluate'}
          </button>
        </div>
      ),
    },
  ];

  const pendingCount = submissions.filter((s) => s.status === 'Pending Review').length;
  const evaluatedCount = submissions.filter((s) => s.status === 'Evaluated').length;
  const avgScore = evaluatedCount
    ? Math.round(submissions.filter((s) => s.status === 'Evaluated').reduce((a, b) => a + (b.totalScore || 0), 0) / evaluatedCount)
    : 0;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Student Practical Assessment & Sandbox Review"
        subtitle="Inspect student Virtual Hotel environments, grade practical submissions using weighted rubrics, and issue Skill Passport credits."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <StatCard label="Pending Evaluations" value={pendingCount} icon={FlaskConical} accent="amber" />
        <StatCard label="Evaluated Submissions" value={evaluatedCount} icon={Sparkles} accent="emerald" />
        <StatCard label="Average Practical Score" value={`${avgScore}%`} icon={Award} accent="navy" />
      </div>

      <DataTable
        data={submissions}
        columns={columns}
        caption="Virtual Hotel Practical Submissions"
        searchPlaceholder="Search student, scenario..."
        filters={[{ key: 'status', label: 'Status', options: ['Pending Review', 'Evaluated'] }]}
        exportFileName="Practical_Evaluations"
      />

      <ModalDialog
        open={Boolean(evalTarget)}
        onClose={() => setEvalTarget(null)}
        title={`Evaluate Practical — ${evalTarget?.studentName} (${evalTarget?.studentId})`}
        subtitle={evalTarget?.scenarioTitle}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => inspectStudentSandbox(evalTarget.studentId)} className="mr-auto inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
              <ExternalLink className="w-3.5 h-3.5" /> Inspect Live Virtual Hotel
            </button>
            <button type="button" onClick={() => setEvalTarget(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="eval-practical-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Publish Evaluation</button>
          </>
        }
      >
        {evalTarget && targetSandbox && (
          <form id="eval-practical-form" onSubmit={handleSaveEvaluation} className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1.5">
              <p className="font-bold text-navy-900">Student Submission Notes:</p>
              <p className="text-slate-700">{evalTarget.notes}</p>
              <div className="pt-2 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <span>Occupied Rooms: <strong>{targetSandbox.rooms.filter((r) => r.status.startsWith('Occupied')).length}/50</strong></span>
                <span>Sim Invoices: <strong>{targetSandbox.invoices.length}</strong></span>
                <span>KOT Tickets: <strong>{targetSandbox.kots.length}</strong></span>
                <span>Night Audits: <strong>{targetSandbox.nightAuditHistory.length}</strong></span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <FormField label="Technical SOP (/35)">
                {(p) => <input {...p} type="number" min="0" max="35" value={scores.technical} onChange={(e) => setScores({ ...scores, technical: Number(e.target.value) })} className={inputClass} />}
              </FormField>
              <FormField label="Financial / GST (/30)">
                {(p) => <input {...p} type="number" min="0" max="30" value={scores.financial} onChange={(e) => setScores({ ...scores, financial: Number(e.target.value) })} className={inputClass} />}
              </FormField>
              <FormField label="Etiquette / Comm (/20)">
                {(p) => <input {...p} type="number" min="0" max="20" value={scores.etiquette} onChange={(e) => setScores({ ...scores, etiquette: Number(e.target.value) })} className={inputClass} />}
              </FormField>
              <FormField label="Efficiency (/15)">
                {(p) => <input {...p} type="number" min="0" max="15" value={scores.turnaround} onChange={(e) => setScores({ ...scores, turnaround: Number(e.target.value) })} className={inputClass} />}
              </FormField>
            </div>

            <div className="rounded-lg bg-navy-50 px-3.5 py-2 text-xs font-semibold text-navy-900 flex items-center justify-between">
              <span>Computed Total Rubric Score:</span>
              <span className="text-base font-bold tabular-nums">
                {Number(scores.technical) + Number(scores.financial) + Number(scores.etiquette) + Number(scores.turnaround)} / 100
              </span>
            </div>

            <FormField label="Faculty Assessment Remarks" required>
              {(p) => <textarea {...p} rows={2} value={remarks} onChange={(e) => setRemarks(e.target.value)} className={inputClass} />}
            </FormField>
          </form>
        )}
      </ModalDialog>
    </div>
  );
}
