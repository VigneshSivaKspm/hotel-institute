import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ClipboardCheck, ClipboardList, Hotel, Sparkles, Users } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useAuth } from '../../context/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';

export function FacultyClassesPage() {
  useDocumentTitle('Assigned Classes');
  const { core } = useErpStore();
  const { user } = useAuth();

  const batches = core?.batches || [];
  const students = core?.students || [];
  const subjects = core?.subjects || [];
  const pendingPractical = (core?.practicalSubmissions || []).filter((p) => p.status === 'Pending Review');

  const assignedBatches = useMemo(() => batches.slice(0, 6), [batches]);

  const totalStudents = assignedBatches.reduce(
    (s, b) => s + students.filter((st) => st.batchId === b.id).length,
    0
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Faculty Teaching Workspace"
        subtitle={`Welcome, ${user?.name} • ${user?.designation}`}
        badge={`${assignedBatches.length} Active Batches`}
        actions={
          <>
            <Link to="/faculty/attendance" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <ClipboardCheck className="w-3.5 h-3.5" /> Mark Attendance
            </Link>
            <Link to="/faculty/assessments" className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
              <Sparkles className="w-3.5 h-3.5" /> Review Practicals ({pendingPractical.length})
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Assigned Batches" value={assignedBatches.length} icon={Users} accent="navy" />
        <StatCard label="Cohort Students" value={totalStudents} icon={Users} accent="blue" />
        <StatCard label="Pending Practical Reviews" value={pendingPractical.length} icon={Hotel} accent="amber" />
        <StatCard label="Study Materials Published" value={core?.studyMaterials?.length || 0} icon={BookOpen} accent="emerald" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {assignedBatches.map((b) => {
          const count = students.filter((s) => s.batchId === b.id).length;
          const batchSubjects = subjects.filter((sb) => sb.courseId === b.courseId);
          return (
            <div key={b.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gold-600">{b.code}</span>
                  <h2 className="text-sm font-bold text-navy-900 mt-0.5">{b.courseName}</h2>
                  <p className="text-[11px] text-slate-500">Semester {b.semester} • {b.room}</p>
                </div>
                <StatusBadge status={b.status} />
              </div>

              <div className="rounded-lg bg-slate-50 p-2.5 text-xs space-y-1">
                <p className="font-semibold text-slate-700">Subjects ({batchSubjects.length}):</p>
                <ul className="list-disc pl-4 text-[11px] text-slate-600 space-y-0.5">
                  {batchSubjects.slice(0, 3).map((sb) => <li key={sb.id}>{sb.name}</li>)}
                </ul>
              </div>

              <div className="flex items-center justify-between pt-1 text-xs">
                <span className="font-semibold text-navy-900">{count} Students</span>
                <div className="flex items-center gap-2">
                  <Link to="/faculty/attendance" className="text-blue-600 font-semibold hover:underline">Attendance</Link>
                  <Link to="/faculty/marks" className="text-navy-900 font-semibold hover:underline">Marks</Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-navy-900">Pending Virtual Hotel Practical Submissions</h2>
          <Link to="/faculty/assessments" className="text-xs font-semibold text-blue-600 hover:underline">Evaluate All</Link>
        </div>
        <div className="divide-y divide-slate-100">
          {pendingPractical.slice(0, 5).map((sub) => (
            <div key={sub.id} className="flex items-center justify-between px-4 py-3 text-xs">
              <div>
                <p className="font-semibold text-slate-900">{sub.studentName} ({sub.studentId}) — {sub.scenarioTitle}</p>
                <p className="text-[11px] text-slate-500">{sub.snapshotSummary}</p>
              </div>
              <Link to="/faculty/assessments" className="rounded-lg bg-navy-900 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-navy-800">
                Inspect &amp; Grade
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
