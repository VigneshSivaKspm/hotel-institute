import { useState } from 'react';
import { BookOpen, Edit2, Eye, Plus, Trash2 } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { DataTable } from '../../components/DataTable';
import { ModalDialog } from '../../components/ModalDialog';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { FormField, inputClass } from '../../components/FormField';
import { formatCurrency, generateId } from '../../utils/formatters';

export function AdminCoursesPage() {
  useDocumentTitle('Courses & Subjects');
  const { core, addCollectionItem, updateCollectionItem, deleteCollectionItem } = useErpStore();
  const { showToast } = useToast();

  const courses = core?.courses || [];
  const subjects = core?.subjects || [];
  const faculty = core?.faculty || [];

  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [deleteCourse, setDeleteCourse] = useState(null);

  const [courseForm, setCourseForm] = useState({
    code: '',
    name: '',
    duration: '1 Year (2 Sem)',
    annualFee: 120000,
    labFee: 20000,
    credits: 48,
    department: 'Hospitality Core',
  });

  const [subjForm, setSubjForm] = useState({
    code: '',
    name: '',
    type: 'Theory + Lab',
    credits: 4,
    facultyId: faculty[0]?.id || '',
  });

  const openAddCourse = () => {
    setEditingCourse(null);
    setCourseForm({
      code: '',
      name: '',
      duration: '1 Year (2 Sem)',
      annualFee: 120000,
      labFee: 20000,
      credits: 48,
      department: 'Hospitality Core',
    });
    setCourseModalOpen(true);
  };

  const openEditCourse = (c) => {
    setEditingCourse(c);
    setCourseForm({
      code: c.code,
      name: c.name,
      duration: c.duration,
      annualFee: c.annualFee,
      labFee: c.labFee,
      credits: c.credits,
      department: c.department,
    });
    setCourseModalOpen(true);
  };

  const handleSaveCourse = (e) => {
    e.preventDefault();
    const totalFee = Number(courseForm.annualFee) + Number(courseForm.labFee);
    if (editingCourse) {
      updateCollectionItem('courses', editingCourse.id, { ...courseForm, totalFee });
      showToast(`Updated course ${courseForm.code}`, 'success');
    } else {
      const id = generateId('CRS', courses, 2);
      addCollectionItem('courses', { id, ...courseForm, totalFee, subjectCount: 0 });
      showToast(`Added course ${courseForm.name}`, 'success');
    }
    setCourseModalOpen(false);
  };

  const handleAddSubject = (e) => {
    e.preventDefault();
    if (!selectedCourse || !subjForm.name.trim()) return;
    const newSub = {
      id: `SUB-${selectedCourse.code}-${Date.now().toString().slice(-4)}`,
      courseId: selectedCourse.id,
      ...subjForm,
      credits: Number(subjForm.credits),
      semester: 1,
    };
    addCollectionItem('subjects', newSub);
    setSubjForm({ ...subjForm, code: '', name: '' });
    showToast(`Added subject ${newSub.name} to ${selectedCourse.code}`, 'success');
  };

  const columns = [
    { key: 'code', label: 'Code', sortable: true },
    { key: 'name', label: 'Program / Course Title', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'duration', label: 'Duration', sortable: true },
    {
      key: 'subjectCount',
      label: 'Subjects',
      type: 'number',
      render: (r) => subjects.filter((s) => s.courseId === r.id).length,
    },
    {
      key: 'totalFee',
      label: 'Total Fee/Yr',
      type: 'number',
      sortable: true,
      align: 'right',
      render: (r) => <strong className="tabular-nums text-navy-900">{formatCurrency(r.totalFee)}</strong>,
    },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSelectedCourse(r)}
            className="inline-flex items-center gap-1 rounded bg-navy-50 border border-navy-100 px-2 py-1 text-[11px] font-semibold text-navy-900 hover:bg-navy-100"
          >
            <Eye className="w-3 h-3" /> Subjects
          </button>
          <button type="button" onClick={() => openEditCourse(r)} aria-label={`Edit ${r.name}`} className="p-1.5 rounded hover:bg-slate-100 text-slate-600">
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => setDeleteCourse(r)} aria-label={`Delete ${r.name}`} className="p-1.5 rounded hover:bg-red-50 text-red-600">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  const courseSubjects = selectedCourse ? subjects.filter((s) => s.courseId === selectedCourse.id) : [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Courses & Subjects"
        subtitle="Manage hospitality degree, diploma, and certificate programs with nested curriculum subjects."
        badge={`${courses.length} Courses • ${subjects.length} Subjects`}
        actions={
          <button
            type="button"
            onClick={openAddCourse}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" /> Add Course
          </button>
        }
      />

      <DataTable
        data={courses}
        columns={columns}
        caption="Institute Courses & Fee Structure"
        searchPlaceholder="Search course code, name, department..."
        exportFileName="GrandElite_Courses"
      />

      {/* Course Add/Edit Modal */}
      <ModalDialog
        open={courseModalOpen}
        onClose={() => setCourseModalOpen(false)}
        title={editingCourse ? `Edit Course ${editingCourse.code}` : 'Add Hospitality Course'}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setCourseModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="course-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Save Course</button>
          </>
        }
      >
        <form id="course-form" onSubmit={handleSaveCourse} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Course Code" required>
            {(props) => <input {...props} type="text" value={courseForm.code} onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })} className={inputClass} placeholder="e.g. BHM-3Y" />}
          </FormField>
          <FormField label="Department" required>
            {(props) => <input {...props} type="text" value={courseForm.department} onChange={(e) => setCourseForm({ ...courseForm, department: e.target.value })} className={inputClass} />}
          </FormField>
          <FormField label="Course Name" required className="sm:col-span-2">
            {(props) => <input {...props} type="text" value={courseForm.name} onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })} className={inputClass} />}
          </FormField>
          <FormField label="Duration" required>
            {(props) => <input {...props} type="text" value={courseForm.duration} onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })} className={inputClass} />}
          </FormField>
          <FormField label="Credits" required>
            {(props) => <input {...props} type="number" value={courseForm.credits} onChange={(e) => setCourseForm({ ...courseForm, credits: Number(e.target.value) })} className={inputClass} />}
          </FormField>
          <FormField label="Annual Tuition Fee (₹)" required>
            {(props) => <input {...props} type="number" value={courseForm.annualFee} onChange={(e) => setCourseForm({ ...courseForm, annualFee: Number(e.target.value) })} className={inputClass} />}
          </FormField>
          <FormField label="Practical Lab Fee (₹)" required>
            {(props) => <input {...props} type="number" value={courseForm.labFee} onChange={(e) => setCourseForm({ ...courseForm, labFee: Number(e.target.value) })} className={inputClass} />}
          </FormField>
        </form>
      </ModalDialog>

      {/* Subjects Modal */}
      <ModalDialog
        open={Boolean(selectedCourse)}
        onClose={() => setSelectedCourse(null)}
        title={`Subjects — ${selectedCourse?.name || ''}`}
        subtitle={`Course Code: ${selectedCourse?.code} • ${courseSubjects.length} Subjects`}
        size="lg"
      >
        <div className="space-y-4">
          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 overflow-hidden">
            {courseSubjects.map((s) => (
              <div key={s.id} className="flex items-center justify-between px-4 py-2.5 text-xs bg-white">
                <div>
                  <p className="font-semibold text-slate-900">
                    <span className="font-mono text-navy-700 mr-1.5">{s.code}</span>
                    {s.name}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {s.type} • {s.credits} Credits • Faculty: {faculty.find((f) => f.id === s.facultyId)?.name || s.facultyId}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    deleteCollectionItem('subjects', s.id);
                    showToast(`Removed subject ${s.code}`, 'info');
                  }}
                  aria-label={`Delete subject ${s.name}`}
                  className="p-1.5 rounded hover:bg-red-50 text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddSubject} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-3">
            <h3 className="text-xs font-bold text-navy-900 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" /> Add Subject to {selectedCourse?.code}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <input
                type="text"
                required
                placeholder="Code (e.g. BHM-106)"
                value={subjForm.code}
                onChange={(e) => setSubjForm({ ...subjForm, code: e.target.value })}
                className={inputClass}
              />
              <input
                type="text"
                required
                placeholder="Subject Name"
                value={subjForm.name}
                onChange={(e) => setSubjForm({ ...subjForm, name: e.target.value })}
                className={`${inputClass} sm:col-span-2`}
              />
              <select
                value={subjForm.facultyId}
                onChange={(e) => setSubjForm({ ...subjForm, facultyId: e.target.value })}
                className={inputClass}
              >
                {faculty.map((f) => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end">
              <button type="submit" className="rounded-lg bg-navy-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-navy-800">
                Add Subject
              </button>
            </div>
          </form>
        </div>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteCourse)}
        onClose={() => setDeleteCourse(null)}
        title="Delete Course"
        message={`Delete ${deleteCourse?.name} (${deleteCourse?.code})?`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteCollectionItem('courses', deleteCourse.id);
          showToast(`Deleted course ${deleteCourse.code}`, 'info');
        }}
      />
    </div>
  );
}
