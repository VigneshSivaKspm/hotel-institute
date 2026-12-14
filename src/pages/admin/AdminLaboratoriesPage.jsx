import { useState } from 'react';
import { CalendarDays, FlaskConical, Plus } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { formatDate, generateId, todayISO } from '../../utils/formatters';

export function AdminLaboratoriesPage() {
  useDocumentTitle('Laboratory Management');
  const { core, addCollectionItem, updateCollectionItem } = useErpStore();
  const { showToast } = useToast();

  const labs = core?.laboratories || [];
  const bookings = core?.labBookings || [];
  const batches = core?.batches || [];
  const faculty = core?.faculty || [];

  const [bookOpen, setBookOpen] = useState(false);
  const [form, setForm] = useState({
    labId: labs[0]?.id || '',
    batchId: batches[0]?.id || '',
    facultyName: faculty[0]?.name || '',
    date: todayISO(),
    slot: '09:00 AM - 12:00 PM',
    topic: '',
  });

  const handleSchedule = (e) => {
    e.preventDefault();
    const lab = labs.find((l) => l.id === form.labId);
    const batch = batches.find((b) => b.id === form.batchId);
    const id = generateId('LRES', bookings, 2);
    addCollectionItem('labBookings', {
      id,
      labId: lab?.id,
      labName: lab?.name,
      batchId: batch?.id,
      batchCode: batch?.code,
      facultyName: form.facultyName,
      date: form.date,
      slot: form.slot,
      topic: form.topic,
      status: 'Confirmed',
    });
    showToast(`Scheduled practical lab session ${id}`, 'success');
    setBookOpen(false);
  };

  const bookingCols = [
    { key: 'id', label: 'Session ID', sortable: true },
    { key: 'labName', label: 'Laboratory', sortable: true },
    { key: 'batchCode', label: 'Batch', sortable: true },
    { key: 'facultyName', label: 'Instructor' },
    { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
    { key: 'slot', label: 'Time Slot' },
    { key: 'topic', label: 'Practical Topic' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Practical Training Laboratories"
        subtitle="Manage all 6 specialized culinary, bakery, F&B, housekeeping, PMS, and HACCP training laboratories."
        badge={`${labs.length} Labs`}
        actions={
          <button type="button" onClick={() => setBookOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Book Lab Session
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {labs.map((lab) => {
          const inCharge = faculty.find((f) => f.id === lab.inCharge);
          return (
            <div key={lab.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-navy-900 text-gold-400">
                    <FlaskConical className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-navy-900">{lab.name}</h2>
                    <p className="text-[11px] text-slate-500">{lab.code} • {lab.floor}</p>
                  </div>
                </div>
                <StatusBadge status={lab.status} />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center rounded-lg bg-slate-50 p-2 text-xs">
                <div>
                  <p className="text-[10px] text-slate-500">Stations</p>
                  <strong className="text-navy-900">{lab.capacity}</strong>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500">Equipment</p>
                  <strong className="text-navy-900">{lab.equipmentCount}</strong>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500">Utilization</p>
                  <strong className="text-emerald-700">{lab.utilizationPct}%</strong>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-500 truncate">In-Charge: <strong className="text-slate-800">{inCharge?.name || lab.inCharge}</strong></span>
                <button
                  type="button"
                  onClick={() => {
                    const next = lab.status === 'Operational' ? 'Maintenance' : 'Operational';
                    updateCollectionItem('laboratories', lab.id, { status: next });
                    showToast(`${lab.code} marked ${next}`, 'info');
                  }}
                  className="text-[11px] font-semibold text-blue-600 hover:underline shrink-0"
                >
                  Toggle Maint.
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <DataTable data={bookings} columns={bookingCols} caption="Practical Lab Schedule" searchPlaceholder="Search lab, batch, topic..." exportFileName="GrandElite_Lab_Schedule" />

      <ModalDialog
        open={bookOpen}
        onClose={() => setBookOpen(false)}
        title="Schedule Lab Practical Session"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setBookOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="lab-book-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Confirm Booking</button>
          </>
        }
      >
        <form id="lab-book-form" onSubmit={handleSchedule} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormField label="Laboratory" className="sm:col-span-2">{(p) => <select {...p} value={form.labId} onChange={(e) => setForm({ ...form, labId: e.target.value })} className={inputClass}>{labs.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select>}</FormField>
          <FormField label="Batch">{(p) => <select {...p} value={form.batchId} onChange={(e) => setForm({ ...form, batchId: e.target.value })} className={inputClass}>{batches.map((b) => <option key={b.id} value={b.id}>{b.code}</option>)}</select>}</FormField>
          <FormField label="Faculty Instructor">{(p) => <select {...p} value={form.facultyName} onChange={(e) => setForm({ ...form, facultyName: e.target.value })} className={inputClass}>{faculty.map((f) => <option key={f.id} value={f.name}>{f.name}</option>)}</select>}</FormField>
          <FormField label="Date">{(p) => <input {...p} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Time Slot">{(p) => <input {...p} type="text" value={form.slot} onChange={(e) => setForm({ ...form, slot: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Practical Session Topic" required className="sm:col-span-2">{(p) => <input {...p} type="text" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className={inputClass} placeholder="e.g. Laminated Pastry & Chocolate Tempering" />}</FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
