import { Download, Printer } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { TimetableGrid } from '../../modules/academics/TimetableGrid';
import { exportTableToPDF } from '../../services/exportService';

export function StudentTimetablePage() {
  useDocumentTitle('Class Timetable');
  const student = useCurrentStudent();
  const { core } = useErpStore();
  if (!student || !core) return null;

  const slots = core.timetable;

  const handlePdf = () => {
    exportTableToPDF({
      title: `Class Timetable — ${student.name} (${student.batchCode})`,
      columns: ['Day', 'Time', 'Subject / Practical Lab', 'Room', 'Faculty'],
      rows: slots.map((s) => [s.day, s.time, s.subject, s.room, s.facultyName]),
      filename: `Timetable_${student.batchCode}.pdf`,
    });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Weekly Class & Practical Lab Timetable"
        subtitle={`Batch ${student.batchCode} • ${student.courseName}`}
        actions={
          <>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"><Printer className="w-3.5 h-3.5" /> Print</button>
            <button type="button" onClick={handlePdf} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white"><Download className="w-3.5 h-3.5" /> PDF</button>
          </>
        }
      />

      <TimetableGrid slots={slots} showBatch={false} />
    </div>
  );
}
