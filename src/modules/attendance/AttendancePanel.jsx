import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ClipboardCheck, Download, FileSpreadsheet, Save, Users } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { ATTENDANCE_STATUSES } from '../../utils/constants';
import { todayISO } from '../../utils/formatters';
import { exportTableToPDF, exportToExcel } from '../../services/exportService';

export function AttendancePanel({ titlePrefix = 'Attendance' }) {
  const { core, saveAttendanceBatch } = useErpStore();
  const { showToast } = useToast();

  const batches = core?.batches || [];
  const [batchId, setBatchId] = useState(batches[0]?.id || 'BAT-01');
  const [date, setDate] = useState(todayISO());

  const batchObj = batches.find((b) => b.id === batchId);
  const subjectsForCourse = useMemo(
    () => (core?.subjects || []).filter((s) => s.courseId === batchObj?.courseId),
    [core?.subjects, batchObj?.courseId]
  );
  const [subjectName, setSubjectName] = useState(subjectsForCourse[0]?.name || 'Front Office Operations & PMS');

  useEffect(() => {
    if (subjectsForCourse.length > 0 && !subjectsForCourse.some((s) => s.name === subjectName)) {
      setSubjectName(subjectsForCourse[0].name);
    }
  }, [subjectsForCourse, subjectName]);

  const batchStudents = useMemo(
    () => (core?.students || []).filter((s) => s.batchId === batchId),
    [core?.students, batchId]
  );

  const [statusMap, setStatusMap] = useState({});

  useEffect(() => {
    const existing = (core?.attendanceRecords || []).filter(
      (r) => r.date === date && r.batchId === batchId && r.subjectName === subjectName
    );
    const map = {};
    batchStudents.forEach((st) => {
      const found = existing.find((e) => e.studentId === st.id);
      map[st.id] = found ? found.status : 'Present';
    });
    setStatusMap(map);
  }, [date, batchId, subjectName, batchStudents, core?.attendanceRecords]);

  const stats = useMemo(() => {
    const vals = Object.values(statusMap);
    const present = vals.filter((v) => v === 'Present' || v === 'On Duty').length;
    const absent = vals.filter((v) => v === 'Absent').length;
    const late = vals.filter((v) => v === 'Late').length;
    const lowAttendance = batchStudents.filter((s) => s.attendancePct < 75).length;
    return { total: batchStudents.length, present, absent, late, lowAttendance };
  }, [statusMap, batchStudents]);

  const markAll = (status) => {
    const next = {};
    batchStudents.forEach((s) => {
      next[s.id] = status;
    });
    setStatusMap(next);
  };

  const handleSave = () => {
    const entries = batchStudents.map((st) => ({
      studentId: st.id,
      studentName: st.name,
      status: statusMap[st.id] || 'Present',
    }));
    saveAttendanceBatch({ date, batchId, subjectName, entries });
    showToast(`Saved ${entries.length} attendance records for ${batchObj?.code} on ${date}.`, 'success');
  };

  const handleExportRegister = (type) => {
    const rows = batchStudents.map((st) => ({
      'Student ID': st.id,
      'Roll No': st.rollNo,
      Name: st.name,
      Date: date,
      Subject: subjectName,
      Status: statusMap[st.id] || 'Present',
      'Cumulative %': `${st.attendancePct}%`,
    }));
    if (type === 'excel') {
      exportToExcel(rows, 'Attendance', `Attendance_${batchObj?.code}_${date}.xlsx`);
    } else {
      exportTableToPDF({
        title: `${titlePrefix} Register — ${batchObj?.code}`,
        subtitle: `Subject: ${subjectName} | Date: ${date}`,
        columns: ['Student ID', 'Roll No', 'Name', 'Status', 'Cumulative %'],
        rows: rows.map((r) => [r['Student ID'], r['Roll No'], r.Name, r.Status, r['Cumulative %']]),
        filename: `Attendance_${batchObj?.code}_${date}.pdf`,
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Batch Strength" value={stats.total} subValue={batchObj?.code} icon={Users} accent="navy" />
        <StatCard label="Marked Present" value={stats.present} subValue="Includes On Duty" icon={CheckCircle2} accent="emerald" />
        <StatCard label="Absent / Late" value={`${stats.absent} / ${stats.late}`} subValue="Session Register" icon={ClipboardCheck} accent="amber" />
        <StatCard label="Below 75% Alert" value={stats.lowAttendance} subValue="Students needing counselling" icon={Users} accent="rose" />
      </div>

      {/* Controls */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="att-batch" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Batch
            </label>
            <select
              id="att-batch"
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
            >
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.code} — {b.courseName.slice(0, 28)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="att-subject" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Subject / Practical Lab
            </label>
            <select
              id="att-subject"
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
            >
              {subjectsForCourse.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.code} — {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="att-date" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Session Date
            </label>
            <input
              id="att-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => markAll('Present')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Mark All Present
          </button>
          <button
            type="button"
            onClick={() => handleExportRegister('excel')}
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
          </button>
          <button
            type="button"
            onClick={() => handleExportRegister('pdf')}
            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <Download className="w-3.5 h-3.5" /> PDF
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 shadow-xs"
          >
            <Save className="w-3.5 h-3.5" /> Save Attendance
          </button>
        </div>
      </div>

      {/* Attendance Marking Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="erp-table-region max-h-[540px]">
          <table className="min-w-full text-left text-xs">
            <caption className="visually-hidden">Batch Attendance Marking Grid</caption>
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <th scope="col" className="px-4 py-2.5">Roll No</th>
                <th scope="col" className="px-4 py-2.5">Student Name</th>
                <th scope="col" className="px-4 py-2.5">Cumulative %</th>
                <th scope="col" className="px-4 py-2.5">Mark Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {batchStudents.map((st) => {
                const currentStatus = statusMap[st.id] || 'Present';
                return (
                  <tr key={st.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-mono text-[11px] text-slate-600">{st.rollNo}</td>
                    <td className="px-4 py-2.5 font-semibold text-slate-900">
                      {st.name} <span className="text-slate-400 font-normal">({st.id})</span>
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`font-semibold tabular-nums ${
                          st.attendancePct < 75 ? 'text-red-600' : 'text-emerald-700'
                        }`}
                      >
                        {st.attendancePct}%
                      </span>
                      {st.attendancePct < 75 && <StatusBadge status="Low (<75%)" className="ml-2" />}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        {ATTENDANCE_STATUSES.map((stOpt) => (
                          <button
                            key={stOpt}
                            type="button"
                            onClick={() => setStatusMap((prev) => ({ ...prev, [st.id]: stOpt }))}
                            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold border transition-colors ${
                              currentStatus === stOpt
                                ? stOpt === 'Absent'
                                  ? 'bg-red-600 text-white border-red-600'
                                  : stOpt === 'Late'
                                  ? 'bg-amber-500 text-white border-amber-500'
                                  : 'bg-navy-900 text-white border-navy-900'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            {stOpt}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
