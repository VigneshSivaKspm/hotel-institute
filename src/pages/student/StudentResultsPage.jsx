import { Award, Download, Printer } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { generateMarksheetPDF } from '../../services/exportService';

export function StudentResultsPage() {
  useDocumentTitle('Examination Results');
  const student = useCurrentStudent();
  const { core } = useErpStore();
  if (!student || !core) return null;

  const marks = core.examMarks.filter((m) => m.studentId === student.id);
  const course = core.courses.find((c) => c.id === student.courseId);
  const avgPct = marks.length
    ? (marks.reduce((s, m) => s + (m.totalMarks / m.maxMarks) * 100, 0) / marks.length).toFixed(1)
    : '0';

  const columns = [
    { key: 'examTitle', label: 'Examination', sortable: true },
    { key: 'subjectName', label: 'Subject', sortable: true },
    { key: 'theoryMarks', label: 'Theory', render: (r) => `${r.theoryMarks}/${r.theoryMax}` },
    { key: 'practicalMarks', label: 'Practical', render: (r) => `${r.practicalMarks}/${r.practicalMax}` },
    { key: 'totalMarks', label: 'Total', type: 'number', render: (r) => <strong>{r.totalMarks}/{r.maxMarks}</strong> },
    { key: 'grade', label: 'Grade', render: (r) => <strong className="text-navy-900">{r.grade}</strong> },
    { key: 'status', label: 'Result', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Examination Results & Marksheet"
        subtitle={`${student.name} (${student.id}) • ${course?.name}`}
        actions={
          <>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"><Printer className="w-3.5 h-3.5" /> Print</button>
            <button type="button" onClick={() => generateMarksheetPDF(student, course, marks)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white"><Download className="w-3.5 h-3.5" /> Official Marksheet PDF</button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <StatCard label="Cumulative GPA" value={student.cgpa} icon={Award} accent="navy" />
        <StatCard label="Published Subjects" value={marks.length} icon={Award} accent="blue" />
        <StatCard label="Average Score %" value={`${avgPct}%`} icon={Award} accent="emerald" />
      </div>

      <DataTable data={marks} columns={columns} caption="Published Examination Results" searchPlaceholder="Search subject, exam..." exportFileName={`Results_${student.id}`} />
    </div>
  );
}
