import { useState } from 'react';
import { Briefcase, Edit2, Plus, Trash2 } from 'lucide-react';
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
import { formatCurrency, generateId } from '../../utils/formatters';

export function AdminEmployeesPage() {
  useDocumentTitle('Employee Management');
  const { core, addCollectionItem, updateCollectionItem, deleteCollectionItem } = useErpStore();
  const { showToast } = useToast();

  const employees = core?.employees || [];
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    name: '',
    department: 'Accounts & Bursar Office',
    designation: 'Administrative Officer',
    shift: 'Day Shift',
    salary: 45000,
    email: '',
    phone: '',
    leaveBalance: 14,
    status: 'Active',
  });

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', department: 'Accounts & Bursar Office', designation: 'Administrative Officer', shift: 'Day Shift', salary: 45000, email: '', phone: '', leaveBalance: 14, status: 'Active' });
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({ ...row });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const payload = { ...form, salary: Number(form.salary), leaveBalance: Number(form.leaveBalance) };
    if (editing) {
      updateCollectionItem('employees', editing.id, payload);
      showToast(`Updated staff ${form.name}`, 'success');
    } else {
      addCollectionItem('employees', {
        id: generateId('EMP', employees, 2),
        employeeCode: `STF${2001 + employees.length}`,
        ...payload,
      });
      showToast(`Added employee ${form.name}`, 'success');
    }
    setModalOpen(false);
  };

  const columns = [
    { key: 'employeeCode', label: 'Staff Code', sortable: true },
    { key: 'name', label: 'Employee Name', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'designation', label: 'Designation' },
    { key: 'shift', label: 'Shift' },
    { key: 'leaveBalance', label: 'Leave Bal.', type: 'number' },
    { key: 'salary', label: 'Salary', type: 'number', align: 'right', render: (r) => formatCurrency(r.salary) },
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
        title="Employee Management"
        subtitle="Manage institute administration, bursar accounts, hostel wardens, lab assistants, and facility staff."
        badge={`${employees.length} Staff`}
        actions={
          <button type="button" onClick={openAdd} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Add Employee
          </button>
        }
      />
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
        <StatCard label="Non-Teaching Staff" value={employees.length} icon={Briefcase} accent="navy" />
        <StatCard label="Monthly Staff Payroll" value={formatCurrency(employees.reduce((s, e) => s + Number(e.salary || 0), 0))} icon={Briefcase} accent="gold" />
        <StatCard label="Active Status" value={employees.filter((e) => e.status === 'Active').length} icon={Briefcase} accent="emerald" />
      </div>
      <DataTable data={employees} columns={columns} caption="Non-Teaching Employees Directory" searchPlaceholder="Search staff name, department, role..." exportFileName="GrandElite_Employees" />

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Staff — ${editing.name}` : 'Add Staff Employee'}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="emp-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Save</button>
          </>
        }
      >
        <form id="emp-form" onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Name" required>{(p) => <input {...p} type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Department" required>{(p) => <input {...p} type="text" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Designation" required>{(p) => <input {...p} type="text" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Shift">{(p) => <input {...p} type="text" value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Email">{(p) => <input {...p} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Monthly Salary (₹)">{(p) => <input {...p} type="number" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Employee"
        message={`Remove ${deleteTarget?.name} from staff records?`}
        confirmLabel="Remove"
        onConfirm={() => {
          deleteCollectionItem('employees', deleteTarget.id);
          showToast(`Removed ${deleteTarget.name}`, 'info');
        }}
      />
    </div>
  );
}
