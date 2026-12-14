import { useMemo, useState } from 'react';
import { Award, BarChart3, Users } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useErpStore } from '../../store/useErpStore';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';

export function FacultyPerformancePage() {
  useDocumentTitle('Student Performance Analytics');
  const { core } = useErpStore();
  const batches = core?.batches || [];
  const [batchId, setBatchId] = useState(batches[0]?.id || 'BAT-01');

  const cohort = useMemo(
    () => (core?.students || []).filter((s) => s.batchId === batchId),
    [core?.students, batchId]
  );

  const avgAtt = cohort.length ? (cohort.reduce((a, b) => a + b.attendancePct, 0) / cohort.length).toFixed(1) : '0';
  const avgCgpa = cohort.length ? (cohort.reduce((a, b) => a + b.cgpa, 0) / cohort.length).toFixed(2) : '0';
  const avgPrac = cohort.length ? Math.round(cohort.reduce((a, b) => a + (b.practicalScoreAvg || 0), 0) / cohort.length) : 0;
  const atRisk = cohort.filter((s) => s.attendancePct < 75 || s.cgpa < 6.5).length;

  const chartData = cohort.slice(0, 12).map((s) => ({
    name: s.name.split(' ')[0],
    Attendance: s.attendancePct,
    Practical: s.practicalScoreAvg,
  }));

  const columns = [
    { key: 'id', label: 'Student ID', sortable: true },
    { key: 'name', label: 'Student Name', sortable: true },
    { key: 'attendancePct', label: 'Attendance %', type: 'number', sortable: true, render: (r) => `${r.attendancePct}%` },
    { key: 'cgpa', label: 'CGPA', type: 'number', sortable: true },
    { key: 'practicalScoreAvg', label: 'Virtual Hotel %', type: 'number', sortable: true, render: (r) => `${r.practicalScoreAvg}%` },
    {
      key: 'standing',
      label: 'Academic Standing',
      render: (r) => <StatusBadge status={r.attendancePct < 75 || r.cgpa < 6.5 ? 'Pending' : 'Active'} />,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Student Cohort Performance"
        subtitle="Track attendance compliance, academic CGPA, and Virtual Hotel simulation scores across batches."
        actions={
          <select
            aria-label="Filter Batch"
            value={batchId}
            onChange={(e) => setBatchId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-navy-900"
          >
            {batches.map((b) => <option key={b.id} value={b.id}>{b.code} — {b.courseName.slice(0, 25)}</option>)}
          </select>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Batch Strength" value={cohort.length} icon={Users} accent="navy" />
        <StatCard label="Avg Attendance" value={`${avgAtt}%`} icon={BarChart3} accent="emerald" />
        <StatCard label="Avg CGPA" value={avgCgpa} icon={Award} accent="blue" />
        <StatCard label="Practical Hotel Avg" value={`${avgPrac}%`} subValue={`${atRisk} students at risk`} icon={Award} accent="gold" />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-bold text-navy-900 mb-3">Attendance vs Practical Hotel Proficiency</h2>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="Attendance" fill="#0F2544" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Practical" fill="#B88423" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <DataTable data={cohort} columns={columns} caption="Cohort Student Performance" searchPlaceholder="Search student..." exportFileName={`Performance_${batchId}`} />
    </div>
  );
}
