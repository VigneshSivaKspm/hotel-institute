import { useState } from 'react';
import { CalendarDays, CheckCircle2, Plus, XCircle } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useActiveSandbox } from '../../hooks/useActiveSandbox';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { TrainingBanner } from '../../components/TrainingBanner';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { addDaysISO, formatCurrency, formatDate } from '../../utils/formatters';

export function TrainingReservationsPage() {
  useDocumentTitle('Hotel Reservation Management');
  const { studentId, student, sandbox } = useActiveSandbox();
  const { hotelCreateReservation, mutateSandbox } = useErpStore();
  const { showToast } = useToast();

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    guestName: '',
    guestPhone: '+91 98200 11223',
    guestEmail: 'guest@example.com',
    categoryId: 'CAT-01',
    checkIn: sandbox?.businessDate || '',
    checkOut: addDaysISO(sandbox?.businessDate || '', 2),
    adults: 2,
    source: 'Direct Website',
    mealPlan: 'CP (Room + Breakfast)',
    ratePerNight: 4500,
    advancePaid: 2000,
    specialRequest: '',
  });

  if (!sandbox) return null;

  const handleCatChange = (catId) => {
    const cat = sandbox.roomCategories.find((c) => c.id === catId);
    setForm((p) => ({ ...p, categoryId: catId, ratePerNight: cat?.baseRate || 4500 }));
  };

  const handleCreate = (e) => {
    e.preventDefault();
    const res = hotelCreateReservation(studentId, {
      ...form,
      checkIn: form.checkIn || sandbox.businessDate,
      checkOut: form.checkOut || addDaysISO(sandbox.businessDate, 2),
    });
    if (res) {
      showToast(`Created Simulated Reservation ${res.id} for ${res.guestName}`, 'success');
    }
    setOpen(false);
  };

  const cancelReservation = (resId) => {
    mutateSandbox(studentId, (sb) => ({
      ...sb,
      reservations: sb.reservations.map((r) => (r.id === resId ? { ...r, status: 'Cancelled' } : r)),
    }));
    showToast(`Reservation ${resId} marked Cancelled`, 'info');
  };

  const columns = [
    { key: 'id', label: 'Res ID', sortable: true },
    { key: 'guestName', label: 'Guest', sortable: true, render: (r) => <div><p className="font-semibold">{r.guestName}</p><p className="text-[11px] text-slate-500">{r.guestPhone}</p></div> },
    { key: 'categoryName', label: 'Room Category', sortable: true },
    { key: 'roomNumber', label: 'Room', render: (r) => r.roomNumber ? <strong className="font-mono">Rm {r.roomNumber}</strong> : <span className="text-slate-400">Unassigned</span> },
    { key: 'checkIn', label: 'Stay Dates', render: (r) => `${formatDate(r.checkIn)} → ${formatDate(r.checkOut)}` },
    { key: 'mealPlan', label: 'Plan' },
    { key: 'ratePerNight', label: 'Rate/Night', type: 'number', align: 'right', render: (r) => formatCurrency(r.ratePerNight) },
    { key: 'status', label: 'Status', sortable: true, render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) =>
        r.status === 'Confirmed' && (
          <button type="button" onClick={() => cancelReservation(r.id)} className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2 py-1 text-[11px] font-semibold text-red-700">
            <XCircle className="w-3 h-3" /> Cancel
          </button>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <TrainingBanner studentName={student?.name || sandbox.studentName} studentId={studentId} businessDate={sandbox.businessDate} />

      <PageHeader
        title="Hotel Reservation Management"
        subtitle="Manage room bookings across 6 room categories, rate plans, booking sources & pre-arrival deposits."
        badge={`${sandbox.reservations.length} Reservations`}
        actions={
          <button
            type="button"
            onClick={() => {
              setForm((p) => ({ ...p, guestName: '', checkIn: sandbox.businessDate, checkOut: addDaysISO(sandbox.businessDate, 2) }));
              setOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800"
          >
            <Plus className="w-3.5 h-3.5" /> New Reservation
          </button>
        }
      />

      {/* 6 Room Categories Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {sandbox.roomCategories.map((cat) => {
          const avail = sandbox.rooms.filter((r) => r.categoryId === cat.id && r.status.startsWith('Vacant')).length;
          return (
            <div key={cat.id} className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
              <p className="font-bold text-navy-900 truncate">{cat.name}</p>
              <p className="text-[11px] text-slate-500">{formatCurrency(cat.baseRate)} / night</p>
              <p className="text-[11px] font-semibold text-emerald-700 mt-1">{avail} Vacant</p>
            </div>
          );
        })}
      </div>

      <DataTable
        data={sandbox.reservations}
        columns={columns}
        caption="Virtual Hotel Reservations"
        searchPlaceholder="Search guest, reservation ID, room..."
        filters={[{ key: 'status', label: 'Status', options: ['Confirmed', 'Checked In', 'Checked Out', 'Cancelled'] }]}
        isSimulation
        exportFileName={`Sim_Reservations_${studentId}`}
      />

      <ModalDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Create Hotel Reservation (Simulation)"
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="res-sim-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Confirm Booking</button>
          </>
        }
      >
        <form id="res-sim-form" onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Guest Name" required>{(p) => <input {...p} type="text" value={form.guestName} onChange={(e) => setForm({ ...form, guestName: e.target.value })} className={inputClass} placeholder="e.g. Vikramaditya Rao" />}</FormField>
          <FormField label="Phone" required>{(p) => <input {...p} type="tel" value={form.guestPhone} onChange={(e) => setForm({ ...form, guestPhone: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Room Category">{(p) => <select {...p} value={form.categoryId} onChange={(e) => handleCatChange(e.target.value)} className={inputClass}>{sandbox.roomCategories.map((c) => <option key={c.id} value={c.id}>{c.name} ({formatCurrency(c.baseRate)})</option>)}</select>}</FormField>
          <FormField label="Booking Source">{(p) => <select {...p} value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} className={inputClass}><option value="Direct Website">Direct Website</option><option value="Corporate Desk">Corporate Desk</option><option value="Booking.com">Booking.com</option><option value="MakeMyTrip">MakeMyTrip</option><option value="Walk-In">Walk-In</option></select>}</FormField>
          <FormField label="Check-In Date">{(p) => <input {...p} type="date" value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Check-Out Date">{(p) => <input {...p} type="date" value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Rate / Night (₹)">{(p) => <input {...p} type="number" value={form.ratePerNight} onChange={(e) => setForm({ ...form, ratePerNight: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Advance Deposit (₹)">{(p) => <input {...p} type="number" min="0" value={form.advancePaid} onChange={(e) => setForm({ ...form, advancePaid: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Meal Plan">{(p) => <select {...p} value={form.mealPlan} onChange={(e) => setForm({ ...form, mealPlan: e.target.value })} className={inputClass}><option value="EP (Room Only)">EP (Room Only)</option><option value="CP (Room + Breakfast)">CP (Room + Breakfast)</option><option value="MAP (Half Board)">MAP (Half Board)</option><option value="AP (Full Board)">AP (Full Board)</option></select>}</FormField>
          <FormField label="Special Requests">{(p) => <input {...p} type="text" value={form.specialRequest} onChange={(e) => setForm({ ...form, specialRequest: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
