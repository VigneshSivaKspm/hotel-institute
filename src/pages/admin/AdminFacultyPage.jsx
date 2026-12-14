import { useState } from 'react';
import { Edit2, GraduationCap, Plus, Trash2 } from 'lucide-react';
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
import { formatCurrency, generateId, todayISO } from '../../utils/formatters';

export function AdminFacultyPage() {
  useDocumentTitle('Faculty Management');
  const { core, addCollectionItem, updateCollectionItem, deleteCollectionItem } = useErpStore();
  const { showToast } = useToast();

  const faculty = core?.faculty || [];
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    name: '',
    department: 'Food Production & Culinary Arts',
    designation: 'Assistant Professor',
    qualification: 'M.Sc. HHA',
    experienceYears: 6,
    salary: 75000,
    email: '',
    phone: '',
    weeklyHours: 18,
    status: 'Active',
  });

  const openAdd = () => {
    setEditing(null);
    setForm({
      name: '',
      department: 'Food Production & Culinary Arts',
      designation: 'Assistant Professor',
      qualification: 'M.Sc. HHA',
      experienceYears: 6,
      salary: 75000,
      email: '',
      phone: '',
      weeklyHours: 18,
      status: 'Active',
    });
    setModalOpen(true);
  };

  const openEdit = (f) => {
    setEditing(f);
    setForm({ ...f });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (editing) {
      updateCollectionItem('faculty', editing.id, {
        ...form,
        salary: Number(form.salary),
        experienceYears: Number(form.experienceYears),
        weeklyHours: Number(form.weeklyHours),
      });
      showToast(`Updated faculty ${form.name}`, 'success');
    } else {
      const id = generateId('FAC', faculty, 2);
      addCollectionItem('faculty', {
        id,
        employeeCode: `FAC${1001 + faculty.length}`,
        ...form,
        salary: Number(form.salary),
        experienceYears: Number(form.experienceYears),
        weeklyHours: Number(form.weeklyHours),
        joinedDate: todayISO(),
      });
      showToast(`Added faculty member ${form.name}`, 'success');
    }
    setModalOpen(false);
  };

  const totalPayroll = faculty.reduce((s, f) => s + Number(f.salary || 0), 0);

  const columns = [
    { key: 'employeeCode', label: 'Code', sortable: true },
    {
      key: 'name',
      label: 'Faculty Name',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900">{r.name}</p>
          <p className="text-[11px] text-slate-500">{r.qualification}</p>
        </div>
      ),
    },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'designation', label: 'Designation' },
    { key: 'weeklyHours', label: 'Hrs/Wk', type: 'number', sortable: true },
    { key: 'salary', label: 'Monthly Pay', type: 'number', sortable: true, align: 'right', render: (r) => formatCurrency(r.salary) },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) => (
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => openEdit(r)} className="p-1.5 rounded hover:bg-slate-100 text-slate-600"><Edit2 className="w-3.5 h-3.5" /></button>
          <button type="button" onClick={() => setDeleteTarget(r)} className="p-1.5 rounded hover:bg-red-50 text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Faculty Management"
        subtitle="Academic chefs, hospitality professors, PMS trainers, and teaching workload allocation."
        badge={`${faculty.length} Faculty`}
        actions={
          <button type="button" onClick={openAdd} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Add Faculty
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
        <StatCard label="Total Faculty" value={faculty.length} icon={GraduationCap} accent="navy" />
        <StatCard label="Monthly Faculty Payroll" value={formatCurrency(totalPayroll)} icon={GraduationCap} accent="gold" />
        <StatCard label="Avg Weekly Load" value={`${Math.round(faculty.reduce((a, b) => a + b.weeklyHours, 0) / Math.max(1, faculty.length))} hrs`} icon={GraduationCap} accent="blue" />
      </div>

      <DataTable data={faculty} columns={columns} caption="Faculty Directory" searchPlaceholder="Search faculty, department, designation..." exportFileName="GrandElite_Faculty" />

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Faculty — ${editing.name}` : 'Add New Faculty Member'}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="faculty-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Save Faculty</button>
          </>
        }
      >
        <form id="faculty-form" onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Full Name" required>{(p) => <input {...p} type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Department" required>{(p) => <input {...p} type="text" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Designation" required>{(p) => <input {...p} type="text" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Qualification">{(p) => <input {...p} type="text" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Email" required>{(p) => <input {...p} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Phone">{(p) => <input {...p} type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Monthly Salary (₹)">{(p) => <input {...p} type="number" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Weekly Hours">{(p) => <input {...p} type="number" value={form.weeklyHours} onChange={(e) => setForm({ ...form, weeklyHours: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Remove Faculty"
        message={`Remove ${deleteTarget?.name} from faculty directory?`}
        confirmLabel="Remove"
        onConfirm={() => {
          deleteCollectionItem('faculty', deleteTarget.id);
          showToast(`Removed ${deleteTarget.name}`, 'info');
        }}
      />
    </div>
  );
}
