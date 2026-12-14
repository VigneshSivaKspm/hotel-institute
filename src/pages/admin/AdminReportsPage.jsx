import { useMemo } from 'react';
import { BarChart3, Download, FileSpreadsheet, Printer } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useErpStore } from '../../store/useErpStore';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { exportMultiSheetExcel, exportTableToPDF } from '../../services/exportService';
import { formatCurrency } from '../../utils/formatters';

export function AdminReportsPage() {
  useDocumentTitle('Reports & Analytics');
  const { core } = useErpStore();

  const summary = useMemo(() => {
    if (!core) return null;
    const totalFeePaid = core.students.reduce((s, st) => s + st.paidFee, 0);
    const totalPending = core.students.reduce((s, st) => s + st.pendingFee, 0);
    const avgAttendance = (core.students.reduce((s, st) => s + st.attendancePct, 0) / core.students.length).toFixed(1);
    const placementSuccess = ((core.placements.filter((p) => p.status === 'Offer Accepted').length / core.placements.length) * 100).toFixed(1);

    const coursePerformance = core.courses.map((c) => {
      const cohort = core.students.filter((s) => s.courseId === c.id);
      const avgAtt = cohort.length ? (cohort.reduce((a, b) => a + b.attendancePct, 0) / cohort.length).toFixed(1) : 0;
      const avgCgpa = cohort.length ? (cohort.reduce((a, b) => a + b.cgpa, 0) / cohort.length).toFixed(2) : 0;
      return {
        code: c.code,
        name: c.name,
        students: cohort.length,
        avgAttendance: Number(avgAtt),
        avgCgpa: Number(avgCgpa),
        collected: cohort.reduce((a, b) => a + b.paidFee, 0),
        pending: cohort.reduce((a, b) => a + b.pendingFee, 0),
      };
    });

    return { totalFeePaid, totalPending, avgAttendance, placementSuccess, coursePerformance };
  }, [core]);

  if (!summary || !core) return null;

  const handleMultiWorkbook = () => {
    exportMultiSheetExcel(
      [
        { name: 'Course Summary', data: summary.coursePerformance },
        { name: 'Students (500)', data: core.students.map((s) => ({ ID: s.id, Name: s.name, Batch: s.batchCode, Attendance: s.attendancePct, CGPA: s.cgpa, Paid: s.paidFee, Pending: s.pendingFee })) },
        { name: 'Fee Transactions', data: core.feeTransactions.slice(0, 500) },
        { name: 'Placements', data: core.placements },
      ],
      'GrandElite_Executive_Workbook.xlsx'
    );
  };

  const handlePdfExecutive = () => {
    exportTableToPDF({
      title: 'Executive Academic & Financial Analytics Report',
      subtitle: `Grand Elite IHMCT | Total Students: ${core.students.length} | Avg Attendance: ${summary.avgAttendance}%`,
      columns: ['Course Code', 'Program', 'Students', 'Avg Att %', 'Avg CGPA', 'Collected', 'Pending'],
      rows: summary.coursePerformance.map((c) => [
        c.code,
        c.name,
        String(c.students),
        `${c.avgAttendance}%`,
        String(c.avgCgpa),
        formatCurrency(c.collected),
        formatCurrency(c.pending),
      ]),
      filename: 'GrandElite_Executive_Report.pdf',
    });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Institute Reports & Analytics"
        subtitle="Cross-portal academic, financial, attendance, and placement intelligence with 1-click multi-sheet exports."
        actions={
          <>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700">
              <Printer className="w-3.5 h-3.5" /> Print
            </button>
            <button type="button" onClick={handlePdfExecutive} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              <Download className="w-3.5 h-3.5" /> Executive PDF
            </button>
            <button type="button" onClick={handleMultiWorkbook} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800">
              <FileSpreadsheet className="w-3.5 h-3.5" /> Multi-Sheet Excel
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Cumulative Fee Realized" value={formatCurrency(summary.totalFeePaid)} icon={BarChart3} accent="emerald" />
        <StatCard label="Receivables Pending" value={formatCurrency(summary.totalPending)} icon={BarChart3} accent="amber" />
        <StatCard label="Institute Avg Attendance" value={`${summary.avgAttendance}%`} icon={BarChart3} accent="navy" />
        <StatCard label="Offer Acceptance Rate" value={`${summary.placementSuccess}%`} icon={BarChart3} accent="blue" />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-bold text-navy-900 mb-3">Program-Wise Fee Collection vs Pending Receivables</h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={summary.coursePerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="code" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${Math.round(v / 100000)}L`} />
              <Tooltip formatter={(val) => formatCurrency(val)} />
              <Bar dataKey="collected" name="Collected" fill="#0F2544" radius={[4, 4, 0, 0]} />
              <Bar dataKey="pending" name="Pending" fill="#D97706" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
          <h2 className="text-sm font-bold text-navy-900">Program-Wise Academic &amp; Financial Matrix</h2>
        </div>
        <div className="erp-table-region">
          <table className="min-w-full text-xs text-left">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-600">
                <th className="px-4 py-2.5">Code</th>
                <th className="px-4 py-2.5">Program</th>
                <th className="px-4 py-2.5 text-right">Students</th>
                <th className="px-4 py-2.5 text-right">Avg Attendance</th>
                <th className="px-4 py-2.5 text-right">Avg CGPA</th>
                <th className="px-4 py-2.5 text-right">Collected</th>
                <th className="px-4 py-2.5 text-right">Pending</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summary.coursePerformance.map((c) => (
                <tr key={c.code} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5 font-mono font-semibold text-navy-900">{c.code}</td>
                  <td className="px-4 py-2.5 font-medium text-slate-800">{c.name}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{c.students}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{c.avgAttendance}%</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{c.avgCgpa}</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-emerald-700 tabular-nums">{formatCurrency(c.collected)}</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-amber-700 tabular-nums">{formatCurrency(c.pending)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
