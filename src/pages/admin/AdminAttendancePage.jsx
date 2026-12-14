import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { AttendancePanel } from '../../modules/attendance/AttendancePanel';

export function AdminAttendancePage() {
  useDocumentTitle('Attendance Management');
  return (
    <div className="space-y-5">
      <PageHeader
        title="Institute Attendance Management"
        subtitle="Mark daily subject/lab attendance, monitor defaulters (<75%), and export attendance registers."
      />
      <AttendancePanel titlePrefix="Institute Attendance" />
    </div>
  );
}
