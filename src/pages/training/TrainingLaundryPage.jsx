import { useState } from 'react';
import { CheckCircle2, Plus, Shirt } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useActiveSandbox } from '../../hooks/useActiveSandbox';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { TrainingBanner } from '../../components/TrainingBanner';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function TrainingLaundryPage() {
  useDocumentTitle('Laundry Management');
  const { studentId, student, sandbox } = useActiveSandbox();
  const { hotelCreateLaundryOrder, hotelAdvanceLaundry } = useErpStore();
  const { showToast } = useToast();

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    roomNumber: sandbox?.rooms?.find((r) => r.status.startsWith('Occupied'))?.roomNumber || '101',
    serviceType: 'Express (2-Hr)',
    garment: 'Two-Piece Business Suit (Dry Clean)',
    qty: 1,
    rate: 550,
  });

  if (!sandbox) return null;

  const occupiedRooms = sandbox.rooms.filter((r) => r.status.startsWith('Occupied'));

  const handleCreate = (e) => {
    e.preventDefault();
    const room = occupiedRooms.find((r) => r.roomNumber === form.roomNumber);
    const base = Number(form.qty) * Number(form.rate);
    const surcharge = form.serviceType.includes('Express') ? base * 0.25 : 0;
    hotelCreateLaundryOrder(studentId, {
      roomNumber: form.roomNumber,
      guestName: room?.currentGuestName || `Room ${form.roomNumber} Guest`,
      serviceType: form.serviceType,
      items: [{ name: form.garment, qty: Number(form.qty), rate: Number(form.rate) }],
      totalAmount: Number((base + surcharge).toFixed(2)),
    });
    showToast(`Logged valet laundry order for Room ${form.roomNumber}`, 'success');
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <TrainingBanner studentName={student?.name || sandbox.studentName} studentId={studentId} businessDate={sandbox.businessDate} />

      <PageHeader
        title="Guest Valet Laundry & Linen Management"
        subtitle="Manage garment pickup, express 25% surcharge pricing, pressing cycle, and automatic Room Folio posting."
        actions={
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> New Valet Order
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sandbox.laundryOrders.map((ord) => (
          <div key={ord.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3 text-xs">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Shirt className="w-4 h-4 text-navy-900" />
                  <strong className="text-sm text-navy-900">{ord.id} • Room {ord.roomNumber}</strong>
                </div>
                <p className="text-slate-500 mt-0.5">{ord.guestName} • {ord.serviceType} • {formatDate(ord.receivedDate)}</p>
              </div>
              <StatusBadge status={ord.status} />
            </div>

            <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5 space-y-1">
              {ord.items.map((it, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>{it.qty}× {it.name}</span>
                  <strong>{formatCurrency(it.qty * it.rate)}</strong>
                </div>
              ))}
              <div className="border-t border-slate-200 pt-1 flex justify-between font-bold text-navy-900">
                <span>Total (Incl. Express if applicable):</span>
                <span>{formatCurrency(ord.totalAmount, true)}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`text-[11px] font-semibold ${ord.postedToFolio ? 'text-emerald-700' : 'text-amber-700'}`}>
                {ord.postedToFolio ? 'Posted to Room Folio ✓' : 'Not yet posted to Room Folio'}
              </span>
              <div className="flex gap-1.5">
                {ord.status !== 'Delivered' && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = ord.status === 'Received' ? 'Pressing' : 'Delivered';
                      hotelAdvanceLaundry(studentId, ord.id, next, next === 'Delivered');
                      showToast(`${ord.id} moved to ${next}${next === 'Delivered' ? ' & Posted to Room Folio' : ''}`, 'success');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-navy-800"
                  >
                    <CheckCircle2 className="w-3 h-3" /> {ord.status === 'Received' ? 'Move to Pressing' : 'Deliver & Post Folio'}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <ModalDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Log Guest Valet Laundry Ticket"
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="lnd-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Create Order</button>
          </>
        }
      >
        <form id="lnd-form" onSubmit={handleCreate} className="space-y-3">
          <FormField label="Occupied Room">
            {(p) => (
              <select {...p} value={form.roomNumber} onChange={(e) => setForm({ ...form, roomNumber: e.target.value })} className={inputClass}>
                {occupiedRooms.map((r) => <option key={r.id} value={r.roomNumber}>Room {r.roomNumber} — {r.currentGuestName}</option>)}
              </select>
            )}
          </FormField>
          <FormField label="Service Speed">
            {(p) => (
              <select {...p} value={form.serviceType} onChange={(e) => setForm({ ...form, serviceType: e.target.value })} className={inputClass}>
                <option value="Standard Same-Day">Standard Same-Day</option>
                <option value="Express (2-Hr)">Express (2-Hr, +25% Surcharge)</option>
              </select>
            )}
          </FormField>
          <FormField label="Garment & Care">{(p) => <input {...p} type="text" value={form.garment} onChange={(e) => setForm({ ...form, garment: e.target.value })} className={inputClass} />}</FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Qty">{(p) => <input {...p} type="number" min="1" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} className={inputClass} />}</FormField>
            <FormField label="Unit Rate (₹)">{(p) => <input {...p} type="number" min="50" value={form.rate} onChange={(e) => setForm({ ...form, rate: e.target.value })} className={inputClass} />}</FormField>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
