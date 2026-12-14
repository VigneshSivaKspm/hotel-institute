import { useState } from 'react';
import { CheckCircle2, Plus, Printer, Vault } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { formatCurrency, formatDate, todayISO } from '../../utils/formatters';

export function AccountantCashRegisterPage() {
  useDocumentTitle('Cash Register');
  const { core, mutateCore } = useErpStore();
  const { showToast } = useToast();

  const shifts = core?.cashRegisterShifts || [];
  const activeShift = shifts[0];

  const [denoms, setDenoms] = useState(
    activeShift?.denominations || { '500': 98, '200': 42, '100': 35, '50': 8 }
  );
  const [pettyDesc, setPettyDesc] = useState('');
  const [pettyAmt, setPettyAmt] = useState('');

  const physicalCount = Object.entries(denoms).reduce(
    (sum, [note, qty]) => sum + Number(note) * Number(qty || 0),
    0
  );
  const variance = physicalCount - (activeShift?.closingBalance || 0);

  const handlePettyCash = (e) => {
    e.preventDefault();
    const amt = Number(pettyAmt || 0);
    if (!amt || !pettyDesc.trim()) return;
    mutateCore((c) => ({
      ...c,
      cashRegisterShifts: c.cashRegisterShifts.map((sh, i) =>
        i === 0
          ? {
              ...sh,
              cashOutflows: sh.cashOutflows + amt,
              closingBalance: Math.max(0, sh.closingBalance - amt),
              notes: `${sh.notes} | Petty: ${pettyDesc} (-₹${amt})`,
            }
          : sh
      ),
    }));
    setPettyDesc('');
    setPettyAmt('');
    showToast(`Recorded petty cash paid-out of ${formatCurrency(amt)}`, 'info');
  };

  const handleCloseShift = () => {
    mutateCore((c) => {
      const closed = { ...c.cashRegisterShifts[0], status: 'Settled', denominations: denoms };
      const nextShift = {
        id: `CR-INST-${String(c.cashRegisterShifts.length + 1).padStart(2, '0')}`,
        date: todayISO(),
        openedBy: c.cashRegisterShifts[0].openedBy,
        openingBalance: c.cashRegisterShifts[0].closingBalance,
        cashInflows: 0,
        cashOutflows: 0,
        closingBalance: c.cashRegisterShifts[0].closingBalance,
        denominations: denoms,
        status: 'Open',
        notes: 'Carryover Daily Fee Counter Drawer',
      };
      return { ...c, cashRegisterShifts: [nextShift, closed, ...c.cashRegisterShifts.slice(1)] };
    });
    showToast('Closed cash drawer shift & carried balance forward.', 'success');
  };

  if (!activeShift) return null;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Bursar Office Cash Register"
        subtitle="Daily cash drawer float, cash fee receipts, petty cash paid-outs, and physical denomination reconciliation."
        badge={activeShift.status}
        actions={
          <>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700">
              <Printer className="w-3.5 h-3.5" /> Print Shift Sheet
            </button>
            <button type="button" onClick={handleCloseShift} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
              <CheckCircle2 className="w-3.5 h-3.5" /> Close &amp; Carryover Shift
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Opening Balance" value={formatCurrency(activeShift.openingBalance)} icon={Vault} accent="navy" />
        <StatCard label="Cash Inflows" value={formatCurrency(activeShift.cashInflows)} icon={Vault} accent="emerald" />
        <StatCard label="Cash Outflows / Refunds" value={formatCurrency(activeShift.cashOutflows)} icon={Vault} accent="rose" />
        <StatCard label="Expected Drawer Balance" value={formatCurrency(activeShift.closingBalance)} icon={Vault} accent="gold" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Denomination Counter */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="text-sm font-bold text-navy-900">Physical Cash Denomination Counter</h2>
          <div className="space-y-2.5">
            {['2000', '500', '200', '100', '50'].map((note) => (
              <div key={note} className="flex items-center justify-between gap-3 text-xs">
                <span className="font-semibold text-slate-700 w-24">₹{note} Notes</span>
                <input
                  type="number"
                  min="0"
                  value={denoms[note] ?? 0}
                  onChange={(e) => setDenoms({ ...denoms, [note]: Number(e.target.value) })}
                  className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-right font-mono"
                />
                <span className="w-28 text-right font-bold text-navy-900 tabular-nums">
                  {formatCurrency(Number(note) * Number(denoms[note] || 0))}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-200 pt-3 flex items-center justify-between text-xs">
            <span>Physical Count Total: <strong className="text-sm text-navy-900">{formatCurrency(physicalCount)}</strong></span>
            <span className={`font-bold ${variance === 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
              Variance: {formatCurrency(variance)}
            </span>
          </div>
        </div>

        {/* Petty Cash Paid-Out */}
        <div className="lg:col-span-6 space-y-4">
          <form onSubmit={handlePettyCash} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-navy-900">Record Petty Cash Paid-Out</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                required
                placeholder="Reason (e.g. Courier / Stationery)"
                value={pettyDesc}
                onChange={(e) => setPettyDesc(e.target.value)}
                className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="number"
                min="1"
                required
                placeholder="Amount ₹"
                value={pettyAmt}
                onChange={(e) => setPettyAmt(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <button type="submit" className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white">
              <Plus className="w-3.5 h-3.5" /> Record Paid-Out
            </button>
          </form>

          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5">
              <h3 className="text-xs font-bold text-navy-900">Shift History ({shifts.length})</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {shifts.map((s) => (
                <div key={s.id} className="flex items-center justify-between px-4 py-2.5 text-xs">
                  <div>
                    <p className="font-semibold text-slate-900">{s.id} • {formatDate(s.date)}</p>
                    <p className="text-[11px] text-slate-500">{s.notes}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <strong className="tabular-nums">{formatCurrency(s.closingBalance)}</strong>
                    <StatusBadge status={s.status === 'Open' ? 'Active' : 'Settled'} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
