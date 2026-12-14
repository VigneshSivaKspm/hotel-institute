import { useState } from 'react';
import { Calculator, CheckCircle2, Eye, Plus, Receipt } from 'lucide-react';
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
import { calculateHotelRoomGst, formatCurrency, formatDate } from '../../utils/formatters';

const GST_DRILLS = [
  { id: 'DRL-1', title: 'Standard Budget Room (Tariff ₹950/night x 2 nights, Same State)', rate: 950, nights: 2, igst: false, expectedPct: 0 },
  { id: 'DRL-2', title: 'Executive Club Room (Tariff ₹6,800/night x 3 nights, Same State)', rate: 6800, nights: 3, igst: false, expectedPct: 12 },
  { id: 'DRL-3', title: 'Royal Heritage Suite (Tariff ₹14,500/night x 2 nights, Inter-State Corporate)', rate: 14500, nights: 2, igst: true, expectedPct: 18 },
  { id: 'DRL-4', title: 'Junior Suite (Tariff ₹9,500/night x 1 night, Same State)', rate: 9500, nights: 1, igst: false, expectedPct: 18 },
];

export function TrainingBillingGstPage() {
  useDocumentTitle('Hotel Room Billing & GST Lab');
  const { studentId, student, sandbox } = useActiveSandbox();
  const { hotelPostFolioCharge, hotelCheckOutGuest, hotelRecordGstExercise } = useErpStore();
  const { showToast } = useToast();

  const [tab, setTab] = useState('folios');
  const [chargeFolio, setChargeFolio] = useState(null);
  const [chargeForm, setChargeForm] = useState({ description: 'Minibar Refreshments', department: 'Minibar', rate: 650, taxPct: 18 });
  const [invoiceModal, setInvoiceModal] = useState(null);

  // Interactive GST Exercise State
  const [drillIdx, setDrillIdx] = useState(0);
  const [ansSlab, setAnsSlab] = useState('12');
  const [ansCgst, setAnsCgst] = useState('');
  const [ansSgst, setAnsSgst] = useState('');
  const [ansIgst, setAnsIgst] = useState('');
  const [ansTotal, setAnsTotal] = useState('');
  const [drillFeedback, setDrillFeedback] = useState(null);

  if (!sandbox) return null;

  const openFolios = sandbox.folios.filter((f) => f.status === 'Open');
  const drill = GST_DRILLS[drillIdx];
  const expectedOneNight = calculateHotelRoomGst(drill.rate, drill.igst);
  const expectedBase = drill.rate * drill.nights;
  const expectedCgst = Number((expectedOneNight.cgstAmount * drill.nights).toFixed(2));
  const expectedSgst = Number((expectedOneNight.sgstAmount * drill.nights).toFixed(2));
  const expectedIgst = Number((expectedOneNight.igstAmount * drill.nights).toFixed(2));
  const expectedGrand = Number((expectedBase + expectedCgst + expectedSgst + expectedIgst).toFixed(2));

  const handlePostCharge = (e) => {
    e.preventDefault();
    const rate = Number(chargeForm.rate || 0);
    const tax = Number(((rate * Number(chargeForm.taxPct || 0)) / 100).toFixed(2));
    hotelPostFolioCharge(studentId, chargeFolio.id, {
      code: chargeForm.department.toUpperCase().slice(0, 4),
      description: chargeForm.description,
      qty: 1,
      rate,
      tax,
      department: chargeForm.department,
    });
    showToast(`Posted ${chargeForm.description} to Room ${chargeFolio.roomNumber} folio.`, 'success');
    setChargeFolio(null);
  };

  const handleVerifyGst = (e) => {
    e.preventDefault();
    const okSlab = Number(ansSlab) === drill.expectedPct;
    const okCgst = Math.abs(Number(ansCgst || 0) - expectedCgst) <= 1;
    const okSgst = Math.abs(Number(ansSgst || 0) - expectedSgst) <= 1;
    const okIgst = Math.abs(Number(ansIgst || 0) - expectedIgst) <= 1;
    const okTotal = Math.abs(Number(ansTotal || 0) - expectedGrand) <= 2;

    const passed = okSlab && okCgst && okSgst && okIgst && okTotal;
    setDrillFeedback({
      passed,
      expectedSlab: drill.expectedPct,
      expectedCgst,
      expectedSgst,
      expectedIgst,
      expectedGrand,
    });

    if (passed) {
      hotelRecordGstExercise(studentId, { drillId: drill.id, title: drill.title, score: 100 });
      showToast('100% Exact GST & Folio Calculation! Logged to your training transcript.', 'success');
    } else {
      showToast('Check your GST slab or CGST/SGST/IGST split and retry.', 'warning');
    }
  };

  return (
    <div className="space-y-5">
      <TrainingBanner studentName={student?.name || sandbox.studentName} studentId={studentId} businessDate={sandbox.businessDate} />

      <PageHeader
        title="Hotel Room Billing & GST Calculation Lab"
        subtitle="Manage live guest folios, generate simulated tax invoices, and master Indian Hospitality GST slabs."
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { key: 'folios', label: 'Active Room Folios', count: openFolios.length, icon: Receipt },
          { key: 'gst-lab', label: 'GST Calculation Exercises', count: sandbox.gstExercisesCompleted?.length || 0, icon: Calculator },
          { key: 'invoices', label: 'Simulated Invoices Archive', count: sandbox.invoices.length },
        ]}
      />

      {tab === 'folios' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {openFolios.map((f) => {
            const total = f.charges.reduce((s, c) => s + Number(c.total || 0), 0);
            const paid = f.payments.reduce((s, p) => s + Number(p.amount || 0), 0);
            const bal = Math.max(0, total - paid);
            return (
              <div key={f.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
                <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-bold text-navy-900">Room {f.roomNumber} — {f.guestName}</h2>
                    <p className="text-[11px] text-slate-500">Folio {f.id} • {f.charges.length} Postings</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setChargeFolio(f)}
                      className="inline-flex items-center gap-1 rounded-md border border-navy-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-navy-900 hover:bg-navy-50"
                    >
                      <Plus className="w-3 h-3" /> Post Charge
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const inv = hotelCheckOutGuest(studentId, { folioId: f.id, paymentMode: 'UPI' });
                        if (inv) {
                          setInvoiceModal(inv);
                          showToast(`Settled Folio & Generated Simulation Invoice ${inv.id}`, 'success');
                        }
                      }}
                      className="rounded-md bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-navy-800"
                    >
                      Settle &amp; Invoice
                    </button>
                  </div>
                </div>
                <div className="p-3.5 text-xs space-y-1.5 max-h-44 overflow-y-auto">
                  {f.charges.map((c) => (
                    <div key={c.id} className="flex justify-between border-b border-slate-50 pb-1">
                      <span className="text-slate-700">{c.description} <span className="text-slate-400">({c.department})</span></span>
                      <span className="font-semibold tabular-nums">{formatCurrency(c.total, true)}</span>
                    </div>
                  ))}
                </div>
                <div className="bg-navy-50/70 px-4 py-2.5 flex items-center justify-between text-xs border-t border-slate-200">
                  <span>Gross: <strong>{formatCurrency(total, true)}</strong> • Paid: <strong className="text-emerald-700">{formatCurrency(paid, true)}</strong></span>
                  <span className="font-bold text-amber-800">Balance Due: {formatCurrency(bal, true)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'gst-lab' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-bold text-navy-900">Indian Hotel GST Slab Reference</h2>
            <ul className="text-xs space-y-2 text-slate-700">
              <li className="rounded-lg bg-slate-50 p-2.5 border border-slate-200"><strong>Tariff ≤ ₹1,000 / night:</strong> 0% GST (Exempt)</li>
              <li className="rounded-lg bg-blue-50 p-2.5 border border-blue-200"><strong>₹1,001 – ₹7,500 / night:</strong> 12% GST (6% CGST + 6% SGST, or 12% IGST)</li>
              <li className="rounded-lg bg-gold-50 p-2.5 border border-gold-400/50"><strong>Tariff &gt; ₹7,500 / night:</strong> 18% GST (9% CGST + 9% SGST, or 18% IGST)</li>
              <li className="rounded-lg bg-emerald-50 p-2.5 border border-emerald-200"><strong>Restaurant Dining (Standard):</strong> 5% GST (2.5% CGST + 2.5% SGST)</li>
            </ul>
            <div className="space-y-2 pt-2">
              <p className="text-xs font-bold text-navy-900">Select Exercise Scenario:</p>
              {GST_DRILLS.map((d, i) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setDrillIdx(i);
                    setDrillFeedback(null);
                  }}
                  className={`w-full text-left rounded-lg border px-3 py-2 text-xs font-medium ${
                    drillIdx === i ? 'border-navy-900 bg-navy-50 text-navy-900 font-bold' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {d.id}: {d.title}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleVerifyGst} className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-[11px] font-bold uppercase text-gold-600">Exercise {drill.id}</span>
              <h3 className="text-base font-bold text-navy-900 mt-0.5">{drill.title}</h3>
              <p className="text-xs text-slate-600 mt-1">
                Base Taxable Room Value = {formatCurrency(drill.rate)} × {drill.nights} nights = <strong>{formatCurrency(expectedBase)}</strong> ({drill.igst ? 'Inter-State IGST applies' : 'Intra-State CGST + SGST applies'})
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <FormField label="Applicable GST Slab (%)">
                {(p) => (
                  <select {...p} value={ansSlab} onChange={(e) => setAnsSlab(e.target.value)} className={inputClass}>
                    <option value="0">0% Exempt</option>
                    <option value="5">5% GST</option>
                    <option value="12">12% GST</option>
                    <option value="18">18% GST</option>
                  </select>
                )}
              </FormField>
              <FormField label="CGST Amount (₹)">{(p) => <input {...p} type="number" step="0.01" required value={ansCgst} onChange={(e) => setAnsCgst(e.target.value)} className={inputClass} placeholder="0 if IGST" />}</FormField>
              <FormField label="SGST Amount (₹)">{(p) => <input {...p} type="number" step="0.01" required value={ansSgst} onChange={(e) => setAnsSgst(e.target.value)} className={inputClass} placeholder="0 if IGST" />}</FormField>
              <FormField label="IGST Amount (₹)">{(p) => <input {...p} type="number" step="0.01" required value={ansIgst} onChange={(e) => setAnsIgst(e.target.value)} className={inputClass} placeholder="0 if Intra-State" />}</FormField>
              <FormField label="Total Invoice Payable (Base + Tax) (₹)" className="sm:col-span-2">
                {(p) => <input {...p} type="number" step="0.01" required value={ansTotal} onChange={(e) => setAnsTotal(e.target.value)} className={inputClass} />}
              </FormField>
            </div>

            <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800">
              <CheckCircle2 className="w-4 h-4" /> Verify GST Calculation
            </button>

            {drillFeedback && (
              <div className={`rounded-xl border p-3.5 text-xs ${drillFeedback.passed ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
                <p className="font-bold">{drillFeedback.passed ? 'Exact Match! Well done.' : 'Review Solution:'}</p>
                <p className="mt-1">
                  Expected Slab: <strong>{drillFeedback.expectedSlab}%</strong> | CGST: <strong>{formatCurrency(drillFeedback.expectedCgst, true)}</strong> | SGST: <strong>{formatCurrency(drillFeedback.expectedSgst, true)}</strong> | IGST: <strong>{formatCurrency(drillFeedback.expectedIgst, true)}</strong> | Total: <strong>{formatCurrency(drillFeedback.expectedGrand, true)}</strong>
                </p>
              </div>
            )}
          </form>
        </div>
      )}

      {tab === 'invoices' && (
        <div className="space-y-3">
          {sandbox.invoices.map((inv) => (
            <div key={inv.id} className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-3 text-xs">
              <div>
                <div className="flex items-center gap-2">
                  <strong className="font-mono text-navy-900">{inv.id}</strong>
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">TRAINING SIMULATION</span>
                  <span className="text-slate-500">{inv.type}</span>
                </div>
                <p className="text-slate-600 mt-0.5">{inv.guestName} ({inv.roomNumber}) • {formatDate(inv.date)} • {inv.paymentMode}</p>
              </div>
              <div className="flex items-center gap-3">
                <strong className="text-sm text-navy-900 tabular-nums">{formatCurrency(inv.grandTotal, true)}</strong>
                <button type="button" onClick={() => setInvoiceModal(inv)} className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white">
                  <Eye className="w-3.5 h-3.5" /> View / PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ModalDialog
        open={Boolean(chargeFolio)}
        onClose={() => setChargeFolio(null)}
        title={`Post Charge — Room ${chargeFolio?.roomNumber}`}
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setChargeFolio(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="post-chg-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Post to Folio</button>
          </>
        }
      >
        <form id="post-chg-form" onSubmit={handlePostCharge} className="space-y-3">
          <FormField label="Department">{(p) => <select {...p} value={chargeForm.department} onChange={(e) => setChargeForm({ ...chargeForm, department: e.target.value })} className={inputClass}><option value="Minibar">Minibar</option><option value="Spa">Spa &amp; Wellness</option><option value="Transport">Airport Chauffeur</option><option value="F&B">Banquet / F&amp;B</option></select>}</FormField>
          <FormField label="Description" required>{(p) => <input {...p} type="text" value={chargeForm.description} onChange={(e) => setChargeForm({ ...chargeForm, description: e.target.value })} className={inputClass} />}</FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Rate (₹)">{(p) => <input {...p} type="number" min="1" value={chargeForm.rate} onChange={(e) => setChargeForm({ ...chargeForm, rate: e.target.value })} className={inputClass} />}</FormField>
            <FormField label="GST %">{(p) => <input {...p} type="number" min="0" max="28" value={chargeForm.taxPct} onChange={(e) => setChargeForm({ ...chargeForm, taxPct: e.target.value })} className={inputClass} />}</FormField>
          </div>
        </form>
      </ModalDialog>

      <HotelInvoiceModal
        invoice={invoiceModal}
        open={Boolean(invoiceModal)}
        onClose={() => setInvoiceModal(null)}
        studentName={student?.name || sandbox.studentName}
      />
    </div>
  );
}
