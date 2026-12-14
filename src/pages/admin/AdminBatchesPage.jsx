import { useState } from 'react';
import { Edit2, Eye, Layers, Plus, Trash2 } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { FormField, inputClass } from '../../components/FormField';
import { ACADEMIC_YEARS } from '../../utils/constants';
import { generateId } from '../../utils/formatters';

export function AdminBatchesPage() {
  useDocumentTitle('Batch Management');
  const { core, addCollectionItem, updateCollectionItem, deleteCollectionItem } = useErpStore();
  const { showToast } = useToast();

  const batches = core?.batches || [];
  const courses = core?.courses || [];
  const faculty = core?.faculty || [];
  const students = core?.students || [];

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [rosterBatch, setRosterBatch] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    code: '',
    name: '',
    courseId: courses[0]?.id || '',
    academicYear: '2025-26',
    semester: 1,
    coordinatorId: faculty[0]?.id || '',
    room: 'Hall 101',
    capacity: 30,
    status: 'Active',
  });

  const openAdd = () => {
    setEditing(null);
    setForm({
      code: '',
      name: '',
      courseId: courses[0]?.id || '',
      academicYear: '2025-26',
      semester: 1,
      coordinatorId: faculty[0]?.id || '',
      room: 'Hall 101',
      capacity: 30,
      status: 'Active',
    });
    setModalOpen(true);
  };

  const openEdit = (b) => {
    setEditing(b);
    setForm({
      code: b.code,
      name: b.name,
      courseId: b.courseId,
      academicYear: b.academicYear,
      semester: b.semester,
      coordinatorId: b.coordinatorId,
      room: b.room,
      capacity: b.capacity,
      status: b.status,
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const course = courses.find((c) => c.id === form.courseId);
    const fac = faculty.find((f) => f.id === form.coordinatorId);
    const payload = {
      ...form,
      courseName: course?.name || '',
      coordinatorName: fac?.name || '',
      semester: Number(form.semester),
      capacity: Number(form.capacity),
    };
    if (editing) {
      updateCollectionItem('batches', editing.id, payload);
      showToast(`Updated batch ${form.code}`, 'success');
    } else {
      const id = generateId('BAT', batches, 2);
      addCollectionItem('batches', { id, ...payload });
      showToast(`Created batch ${form.code}`, 'success');
    }
    setModalOpen(false);
  };

  const columns = [
    { key: 'code', label: 'Batch Code', sortable: true },
    { key: 'courseName', label: 'Program', sortable: true },
    { key: 'academicYear', label: 'Academic Year', sortable: true },
    { key: 'coordinatorName', label: 'Coordinator', sortable: true },
    { key: 'room', label: 'Classroom' },
    {
      key: 'strength',
      label: 'Enrolled / Cap',
      render: (r) => {
        const count = students.filter((s) => s.batchId === r.id).length;
        return <strong className="tabular-nums text-navy-900">{count} / {r.capacity}</strong>;
      },
    },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setRosterBatch(r)}
            className="inline-flex items-center gap-1 rounded bg-navy-50 px-2 py-1 text-[11px] font-semibold text-navy-900 hover:bg-navy-100"
          >
            <Eye className="w-3 h-3" /> Roster
          </button>
          <button type="button" onClick={() => openEdit(r)} aria-label={`Edit ${r.code}`} className="p-1.5 rounded hover:bg-slate-100 text-slate-600">
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => setDeleteTarget(r)} aria-label={`Delete ${r.code}`} className="p-1.5 rounded hover:bg-red-50 text-red-600">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  const rosterStudents = rosterBatch ? students.filter((s) => s.batchId === rosterBatch.id) : [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Batch Management"
        subtitle="Manage student cohorts, class coordinators, room assignments, and live capacity counts."
        badge={`${batches.length} Batches`}
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" /> Create Batch
          </button>
        }
      />

      <DataTable
        data={batches}
        columns={columns}
        caption="Institute Student Batches"
        searchPlaceholder="Search batch code, course, coordinator..."
        filters={[{ key: 'academicYear', label: 'Years', options: ACADEMIC_YEARS }]}
        exportFileName="GrandElite_Batches"
      />

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Batch ${editing.code}` : 'Create Student Batch'}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="batch-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Save Batch</button>
          </>
        }
      >
        <form id="batch-form" onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Batch Code" required>
            {(props) => <input {...props} type="text" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className={inputClass} placeholder="e.g. BHM-2026-C" />}
          </FormField>
          <FormField label="Batch Display Name" required>
            {(props) => <input {...props} type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />}
          </FormField>
          <FormField label="Course" className="sm:col-span-2">
            {(props) => (
              <select {...props} value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} className={inputClass}>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.name}</option>)}
              </select>
            )}
          </FormField>
          <FormField label="Academic Year">
            {(props) => (
              <select {...props} value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} className={inputClass}>
                {ACADEMIC_YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            )}
          </FormField>
          <FormField label="Coordinator">
            {(props) => (
              <select {...props} value={form.coordinatorId} onChange={(e) => setForm({ ...form, coordinatorId: e.target.value })} className={inputClass}>
                {faculty.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            )}
          </FormField>
          <FormField label="Room">
            {(props) => <input {...props} type="text" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} className={inputClass} />}
          </FormField>
          <FormField label="Max Capacity">
            {(props) => <input {...props} type="number" min="5" max="80" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className={inputClass} />}
          </FormField>
        </form>
      </ModalDialog>

      <ModalDialog
        open={Boolean(rosterBatch)}
        onClose={() => setRosterBatch(null)}
        title={`Batch Roster — ${rosterBatch?.code}`}
        subtitle={`${rosterBatch?.courseName} • ${rosterStudents.length} Students`}
        size="lg"
      >
        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 max-h-96 overflow-y-auto">
          {rosterStudents.map((st) => (
            <div key={st.id} className="flex items-center justify-between px-4 py-2.5 text-xs">
              <div>
                <p className="font-semibold text-slate-900">{st.name}</p>
                <p className="text-[11px] text-slate-500">{st.id} • Roll: {st.rollNo}</p>
              </div>
              <span className="font-semibold text-navy-900 tabular-nums">Att: {st.attendancePct}%</span>
            </div>
          ))}
        </div>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Batch"
        message={`Remove batch ${deleteTarget?.code}?`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteCollectionItem('batches', deleteTarget.id);
          showToast(`Deleted batch ${deleteTarget.code}`, 'info');
        }}
      />
    </div>
  );
}
