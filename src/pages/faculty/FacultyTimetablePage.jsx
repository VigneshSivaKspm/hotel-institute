import { Download, Printer } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { TimetableGrid } from '../../modules/academics/TimetableGrid';
import { exportTableToPDF } from '../../services/exportService';

export function FacultyTimetablePage() {
  useDocumentTitle('Teaching Timetable');
  const { core } = useErpStore();
  const timetable = core?.timetable || [];

  const handlePdf = () => {
    exportTableToPDF({
      title: 'Weekly Faculty & Lab Timetable',
      columns: ['Day', 'Time Slot', 'Subject / Practical', 'Batch', 'Room / Lab', 'Faculty'],
      rows: timetable.map((t) => [t.day, t.time, t.subject, t.batchId, t.room, t.facultyName]),
      filename: 'Faculty_Timetable.pdf',
    });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Weekly Teaching & Practical Lab Timetable"
        subtitle="Scheduled theory lectures, training kitchen sessions, and Virtual PMS lab hours."
        actions={
          <>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"><Printer className="w-3.5 h-3.5" /> Print</button>
            <button type="button" onClick={handlePdf} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white"><Download className="w-3.5 h-3.5" /> PDF Schedule</button>
          </>
        }
      />

      <TimetableGrid slots={timetable} showBatch />
    </div>
  );
}
