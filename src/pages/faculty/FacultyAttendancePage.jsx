import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { AttendancePanel } from '../../modules/attendance/AttendancePanel';

export function FacultyAttendancePage() {
  useDocumentTitle('Student Attendance');
  return (
    <div className="space-y-5">
      <PageHeader
        title="Class & Lab Attendance"
        subtitle="Record lecture and practical kitchen/PMS attendance for your assigned batches."
      />
      <AttendancePanel titlePrefix="Faculty Class Attendance" />
    </div>
  );
}
