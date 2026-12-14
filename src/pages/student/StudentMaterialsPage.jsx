import { useState } from 'react';
import { Eye } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { DataTable } from '../../components/DataTable';
import { MaterialPreviewModal } from '../../modules/learning/MaterialPreviewModal';
import { formatDate } from '../../utils/formatters';

export function StudentMaterialsPage() {
  useDocumentTitle('Study Materials');
  const student = useCurrentStudent();
  const { core, updateCollectionItem } = useErpStore();
  const [preview, setPreview] = useState(null);

  const materials = core?.studyMaterials || [];
  if (!student) return null;

  const openMaterial = (m) => {
    setPreview(m);
    updateCollectionItem('studyMaterials', m.id, { downloads: (m.downloads || 0) + 1 });
  };

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'title', label: 'Resource Title', sortable: true },
    { key: 'subjectName', label: 'Subject', sortable: true },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'facultyName', label: 'Faculty' },
    { key: 'uploadedDate', label: 'Published', render: (r) => formatDate(r.uploadedDate) },
    {
      key: 'actions',
      label: 'Read / View',
      noExport: true,
      render: (r) => (
        <button
          type="button"
          onClick={() => openMaterial(r)}
          className="inline-flex items-center gap-1 rounded bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-navy-800"
        >
          <Eye className="w-3 h-3" /> Open
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Course Study Materials & SOP Manuals"
        subtitle="Access culinary formula sheets, Front Office SOPs, and lecture handouts uploaded by faculty."
        badge={`${materials.length} Resources`}
      />

      <DataTable
        data={materials}
        columns={columns}
        caption="Study Materials Library"
        searchPlaceholder="Search topic, subject, faculty..."
        filters={[{ key: 'type', label: 'Formats', options: ['Lecture Notes PDF', 'SOP Manual', 'Recipe Formula Sheet', 'PMS Lab Workbook', 'Case Study Deck'] }]}
        exportFileName="GrandElite_Study_Materials"
      />

      <MaterialPreviewModal material={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
