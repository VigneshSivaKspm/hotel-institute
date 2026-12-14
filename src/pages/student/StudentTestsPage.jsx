import { useState } from 'react';
import { CheckCircle2, Clock, FileCheck2, Play } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';

export function StudentTestsPage() {
  useDocumentTitle('Online Tests');
  const student = useCurrentStudent();
  const { core, submitOnlineTestAttempt } = useErpStore();
  const { showToast } = useToast();

  const [activeTest, setActiveTest] = useState(null);
  const [answers, setAnswers] = useState({});

  if (!student || !core) return null;

  const publishedTests = core.onlineTests.filter((t) => t.published);
  const myAttempts = core.onlineTestAttempts.filter((a) => a.studentId === student.id);

  const startTest = (test) => {
    setActiveTest(test);
    setAnswers({});
  };

  const handleSubmitTest = (e) => {
    e.preventDefault();
    const attempt = submitOnlineTestAttempt({
      testId: activeTest.id,
      studentId: student.id,
      studentName: student.name,
      answers,
    });
    if (attempt) {
      showToast(`Test submitted! Score: ${attempt.score} / ${attempt.maxMarks}`, 'success');
    }
    setActiveTest(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Online Examinations & Practice Tests"
        subtitle="Take timed hospitality MCQ assessments with instant grading and score tracking."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {publishedTests.map((t) => {
          const attempt = myAttempts.find((a) => a.testId === t.id);
          return (
            <div key={t.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] font-bold text-navy-700">{t.id}</span>
                  <h2 className="text-sm font-bold text-navy-900 mt-0.5">{t.title}</h2>
                </div>
                <StatusBadge status={attempt ? 'Completed' : 'Available'} />
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1"><FileCheck2 className="w-3.5 h-3.5" /> {t.questions.length} Questions</span>
                <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {t.durationMinutes} Mins</span>
                <span>Max: {t.maxMarks} Marks</span>
              </div>
              {attempt && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900 font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  Last Attempt Score: {attempt.score} / {attempt.maxMarks} ({attempt.date})
                </div>
              )}
              <button
                type="button"
                onClick={() => startTest(t)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
              >
                <Play className="w-3.5 h-3.5" /> {attempt ? 'Retake Test' : 'Start Online Test'}
              </button>
            </div>
          );
        })}
      </div>

      <ModalDialog
        open={Boolean(activeTest)}
        onClose={() => setActiveTest(null)}
        title={activeTest?.title}
        subtitle={`${activeTest?.questions.length} Questions • ${activeTest?.durationMinutes} Minutes`}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setActiveTest(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="online-test-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Submit Test</button>
          </>
        }
      >
        {activeTest && (
          <form id="online-test-form" onSubmit={handleSubmitTest} className="space-y-4">
            {activeTest.questions.map((q, qIdx) => (
              <fieldset key={q.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                <legend className="text-xs font-bold text-navy-900 px-1">
                  Q{qIdx + 1}. {q.question} ({q.marks} Marks)
                </legend>
                <div className="space-y-1.5 pt-1">
                  {q.options.map((opt, optIdx) => (
                    <label key={optIdx} className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs cursor-pointer hover:bg-navy-50/40">
                      <input
                        type="radio"
                        name={`q-${qIdx}`}
                        required
                        checked={answers[qIdx] === optIdx}
                        onChange={() => setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                        className="accent-navy-900"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </form>
        )}
      </ModalDialog>
    </div>
  );
}
