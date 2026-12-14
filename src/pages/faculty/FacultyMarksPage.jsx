import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { MarksEntryPanel } from '../../modules/examinations/MarksEntryPanel';

export function FacultyMarksPage() {
  useDocumentTitle('Marks Entry');
  return (
    <div className="space-y-5">
      <PageHeader
        title="Theory & Practical Marks Entry"
        subtitle="Enter examination scores, verify automated grade calculations, and publish results to student portals."
      />
      <MarksEntryPanel />
    </div>
  );
}
