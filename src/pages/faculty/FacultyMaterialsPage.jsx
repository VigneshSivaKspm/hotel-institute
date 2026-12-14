import { useState } from 'react';
import { BookOpen, Eye, Plus, Trash2 } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { DataTable } from '../../components/DataTable';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { MaterialPreviewModal } from '../../modules/learning/MaterialPreviewModal';
import { formatDate, generateId, todayISO } from '../../utils/formatters';

export function FacultyMaterialsPage() {
  useDocumentTitle('Study Materials');
  const { core, addCollectionItem, deleteCollectionItem } = useErpStore();
  const { user } = useAuth();
  const { showToast } = useToast();

  const materials = core?.studyMaterials || [];
  const courses = core?.courses || [];
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(null);
  const [form, setForm] = useState({
    title: '',
    courseId: courses[0]?.id || '',
    subjectName: 'Food Production & Culinary Foundations',
    type: 'SOP Manual',
    summary: '',
  });

  const handleSave = (e) => {
    e.preventDefault();
    const course = courses.find((c) => c.id === form.courseId);
    const id = generateId('MAT', materials, 2);
    addCollectionItem('studyMaterials', {
      id,
      title: form.title,
      courseId: course?.id || '',
      courseName: course?.name || '',
      subjectId: 'SUB-CUSTOM',
      subjectName: form.subjectName,
      facultyId: user?.linkedId || 'FAC-01',
      facultyName: user?.name || 'Faculty',
      type: form.type,
      fileSize: '2.4 MB',
      uploadedDate: todayISO(),
      downloads: 1,
      summary: form.summary,
    });
    showToast(`Published study material "${form.title}"`, 'success');
    setOpen(false);
  };

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'title', label: 'Material Title', sortable: true },
    { key: 'courseName', label: 'Program', sortable: true },
    { key: 'type', label: 'Format', sortable: true },
    { key: 'uploadedDate', label: 'Uploaded', render: (r) => formatDate(r.uploadedDate) },
    { key: 'downloads', label: 'Views', type: 'number', sortable: true },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) => (
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setPreview(r)} className="p-1.5 rounded hover:bg-blue-50 text-blue-600"><Eye className="w-3.5 h-3.5" /></button>
          <button type="button" onClick={() => deleteCollectionItem('studyMaterials', r.id)} className="p-1.5 rounded hover:bg-red-50 text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Study Materials & Culinary SOPs"
        subtitle="Upload lecture handouts, standardized recipe formulas, PMS manuals, and HACCP reference decks."
        badge={`${materials.length} Resources`}
        actions={
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Publish Material
          </button>
        }
      />

      <DataTable data={materials} columns={columns} caption="Faculty Study Materials" searchPlaceholder="Search title, subject, format..." exportFileName="GrandElite_Study_Materials" />

      <ModalDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Publish New Study Material"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="mat-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Publish</button>
          </>
        }
      >
        <form id="mat-form" onSubmit={handleSave} className="space-y-3">
          <FormField label="Material Title" required>{(p) => <input {...p} type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} />}</FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Course">{(p) => <select {...p} value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} className={inputClass}>{courses.map((c) => <option key={c.id} value={c.id}>{c.code}</option>)}</select>}</FormField>
            <FormField label="Resource Type">{(p) => <select {...p} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={inputClass}><option value="Lecture Notes PDF">Lecture Notes PDF</option><option value="SOP Manual">SOP Manual</option><option value="Recipe Formula Sheet">Recipe Formula Sheet</option><option value="PMS Lab Workbook">PMS Lab Workbook</option></select>}</FormField>
          </div>
          <FormField label="Subject">{(p) => <input {...p} type="text" value={form.subjectName} onChange={(e) => setForm({ ...form, subjectName: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Summary / Notes" required>{(p) => <textarea {...p} rows={3} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>

      <MaterialPreviewModal material={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
