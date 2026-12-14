import { useMemo, useState } from 'react';
import { BedDouble, Edit2, Eye, Plus, Trash2, Users } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { FormField, inputClass } from '../../components/FormField';
import { AdmissionModal } from '../../modules/admissions/AdmissionModal';
import { StudentProfileModal } from '../../modules/students/StudentProfileModal';
import { formatCurrency } from '../../utils/formatters';

export function AdminStudentsPage() {
  useDocumentTitle('Student Management');
  const { core, updateCollectionItem, deleteCollectionItem } = useErpStore();
  const { showToast } = useToast();

  const [admitOpen, setAdmitOpen] = useState(false);
  const [viewStudent, setViewStudent] = useState(null);
  const [editStudent, setEditStudent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [editForm, setEditForm] = useState({ name: '', phone: '', city: '', status: 'Active', batchId: '' });

  const students = core?.students || [];
  const courses = core?.courses || [];
  const batches = core?.batches || [];

  const stats = useMemo(() => {
    const active = students.filter((s) => s.status === 'Active').length;
    const hostel = students.filter((s) => s.hostelResident).length;
    const pendingFeeStudents = students.filter((s) => s.pendingFee > 0).length;
    return { total: students.length, active, hostel, pendingFeeStudents };
  }, [students]);

  const openEdit = (st) => {
    setEditStudent(st);
    setEditForm({
      name: st.name,
      phone: st.phone,
      city: st.city,
      status: st.status,
      batchId: st.batchId,
    });
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    const batch = batches.find((b) => b.id === editForm.batchId);
    updateCollectionItem('students', editStudent.id, {
      ...editForm,
      batchCode: batch?.code || editStudent.batchCode,
    });
    showToast(`Updated student profile ${editStudent.id}`, 'success');
    setEditStudent(null);
  };

  const columns = [
    { key: 'id', label: 'Student ID', sortable: true },
    {
      key: 'name',
      label: 'Student',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900">{r.name}</p>
          <p className="text-[11px] text-slate-500">{r.rollNo} • {r.city}</p>
        </div>
      ),
    },
    { key: 'batchCode', label: 'Batch', sortable: true },
    {
      key: 'attendancePct',
      label: 'Attendance',
      type: 'number',
      sortable: true,
      render: (r) => (
        <span className={`font-semibold tabular-nums ${r.attendancePct < 75 ? 'text-red-600' : 'text-emerald-700'}`}>
          {r.attendancePct}%
        </span>
      ),
    },
    {
      key: 'pendingFee',
      label: 'Pending Fee',
      type: 'number',
      sortable: true,
      align: 'right',
      render: (r) => (
        <span className={`font-semibold tabular-nums ${r.pendingFee > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
          {formatCurrency(r.pendingFee)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setViewStudent(r)}
            aria-label={`View ${r.name}`}
            className="p-1.5 rounded hover:bg-blue-50 text-blue-600"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => openEdit(r)}
            aria-label={`Edit ${r.name}`}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-600"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            aria-label={`Delete ${r.name}`}
            className="p-1.5 rounded hover:bg-red-50 text-red-600"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Student Management"
        subtitle="Complete directory of enrolled hospitality students across all batches and programs."
        badge={`${students.length} Records`}
        actions={
          <button
            type="button"
            onClick={() => setAdmitOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" /> New Student Admission
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Total Enrolled" value={stats.total} icon={Users} accent="navy" />
        <StatCard label="Active Students" value={stats.active} icon={Users} accent="emerald" />
        <StatCard label="Hostel Residents" value={stats.hostel} icon={BedDouble} accent="blue" />
        <StatCard label="Fee Balance Due" value={stats.pendingFeeStudents} subValue="Students with pending dues" icon={Users} accent="amber" />
      </div>

      <DataTable
        data={students}
        columns={columns}
        caption="Grand Elite IHMCT Student Directory"
        searchPlaceholder="Search student ID, name, roll no, city..."
        searchKeys={['id', 'name', 'rollNo', 'batchCode', 'city', 'email']}
        filters={[
          { key: 'courseId', label: 'Courses', options: courses.map((c) => ({ value: c.id, label: c.code })) },
          { key: 'batchId', label: 'Batches', options: batches.map((b) => ({ value: b.id, label: b.code })) },
          { key: 'status', label: 'Status', options: ['Active', 'On Leave'] },
        ]}
        exportFileName="GrandElite_Students_Directory"
      />

      <AdmissionModal open={admitOpen} onClose={() => setAdmitOpen(false)} />
      <StudentProfileModal student={viewStudent} open={Boolean(viewStudent)} onClose={() => setViewStudent(null)} />

      <ModalDialog
        open={Boolean(editStudent)}
        onClose={() => setEditStudent(null)}
        title={`Edit Student — ${editStudent?.id}`}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setEditStudent(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">
              Cancel
            </button>
            <button type="submit" form="edit-student-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">
              Save Changes
            </button>
          </>
        }
      >
        <form id="edit-student-form" onSubmit={handleSaveEdit} className="space-y-3">
          <FormField label="Full Name" required>
            {(props) => (
              <input {...props} type="text" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className={inputClass} />
            )}
          </FormField>
          <FormField label="Phone" required>
            {(props) => (
              <input {...props} type="tel" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} className={inputClass} />
            )}
          </FormField>
          <FormField label="City">
            {(props) => (
              <input {...props} type="text" value={editForm.city} onChange={(e) => setEditForm({ ...editForm, city: e.target.value })} className={inputClass} />
            )}
          </FormField>
          <FormField label="Assigned Batch">
            {(props) => (
              <select {...props} value={editForm.batchId} onChange={(e) => setEditForm({ ...editForm, batchId: e.target.value })} className={inputClass}>
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>{b.code}</option>
                ))}
              </select>
            )}
          </FormField>
          <FormField label="Status">
            {(props) => (
              <select {...props} value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })} className={inputClass}>
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
              </select>
            )}
          </FormField>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Student Record"
        message={`Are you sure you want to remove ${deleteTarget?.name} (${deleteTarget?.id})?`}
        confirmLabel="Delete Student"
        onConfirm={() => {
          deleteCollectionItem('students', deleteTarget.id);
          showToast(`Removed student ${deleteTarget.id}`, 'info');
        }}
      />
    </div>
  );
}
