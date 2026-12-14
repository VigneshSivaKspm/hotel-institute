import { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, FileText, Save } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';
import { calculateGrade } from '../../utils/formatters';
import { exportTableToPDF, exportToExcel } from '../../services/exportService';

export function MarksEntryPanel() {
  const { core, saveExamMarksBatch } = useErpStore();
  const { showToast } = useToast();

  const exams = core?.exams || [];
  const [selectedExamId, setSelectedExamId] = useState(exams[0]?.id || '');

  const exam = exams.find((e) => e.id === selectedExamId) || exams[0];
  const batchStudents = useMemo(
    () => (core?.students || []).filter((s) => s.batchId === exam?.batchId),
    [core?.students, exam?.batchId]
  );

  const [rowsMap, setRowsMap] = useState({});

  useEffect(() => {
    if (!exam) return;
    const existing = (core?.examMarks || []).filter((m) => m.examId === exam.id);
    const map = {};
    batchStudents.forEach((st) => {
      const found = existing.find((m) => m.studentId === st.id);
      map[st.id] = {
        theoryMarks: found ? found.theoryMarks : 52,
        practicalMarks: found ? found.practicalMarks : 24,
      };
    });
    setRowsMap(map);
  }, [exam, batchStudents, core?.examMarks]);

  const handleChange = (studentId, field, value, max) => {
    const clamped = Math.max(0, Math.min(max, Number(value || 0)));
    setRowsMap((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], [field]: clamped },
    }));
  };

  const handleSaveMarks = () => {
    if (!exam) return;
    const payload = batchStudents.map((st) => ({
      studentId: st.id,
      studentName: st.name,
      theoryMarks: rowsMap[st.id]?.theoryMarks ?? 0,
      practicalMarks: rowsMap[st.id]?.practicalMarks ?? 0,
    }));
    saveExamMarksBatch(exam.id, payload);
    showToast(`Saved & published marks for ${exam.title} (${payload.length} students).`, 'success');
  };

  const handleExport = (kind) => {
    if (!exam) return;
    const rows = batchStudents.map((st) => {
      const r = rowsMap[st.id] || { theoryMarks: 0, practicalMarks: 0 };
      const total = Number(r.theoryMarks) + Number(r.practicalMarks);
      const g = calculateGrade(total);
      return {
        'Student ID': st.id,
        Name: st.name,
        Theory: `${r.theoryMarks}/${exam.theoryMax}`,
        Practical: `${r.practicalMarks}/${exam.practicalMax}`,
        Total: `${total}/${exam.maxMarks}`,
        Grade: g.grade,
        Result: total >= 40 ? 'Pass' : 'Fail',
      };
    });
    if (kind === 'excel') {
      exportToExcel(rows, 'Exam Marks', `Marks_${exam.id}.xlsx`);
    } else {
      exportTableToPDF({
        title: `Marks Sheet — ${exam.title}`,
        subtitle: `Batch: ${exam.batchCode} | Exam Date: ${exam.examDate}`,
        columns: ['Student ID', 'Name', 'Theory', 'Practical', 'Total', 'Grade', 'Result'],
        rows: rows.map((r) => [r['Student ID'], r.Name, r.Theory, r.Practical, r.Total, r.Grade, r.Result]),
        filename: `Marks_${exam.id}.pdf`,
      });
    }
  };

  if (!exam) return null;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-wrap items-end justify-between gap-3">
        <div className="flex-1 min-w-[260px]">
          <label htmlFor="marks-exam-select" className="block text-[11px] font-semibold text-slate-600 mb-1">
            Select Examination &amp; Batch
          </label>
          <select
            id="marks-exam-select"
            value={exam.id}
            onChange={(e) => setSelectedExamId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900"
          >
            {exams.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.id} • {ex.batchCode} — {ex.title} ({ex.status})
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleExport('excel')}
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
          >
            Excel Sheet
          </button>
          <button
            type="button"
            onClick={() => handleExport('pdf')}
            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <FileText className="w-3.5 h-3.5" /> PDF Sheet
          </button>
          <button
            type="button"
            onClick={handleSaveMarks}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 shadow-xs"
          >
            <Save className="w-3.5 h-3.5" /> Save &amp; Publish Results
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="erp-table-region max-h-[540px]">
          <table className="min-w-full text-left text-xs">
            <caption className="visually-hidden">Marks Entry Grid</caption>
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <th scope="col" className="px-4 py-2.5">Student ID</th>
                <th scope="col" className="px-4 py-2.5">Student Name</th>
                <th scope="col" className="px-4 py-2.5">Theory (/{exam.theoryMax})</th>
                <th scope="col" className="px-4 py-2.5">Practical (/{exam.practicalMax})</th>
                <th scope="col" className="px-4 py-2.5">Total (/{exam.maxMarks})</th>
                <th scope="col" className="px-4 py-2.5">Grade</th>
                <th scope="col" className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {batchStudents.map((st) => {
                const entry = rowsMap[st.id] || { theoryMarks: 0, practicalMarks: 0 };
                const total = Number(entry.theoryMarks || 0) + Number(entry.practicalMarks || 0);
                const g = calculateGrade((total / exam.maxMarks) * 100);
                const pass = total >= 40;
                return (
                  <tr key={st.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2 font-mono text-[11px] text-slate-600">{st.id}</td>
                    <td className="px-4 py-2 font-semibold text-slate-900">{st.name}</td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        min={0}
                        max={exam.theoryMax}
                        aria-label={`Theory marks for ${st.name}`}
                        value={entry.theoryMarks}
                        onChange={(e) => handleChange(st.id, 'theoryMarks', e.target.value, exam.theoryMax)}
                        className="w-20 rounded-md border border-slate-300 px-2 py-1 text-xs font-semibold tabular-nums"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        min={0}
                        max={exam.practicalMax}
                        aria-label={`Practical marks for ${st.name}`}
                        value={entry.practicalMarks}
                        onChange={(e) => handleChange(st.id, 'practicalMarks', e.target.value, exam.practicalMax)}
                        className="w-20 rounded-md border border-slate-300 px-2 py-1 text-xs font-semibold tabular-nums"
                      />
                    </td>
                    <td className="px-4 py-2 font-bold text-navy-900 tabular-nums">{total}</td>
                    <td className="px-4 py-2 font-bold text-slate-800">{g.grade}</td>
                    <td className="px-4 py-2">
                      <StatusBadge status={pass ? 'Pass' : 'Fail'} />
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
