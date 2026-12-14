import { BookOpen, GraduationCap } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';

export function StudentCoursesPage() {
  useDocumentTitle('Enrolled Courses');
  const student = useCurrentStudent();
  const { core } = useErpStore();
  if (!student || !core) return null;

  const course = core.courses.find((c) => c.id === student.courseId);
  const subjects = core.subjects.filter((s) => s.courseId === student.courseId);
  const totalCredits = subjects.reduce((s, x) => s + Number(x.credits || 0), 0);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Enrolled Program & Curriculum"
        subtitle={`${course?.name} (${course?.code}) • Batch ${student.batchCode}`}
        badge={`Semester ${student.semester}`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <StatCard label="Program Duration" value={course?.duration || '3 Years'} icon={BookOpen} accent="navy" />
        <StatCard label="Core Subjects" value={subjects.length} icon={BookOpen} accent="blue" />
        <StatCard label="Active Credits" value={totalCredits} subValue={`Program Total: ${course?.credits || 140}`} icon={GraduationCap} accent="gold" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {subjects.map((sub) => {
          const fac = core.faculty.find((f) => f.id === sub.facultyId);
          return (
            <div key={sub.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] font-bold text-navy-700">{sub.code}</span>
                  <h2 className="text-sm font-bold text-navy-900">{sub.name}</h2>
                </div>
                <span className="rounded-md bg-navy-50 px-2 py-0.5 text-[11px] font-semibold text-navy-900">
                  {sub.credits} Credits
                </span>
              </div>
              <p className="text-xs text-slate-600">Format: {sub.type} • Semester {sub.semester}</p>
              <p className="text-xs text-slate-500">Instructor: <strong className="text-slate-800">{fac?.name || 'Department Faculty'}</strong></p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
