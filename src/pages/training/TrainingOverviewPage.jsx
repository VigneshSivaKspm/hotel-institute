import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BedDouble,
  Calculator,
  ChefHat,
  CreditCard,
  Headphones,
  Hotel,
  KeyRound,
  RotateCcw,
  Send,
  Shirt,
  ShoppingCart,
  Sparkles,
  Utensils,
  UtensilsCrossed,
  Vault,
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useActiveSandbox } from '../../hooks/useActiveSandbox';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { TrainingBanner } from '../../components/TrainingBanner';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { formatCurrency } from '../../utils/formatters';

const MODULES_GRID = [
  { to: '/training/reservations', title: 'Hotel Reservation Mgmt', desc: '6 room categories, rate plans & bookings', icon: Hotel },
  { to: '/training/front-office', title: 'Front Office & Check-In/Out', desc: '50-room rack, GRC, room allocation & checkout', icon: KeyRound },
  { to: '/training/billing', title: 'Room Billing & GST Lab', desc: 'Folios, simulated invoices & GST slab drills', icon: Calculator },
  { to: '/training/tables', title: 'Tables & F&B Service', desc: '20 dining tables, seating & service sequences', icon: Utensils },
  { to: '/training/pos', title: 'Restaurant POS Billing', desc: '80 menu items, split check & room posting', icon: CreditCard },
  { to: '/training/kds', title: 'KOT & Kitchen Display', desc: 'Real-time multi-station kitchen queue', icon: UtensilsCrossed },
  { to: '/training/culinary', title: 'Recipe Costing & Production', desc: 'Live ingredient food cost %, yield & HACCP', icon: ChefHat },
  { to: '/training/housekeeping', title: 'Housekeeping Management', desc: 'Room status matrix, linen & inspections', icon: Sparkles },
  { to: '/training/laundry', title: 'Laundry Management', desc: 'Valet garments, express surcharge & folio post', icon: Shirt },
  { to: '/training/inventory-purchase', title: 'Inventory & Purchase', desc: '100 products, 15 suppliers, PO & GRN', icon: ShoppingCart },
  { to: '/training/accounting', title: 'Accounting, Cash & Night Audit', desc: 'USALI ledger, cash drawer & EOD audit', icon: Vault },
  { to: '/training/guest-relations', title: 'Complaints & Communication', desc: 'LEARN recovery framework & shift memos', icon: Headphones },
];

export function TrainingOverviewPage() {
  useDocumentTitle('Virtual Hotel Training Lab');
  const { studentId, student, sandbox } = useActiveSandbox();
  const { core, resetSandbox, submitPracticalExercise } = useErpStore();
  const { showToast } = useToast();

  const [resetOpen, setResetOpen] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [scenarioId, setScenarioId] = useState(core?.practicalScenarios?.[0]?.id || 'PRC-01');
  const [notes, setNotes] = useState('');

  if (!sandbox || !core) return null;

  const occupied = sandbox.rooms.filter((r) => r.status.startsWith('Occupied')).length;
  const occPct = Math.round((occupied / sandbox.rooms.length) * 100);
  const activeKots = sandbox.kots.filter((k) => k.status !== 'Served').length;
  const simRevenue = sandbox.invoices.reduce((s, inv) => s + Number(inv.grandTotal || 0), 0);
  const openComplaints = sandbox.complaints.filter((c) => c.status !== 'Resolved').length;

  const handleSubmitExercise = (e) => {
    e.preventDefault();
    submitPracticalExercise({ scenarioId, studentId, notes });
    showToast('Submitted your Virtual Hotel Training snapshot to Faculty for grading!', 'success');
    setSubmitOpen(false);
  };

  return (
    <div className="space-y-5">
      <TrainingBanner studentName={student?.name || sandbox.studentName} studentId={studentId} businessDate={sandbox.businessDate} />

      <PageHeader
        title="Virtual Hotel Practical Training System"
        subtitle="Grand Elite 50-Room Training Hotel — Independent Student Sandbox"
        badge="24 Hospitality Modules"
        actions={
          <>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Sandbox
            </button>
            <button
              type="button"
              onClick={() => {
                setNotes('Completed hotel practical tasks inside my independent sandbox.');
                setSubmitOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800 shadow-xs"
            >
              <Send className="w-3.5 h-3.5" /> Submit Exercise to Faculty
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Hotel Occupancy" value={`${occupied} / ${sandbox.rooms.length} (${occPct}%)`} subValue="6 Room Categories" icon={BedDouble} accent="navy" />
        <StatCard label="Simulated Revenue" value={formatCurrency(simRevenue)} subValue={`${sandbox.invoices.length} Simulated Invoices`} icon={Calculator} accent="emerald" />
        <StatCard label="Active Kitchen KOTs" value={activeKots} subValue={`${sandbox.tables.filter((t) => t.status === 'Occupied').length}/20 Tables Occupied`} icon={UtensilsCrossed} accent="amber" />
        <StatCard label="Night Audits & Alerts" value={`${sandbox.nightAuditHistory.length} Audits`} subValue={`${openComplaints} Open Guest Complaints`} icon={Vault} accent="blue" />
      </div>

      {/* 12 Interactive Module Cards covering all 24 requirements */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {MODULES_GRID.map((m) => {
          const Icon = m.icon;
          return (
            <Link
              key={m.to}
              to={m.to}
              className="group rounded-xl border border-slate-200 bg-white p-4 shadow-2xs hover:border-navy-700 hover:bg-navy-50/30 transition-all flex flex-col justify-between gap-2"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-navy-900 text-gold-400 group-hover:bg-gold-500 group-hover:text-navy-950 transition-colors shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-xs sm:text-sm font-bold text-navy-900">{m.title}</h2>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{m.desc}</p>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-blue-600 group-hover:underline self-end">
                Open Module →
              </span>
            </Link>
          );
        })}
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset Your Virtual Hotel Sandbox?"
        message="This restores your personal 50-room Virtual Hotel back to its fresh initial training state without affecting any other student."
        confirmLabel="Reset Sandbox"
        onConfirm={() => {
          resetSandbox(studentId);
          showToast('Your independent Virtual Hotel Sandbox has been reset.', 'info');
        }}
      />

      <ModalDialog
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        title="Submit Virtual Hotel Exercise to Faculty"
        subtitle="Faculty will inspect your live sandbox invoices, room states, KOTs & audit balances."
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setSubmitOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="sandbox-submit-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Submit for Evaluation</button>
          </>
        }
      >
        <form id="sandbox-submit-form" onSubmit={handleSubmitExercise} className="space-y-3">
          <FormField label="Select Assigned Practical Scenario">
            {(p) => (
              <select {...p} value={scenarioId} onChange={(e) => setScenarioId(e.target.value)} className={inputClass}>
                {core.practicalScenarios.slice(0, 20).map((s) => (
                  <option key={s.id} value={s.id}>{s.id} — {s.title}</option>
                ))}
              </select>
            )}
          </FormField>
          <FormField label="Trainee Execution Summary" required>
            {(p) => <textarea {...p} rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass} />}
          </FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
