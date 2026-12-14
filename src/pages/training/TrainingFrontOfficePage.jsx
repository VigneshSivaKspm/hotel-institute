import { useState } from 'react';
import { CheckCircle2, KeyRound, LogIn, LogOut, UserPlus } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useActiveSandbox } from '../../hooks/useActiveSandbox';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { TrainingBanner } from '../../components/TrainingBanner';
import { StatusBadge } from '../../components/StatusBadge';
import { Tabs } from '../../components/Tabs';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { HotelInvoiceModal } from '../../modules/hotel-simulator/HotelInvoiceModal';
import { formatCurrency } from '../../utils/formatters';

export function TrainingFrontOfficePage() {
  useDocumentTitle('Front Office Operations');
  const { studentId, student, sandbox } = useActiveSandbox();
  const { hotelCheckInGuest, hotelCheckOutGuest, hotelCreateReservation, hotelUpdateRoom } = useErpStore();
  const { showToast } = useToast();

  const [tab, setTab] = useState('rack');
  const [checkInTarget, setCheckInTarget] = useState(null);
  const [checkInForm, setCheckInForm] = useState({ roomId: '', idType: 'Passport', idNumber: '', advancePaid: 4500, grcNotes: '' });

  const [checkOutFolio, setCheckOutFolio] = useState(null);
  const [payMode, setPayMode] = useState('Credit Card');
  const [discount, setDiscount] = useState(0);
  const [generatedInvoice, setGeneratedInvoice] = useState(null);

  const [walkInOpen, setWalkInOpen] = useState(false);
  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('+91 98201 55500');
  const [walkInRoomId, setWalkInRoomId] = useState('');

  if (!sandbox) return null;

  const vacantCleanRooms = sandbox.rooms.filter((r) => r.status === 'Vacant Clean' || r.status === 'Inspected' || r.status === 'Reserved');
  const pendingArrivals = sandbox.reservations.filter((r) => r.status === 'Confirmed');
  const activeGuests = sandbox.reservations.filter((r) => r.status === 'Checked In');

  const openCheckInModal = (res) => {
    const matchingRoom = vacantCleanRooms.find((r) => r.categoryId === res.categoryId) || vacantCleanRooms[0];
    setCheckInTarget(res);
    setCheckInForm({
      roomId: matchingRoom?.id || '',
      idType: 'Passport',
      idNumber: 'IND-GRC-' + Math.floor(1000 + Math.random() * 9000),
      advancePaid: res.advancePaid || 2500,
      grcNotes: res.specialRequest || '',
    });
  };

  const handleConfirmCheckIn = (e) => {
    e.preventDefault();
    if (!checkInForm.roomId) {
      showToast('No Vacant Clean room available for allocation! Clean a room in Housekeeping first.', 'error');
      return;
    }
    hotelCheckInGuest(studentId, { reservationId: checkInTarget.id, ...checkInForm });
    showToast(`Checked In ${checkInTarget.guestName} with signed GRC & room allocation.`, 'success');
    setCheckInTarget(null);
  };

  const handleWalkInCheckIn = (e) => {
    e.preventDefault();
    const room = sandbox.rooms.find((r) => r.id === walkInRoomId) || vacantCleanRooms[0];
    if (!room) {
      showToast('No vacant clean room available.', 'error');
      return;
    }
    const res = hotelCreateReservation(studentId, {
      guestName: walkInName,
      guestPhone: walkInPhone,
      categoryId: room.categoryId,
      ratePerNight: room.rate,
      source: 'Walk-In',
      advancePaid: room.rate,
    });
    if (res) {
      hotelCheckInGuest(studentId, {
        reservationId: res.id,
        roomId: room.id,
        idType: 'Aadhaar / Passport',
        idNumber: 'WLK-' + Date.now().toString().slice(-5),
        advancePaid: room.rate,
        grcNotes: 'Walk-in Guest Registration Completed',
      });
      showToast(`Registered & Checked-In Walk-In Guest ${walkInName} in Room ${room.roomNumber}!`, 'success');
    }
    setWalkInOpen(false);
    setWalkInName('');
  };

  const handleConfirmCheckOut = (e) => {
    e.preventDefault();
    const inv = hotelCheckOutGuest(studentId, {
      folioId: checkOutFolio.id,
      paymentMode: payMode,
      discount: Number(discount || 0),
    });
    setCheckOutFolio(null);
    if (inv) {
      setGeneratedInvoice(inv);
      showToast(`Checked out Rm ${inv.roomNumber} & generated Simulated Tax Invoice ${inv.id}.`, 'success');
    }
  };

  const roomColor = (status) => {
    if (status === 'Vacant Clean' || status === 'Inspected') return 'border-emerald-300 bg-emerald-50/70 text-emerald-950';
    if (status.startsWith('Occupied')) return 'border-blue-300 bg-blue-50/80 text-blue-950';
    if (status === 'Reserved') return 'border-amber-300 bg-amber-50/80 text-amber-950';
    if (status === 'Out of Order') return 'border-red-300 bg-red-50/80 text-red-950';
    return 'border-orange-300 bg-orange-50/70 text-orange-950';
  };

  return (
    <div className="space-y-5">
      <TrainingBanner studentName={student?.name || sandbox.studentName} studentId={studentId} businessDate={sandbox.businessDate} />

      <PageHeader
        title="Front Office Operations, Registration & Room Rack"
        subtitle="Manage 50-room allocation rack, Guest Registration Cards (GRC), Check-In & Folio Check-Out."
        actions={
          <button
            type="button"
            onClick={() => {
              setWalkInRoomId(vacantCleanRooms[0]?.id || '');
              setWalkInOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800"
          >
            <UserPlus className="w-3.5 h-3.5" /> Walk-In Guest Registration &amp; Check-In
          </button>
        }
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { key: 'rack', label: '50-Room Rack & Allocation', count: sandbox.rooms.length, icon: KeyRound },
          { key: 'arrivals', label: 'Pending Arrivals (Check-In)', count: pendingArrivals.length, icon: LogIn },
          { key: 'inhouse', label: 'In-House Guests (Check-Out)', count: activeGuests.length, icon: LogOut },
          { key: 'guests', label: 'Guest Profile Directory', count: sandbox.guests.length },
        ]}
      />

      {tab === 'rack' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-200 border border-emerald-400" /> Vacant Clean</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-blue-200 border border-blue-400" /> Occupied</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-orange-200 border border-orange-400" /> Vacant Dirty</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-amber-200 border border-amber-400" /> Reserved</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-red-200 border border-red-400" /> Out of Order</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2.5">
            {sandbox.rooms.map((rm) => {
              const folio = sandbox.folios.find((f) => f.roomId === rm.id && f.status === 'Open');
              return (
                <div key={rm.id} className={`rounded-lg border p-2.5 text-xs flex flex-col justify-between gap-1.5 ${roomColor(rm.status)}`}>
                  <div className="flex items-center justify-between">
                    <strong className="font-mono text-sm">{rm.roomNumber}</strong>
                    <span className="text-[9px] font-bold uppercase">{rm.categoryName.slice(0, 3)}</span>
                  </div>
                  <p className="text-[10px] font-semibold truncate">{rm.status}</p>
                  <p className="text-[10px] truncate opacity-85">{rm.currentGuestName || formatCurrency(rm.rate)}</p>
                  {folio ? (
                    <button
                      type="button"
                      onClick={() => setCheckOutFolio(folio)}
                      className="mt-1 rounded bg-navy-900 px-1.5 py-1 text-[10px] font-semibold text-white hover:bg-navy-800"
                    >
                      Check-Out
                    </button>
                  ) : rm.status === 'Vacant Dirty' ? (
                    <button
                      type="button"
                      onClick={() => {
                        hotelUpdateRoom(studentId, rm.id, { status: 'Vacant Clean', linenChanged: true });
                        showToast(`Room ${rm.roomNumber} marked Vacant Clean`, 'success');
                      }}
                      className="mt-1 rounded bg-emerald-700 px-1.5 py-1 text-[10px] font-semibold text-white"
                    >
                      Quick Clean
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'arrivals' && (
        <div className="space-y-3">
          {pendingArrivals.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
              All confirmed arrivals are checked in. Create a new reservation or walk-in registration!
            </div>
          ) : (
            pendingArrivals.map((res) => (
              <div key={res.id} className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs space-y-1">
                  <div className="flex items-center gap-2">
                    <strong className="text-sm text-navy-900">{res.guestName}</strong>
                    <StatusBadge status={res.status} />
                    <span className="font-mono text-[11px] text-slate-400">{res.id}</span>
                  </div>
                  <p className="text-slate-600">{res.categoryName} • {res.mealPlan} • {formatCurrency(res.ratePerNight)}/night • Advance: {formatCurrency(res.advancePaid)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => openCheckInModal(res)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800 shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5" /> Allocate Room &amp; Check-In
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'inhouse' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {activeGuests.map((res) => {
            const folio = sandbox.folios.find((f) => f.reservationId === res.id && f.status === 'Open');
            const totalCharges = folio ? folio.charges.reduce((s, c) => s + Number(c.total || 0), 0) : 0;
            const totalPaid = folio ? folio.payments.reduce((s, p) => s + Number(p.amount || 0), 0) : 0;
            return (
              <div key={res.id} className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <p className="font-bold text-navy-900 text-sm">Room {res.roomNumber} — {res.guestName}</p>
                  <p className="text-slate-500">{res.categoryName} • GRC Signed: {res.grcSigned ? 'Yes' : 'Pending'}</p>
                  <p>Folio Total: <strong>{formatCurrency(totalCharges, true)}</strong> • Balance Due: <strong className="text-amber-700">{formatCurrency(Math.max(0, totalCharges - totalPaid), true)}</strong></p>
                </div>
                {folio && (
                  <button
                    type="button"
                    onClick={() => setCheckOutFolio(folio)}
                    className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-800 shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Check-Out
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'guests' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {sandbox.guests.map((g) => (
            <div key={g.id} className="rounded-xl border border-slate-200 bg-white p-4 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <strong className="text-sm text-navy-900">{g.name}</strong>
                <span className="rounded bg-gold-100 px-2 py-0.5 text-[10px] font-bold text-gold-600">{g.vipTier}</span>
              </div>
              <p className="text-slate-600">{g.phone} • {g.city}</p>
              <p className="text-slate-500">ID: {g.idType} ({g.idNumber})</p>
              <p className="text-[11px] text-navy-700 italic">{g.preferences}</p>
            </div>
          ))}
        </div>
      )}

      {/* Check-In + GRC Modal */}
      <ModalDialog
        open={Boolean(checkInTarget)}
        onClose={() => setCheckInTarget(null)}
        title={`Guest Registration & Check-In — ${checkInTarget?.guestName}`}
        subtitle={`Reservation ${checkInTarget?.id} • ${checkInTarget?.categoryName}`}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setCheckInTarget(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="checkin-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Complete Check-In</button>
          </>
        }
      >
        <form id="checkin-form" onSubmit={handleConfirmCheckIn} className="space-y-3">
          <FormField label="Allocate Room Number" required>
            {(p) => (
              <select {...p} value={checkInForm.roomId} onChange={(e) => setCheckInForm({ ...checkInForm, roomId: e.target.value })} className={inputClass}>
                {vacantCleanRooms.map((r) => (
                  <option key={r.id} value={r.id}>Room {r.roomNumber} — {r.categoryName} ({formatCurrency(r.rate)})</option>
                ))}
              </select>
            )}
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="ID Proof Type">
              {(p) => (
                <select {...p} value={checkInForm.idType} onChange={(e) => setCheckInForm({ ...checkInForm, idType: e.target.value })} className={inputClass}>
                  <option value="Passport">Passport</option>
                  <option value="Aadhaar">Aadhaar</option>
                  <option value="Driving License">Driving License</option>
                </select>
              )}
            </FormField>
            <FormField label="ID Document Number" required>
              {(p) => <input {...p} type="text" value={checkInForm.idNumber} onChange={(e) => setCheckInForm({ ...checkInForm, idNumber: e.target.value })} className={inputClass} />}
            </FormField>
          </div>
          <FormField label="Check-In Deposit Collected (₹)">
            {(p) => <input {...p} type="number" min="0" value={checkInForm.advancePaid} onChange={(e) => setCheckInForm({ ...checkInForm, advancePaid: e.target.value })} className={inputClass} />}
          </FormField>
          <FormField label="GRC Preferences & Notes">
            {(p) => <input {...p} type="text" value={checkInForm.grcNotes} onChange={(e) => setCheckInForm({ ...checkInForm, grcNotes: e.target.value })} className={inputClass} />}
          </FormField>
        </form>
      </ModalDialog>

      {/* Walk-In Check-In Modal */}
      <ModalDialog
        open={walkInOpen}
        onClose={() => setWalkInOpen(false)}
        title="Walk-In Guest Registration Card & Check-In"
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setWalkInOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="walkin-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Register &amp; Check-In</button>
          </>
        }
      >
        <form id="walkin-form" onSubmit={handleWalkInCheckIn} className="space-y-3">
          <FormField label="Guest Full Name" required>{(p) => <input {...p} type="text" value={walkInName} onChange={(e) => setWalkInName(e.target.value)} className={inputClass} />}</FormField>
          <FormField label="Guest Phone" required>{(p) => <input {...p} type="tel" value={walkInPhone} onChange={(e) => setWalkInPhone(e.target.value)} className={inputClass} />}</FormField>
          <FormField label="Assign Vacant Room">
            {(p) => (
              <select {...p} value={walkInRoomId} onChange={(e) => setWalkInRoomId(e.target.value)} className={inputClass}>
                {vacantCleanRooms.map((r) => <option key={r.id} value={r.id}>Rm {r.roomNumber} ({r.categoryName} - {formatCurrency(r.rate)})</option>)}
              </select>
            )}
          </FormField>
        </form>
      </ModalDialog>

      {/* Check-Out Modal */}
      <ModalDialog
        open={Boolean(checkOutFolio)}
        onClose={() => setCheckOutFolio(null)}
        title={`Guest Check-Out Settlement — Room ${checkOutFolio?.roomNumber}`}
        subtitle={`Guest: ${checkOutFolio?.guestName} • Folio ${checkOutFolio?.id}`}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setCheckOutFolio(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="checkout-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Settle Folio &amp; Check-Out</button>
          </>
        }
      >
        {checkOutFolio && (
          <form id="checkout-form" onSubmit={handleConfirmCheckOut} className="space-y-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1 max-h-40 overflow-y-auto">
              {checkOutFolio.charges.map((c) => (
                <div key={c.id} className="flex justify-between">
                  <span>{c.description}</span>
                  <strong>{formatCurrency(c.total, true)}</strong>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Settlement Mode">
                {(p) => (
                  <select {...p} value={payMode} onChange={(e) => setPayMode(e.target.value)} className={inputClass}>
                    <option value="Credit Card">Credit Card</option>
                    <option value="UPI">UPI</option>
                    <option value="Cash">Cash</option>
                    <option value="Corporate City Ledger">Corporate City Ledger</option>
                  </select>
                )}
              </FormField>
              <FormField label="Discount (₹)">
                {(p) => <input {...p} type="number" min="0" value={discount} onChange={(e) => setDiscount(e.target.value)} className={inputClass} />}
              </FormField>
            </div>
          </form>
        )}
      </ModalDialog>

      <HotelInvoiceModal
        invoice={generatedInvoice}
        open={Boolean(generatedInvoice)}
        onClose={() => setGeneratedInvoice(null)}
        studentName={student?.name || sandbox.studentName}
      />
    </div>
  );
}
