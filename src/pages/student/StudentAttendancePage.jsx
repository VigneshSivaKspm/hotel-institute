import { useMemo } from 'react';
import { ClipboardCheck } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate } from '../../utils/formatters';

export function StudentAttendancePage() {
  useDocumentTitle('My Attendance');
  const student = useCurrentStudent();
  const { core } = useErpStore();

  const logs = useMemo(
    () => (core?.attendanceRecords || []).filter((r) => r.studentId === student?.id),
    [core?.attendanceRecords, student?.id]
  );

  if (!student) return null;

  const presentCount = logs.filter((l) => l.status === 'Present' || l.status === 'On Duty').length;

  const columns = [
    { key: 'date', label: 'Session Date', sortable: true, render: (r) => formatDate(r.date) },
    { key: 'subjectName', label: 'Subject / Practical Lab', sortable: true },
    { key: 'batchId', label: 'Batch' },
    { key: 'status', label: 'Status', sortable: true, render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Attendance Record"
        subtitle="Minimum 75% attendance is mandatory for university examination & industrial training eligibility."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <StatCard label="Overall Attendance %" value={`${student.attendancePct}%`} subValue={student.attendancePct >= 75 ? 'Eligible for Exams' : 'Below 75% Threshold'} icon={ClipboardCheck} accent={student.attendancePct >= 75 ? 'emerald' : 'rose'} />
        <StatCard label="Recent Logged Sessions" value={logs.length} icon={ClipboardCheck} accent="navy" />
        <StatCard label="Present / On Duty" value={presentCount} icon={ClipboardCheck} accent="blue" />
      </div>

      <DataTable data={logs} columns={columns} caption="Student Session Attendance Log" searchPlaceholder="Search subject, date..." exportFileName={`Attendance_${student.id}`} />
    </div>
  );
}
