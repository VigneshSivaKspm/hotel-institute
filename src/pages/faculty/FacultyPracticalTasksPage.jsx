import { useState } from 'react';
import { Hotel, Plus, Trash2 } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { DataTable } from '../../components/DataTable';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { TRAINING_MODULES } from '../../utils/constants';
import { addDaysISO, formatDate, generateId, todayISO } from '../../utils/formatters';

export function FacultyPracticalTasksPage() {
  useDocumentTitle('Practical Training Assignments');
  const { core, addCollectionItem, deleteCollectionItem, mutateCore } = useErpStore();
  const { user } = useAuth();
  const { showToast } = useToast();

  const scenarios = core?.practicalScenarios || [];
  const batches = core?.batches || [];
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    moduleKey: 'front-office',
    department: 'Front Office',
    batchId: batches[0]?.id || 'BAT-01',
    dueDate: addDaysISO(todayISO(), 7),
    difficulty: 'Intermediate',
    maxScore: 100,
    description: '',
  });

  const handleSave = (e) => {
    e.preventDefault();
    const id = generateId('PRC', scenarios, 2);
    const task = {
      id,
      ...form,
      maxScore: Number(form.maxScore),
      assignedBy: user?.name || 'Faculty',
      rubric: [
        { criterion: 'SOP & Technical Accuracy', weight: 35 },
        { criterion: 'Financial / GST / Yield Precision', weight: 30 },
        { criterion: 'Hospitality Communication & Etiquette', weight: 20 },
        { criterion: 'Turnaround & Completeness', weight: 15 },
      ],
    };
    mutateCore((c) => ({
      ...c,
      practicalScenarios: [task, ...c.practicalScenarios],
      notifications: [
        {
          id: `NTF-${Date.now()}`,
          title: `New Virtual Hotel Practical Assigned: ${task.title} (${task.batchId})`,
          role: 'student',
          time: 'Just now',
          read: false,
        },
        ...c.notifications,
      ],
    }));
    showToast(`Assigned Virtual Hotel Practical Scenario ${id} to ${form.batchId}`, 'success');
    setOpen(false);
  };

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'title', label: 'Practical Scenario', sortable: true },
    { key: 'department', label: 'Hotel Dept', sortable: true },
    { key: 'moduleKey', label: 'Lab Module' },
    { key: 'batchId', label: 'Target Batch', sortable: true },
    { key: 'difficulty', label: 'Level', sortable: true },
    { key: 'dueDate', label: 'Due Date', render: (r) => formatDate(r.dueDate) },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) => (
        <button type="button" onClick={() => deleteCollectionItem('practicalScenarios', r.id)} className="p-1.5 rounded hover:bg-red-50 text-red-600">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Virtual Hotel Practical Training Assignments"
        subtitle="Assign interactive hotel simulation exercises across Front Office, GST Billing, Restaurant POS, KDS, Housekeeping & Night Audit."
        badge={`${scenarios.length} Scenarios`}
        actions={
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Assign Practical Exercise
          </button>
        }
      />

      <DataTable
        data={scenarios}
        columns={columns}
        caption="Practical Training Scenarios"
        searchPlaceholder="Search scenario title, department, batch..."
        filters={[
          { key: 'department', label: 'Departments', options: ['Front Office', 'F&B Service', 'Food Production', 'Housekeeping', 'Hospitality Finance', 'Supply Chain', 'Guest Relations', 'Communication'] },
        ]}
        exportFileName="Virtual_Hotel_Practical_Scenarios"
      />

      <ModalDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Assign New Virtual Hotel Practical Exercise"
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="prc-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Assign to Batch</button>
          </>
        }
      >
        <form id="prc-form" onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Practical Exercise Title" required className="sm:col-span-2">{(p) => <input {...p} type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} placeholder="e.g. VIP Group Check-In & Split Folio Settlement" />}</FormField>
          <FormField label="Virtual Hotel Module">
            {(p) => (
              <select {...p} value={form.moduleKey} onChange={(e) => setForm({ ...form, moduleKey: e.target.value })} className={inputClass}>
                {TRAINING_MODULES.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
              </select>
            )}
          </FormField>
          <FormField label="Hotel Department">
            {(p) => (
              <select {...p} value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className={inputClass}>
                {['Front Office', 'F&B Service', 'Food Production', 'Housekeeping', 'Hospitality Finance', 'Supply Chain', 'Guest Relations', 'Communication'].map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            )}
          </FormField>
          <FormField label="Target Batch">{(p) => <select {...p} value={form.batchId} onChange={(e) => setForm({ ...form, batchId: e.target.value })} className={inputClass}>{batches.map((b) => <option key={b.id} value={b.id}>{b.code}</option>)}</select>}</FormField>
          <FormField label="Due Date">{(p) => <input {...p} type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Exercise Brief & Expected Deliverables" required className="sm:col-span-2">
            {(p) => <textarea {...p} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} />}
          </FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
