import { Award, BadgeCheck, CheckCircle2, Printer } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';

const COMPETENCIES = [
  { area: 'Front Office PMS & Guest Registration', key: 'front-office', target: 90 },
  { area: 'Hospitality GST & Folio Billing', key: 'billing', target: 88 },
  { area: 'Restaurant POS, KOT & KDS Service', key: 'pos', target: 85 },
  { area: 'Culinary Recipe Costing & HACCP', key: 'culinary', target: 92 },
  { area: 'Housekeeping & Valet Laundry Ops', key: 'housekeeping', target: 84 },
  { area: 'Night Audit & Guest Complaint Recovery', key: 'accounting', target: 87 },
];

export function StudentSkillPassportPage() {
  useDocumentTitle('Hospitality Skill Passport');
  const student = useCurrentStudent();
  const { core, ensureSandbox } = useErpStore();
  if (!student || !core) return null;

  const sandbox = ensureSandbox(student.id);
  const evals = core.practicalSubmissions.filter((s) => s.studentId === student.id && s.status === 'Evaluated');

  return (
    <div className="space-y-5">
      <PageHeader
        title="Digital Hospitality Skill Passport"
        subtitle={`Verified operational competencies for ${student.name} (${student.id})`}
        actions={
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white">
            <Printer className="w-3.5 h-3.5" /> Print Skill Passport
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Verified Practical Avg" value={`${student.practicalScoreAvg}%`} icon={BadgeCheck} accent="gold" />
        <StatCard label="Earned Skill Badges" value={student.skillBadges?.length || 0} icon={Award} accent="navy" />
        <StatCard label="Sim Invoices Generated" value={sandbox.invoices.length} icon={CheckCircle2} accent="emerald" />
        <StatCard label="Night Audits Completed" value={sandbox.nightAuditHistory.length} icon={CheckCircle2} accent="blue" />
      </div>

      {/* Earned Badges */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-bold text-navy-900 mb-3">Earned Practical Competency Stamps</h2>
        <div className="flex flex-wrap gap-2.5">
          {(student.skillBadges || []).map((badge) => (
            <div key={badge} className="inline-flex items-center gap-2 rounded-lg border border-gold-400/50 bg-gold-50 px-3.5 py-2 text-xs font-bold text-navy-900">
              <BadgeCheck className="w-4 h-4 text-gold-600" />
              <span>{badge}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Competency Matrix */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-sm font-bold text-navy-900">Departmental Readiness Index</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {COMPETENCIES.map((c, idx) => {
            const matchedEval = evals.find((e) => e.moduleKey === c.key);
            const score = matchedEval ? matchedEval.totalScore : Math.min(96, Math.max(75, student.practicalScoreAvg - (idx % 3) * 3));
            return (
              <div key={c.area} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <strong className="text-navy-900">{c.area}</strong>
                  <span className="font-bold text-emerald-700 tabular-nums">{score}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div className="h-full rounded-full bg-navy-900" style={{ width: `${score}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
