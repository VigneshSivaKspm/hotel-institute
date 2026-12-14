import { useState } from 'react';
import { CheckCircle2, Download, Moon, Plus, Vault } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useActiveSandbox } from '../../hooks/useActiveSandbox';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { TrainingBanner } from '../../components/TrainingBanner';
import { StatusBadge } from '../../components/StatusBadge';
import { Tabs } from '../../components/Tabs';
import { generateNightAuditPDF } from '../../services/exportService';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function TrainingAccountingAuditPage() {
  useDocumentTitle('Hotel Accounting, Cash & Night Audit');
  const { studentId, student, sandbox } = useActiveSandbox();
  const { hotelRecordCashDrawerAction, hotelRunNightAudit } = useErpStore();
  const { showToast } = useToast();

  const [tab, setTab] = useState('night-audit');
  const [cashDesc, setCashDesc] = useState('');
  const [cashAmt, setCashAmt] = useState('');
  const [cashType, setCashType] = useState('Outflow');

  const [auditChecks, setAuditChecks] = useState({
    departuresVerified: false,
    posReconciled: false,
    cashBalanced: false,
  });

  if (!sandbox) return null;

  const cash = sandbox.cashRegister;
  const expectedCash = cash.openingFloat + cash.cashReceived - cash.cashPaidOut;
  const totalCredits = sandbox.accountingEntries.filter((e) => e.type === 'Credit').reduce((s, e) => s + e.amount, 0);
  const totalDebits = sandbox.accountingEntries.filter((e) => e.type === 'Debit').reduce((s, e) => s + e.amount, 0);

  const handleCashTx = (e) => {
    e.preventDefault();
    if (!cashDesc.trim() || !cashAmt) return;
    hotelRecordCashDrawerAction(studentId, { type: cashType, description: cashDesc, amount: Number(cashAmt) });
    setCashDesc('');
    setCashAmt('');
    showToast(`Recorded simulated cash drawer ${cashType}.`, 'success');
  };

  const handleExecuteNightAudit = () => {
    if (!auditChecks.departuresVerified || !auditChecks.posReconciled || !auditChecks.cashBalanced) {
      showToast('Complete all 3 Pre-Audit verification steps before rolling business date!', 'warning');
      return;
    }
    const report = hotelRunNightAudit(studentId);
    if (report) {
      setAuditChecks({ departuresVerified: false, posReconciled: false, cashBalanced: false });
      showToast(`Night Audit ${report.id} Completed! Business date rolled forward & room charges posted.`, 'success');
    }
  };

  return (
    <div className="space-y-5">
      <TrainingBanner studentName={student?.name || sandbox.studentName} studentId={studentId} businessDate={sandbox.businessDate} />

      <PageHeader
        title="Hotel Accounting, Cash Register & Night Audit"
        subtitle="Practice USALI department accounting, front-desk cashier shift reconciliation, and End-of-Day Night Audit roll."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="USALI Credits (Revenue)" value={formatCurrency(totalCredits)} icon={Vault} accent="emerald" />
        <StatCard label="USALI Debits (Cost/Exp)" value={formatCurrency(totalDebits)} icon={Vault} accent="rose" />
        <StatCard label="Cash Register Balance" value={formatCurrency(expectedCash)} icon={Vault} accent="gold" />
        <StatCard label="Completed Night Audits" value={sandbox.nightAuditHistory.length} icon={Moon} accent="navy" />
      </div>

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { key: 'night-audit', label: 'Night Audit Wizard', count: sandbox.nightAuditHistory.length, icon: Moon },
          { key: 'cash-register', label: 'Cash Register Management', icon: Vault },
          { key: 'accounting', label: 'Hotel USALI Ledger', count: sandbox.accountingEntries.length },
        ]}
      />

      {tab === 'night-audit' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-bold text-navy-900">End-of-Day Night Audit Checklist ({sandbox.businessDate})</h2>
            <div className="space-y-2.5 text-xs">
              <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 p-3 cursor-pointer hover:bg-slate-50">
                <input type="checkbox" checked={auditChecks.departuresVerified} onChange={(e) => setAuditChecks({ ...auditChecks, departuresVerified: e.target.checked })} className="mt-0.5 accent-navy-900" />
                <span><strong>Step 1: Verify Pending Arrivals &amp; Departures</strong> ({sandbox.reservations.filter((r) => r.status === 'Checked In').length} active in-house rooms)</span>
              </label>
              <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 p-3 cursor-pointer hover:bg-slate-50">
                <input type="checkbox" checked={auditChecks.posReconciled} onChange={(e) => setAuditChecks({ ...auditChecks, posReconciled: e.target.checked })} className="mt-0.5 accent-navy-900" />
                <span><strong>Step 2: Reconcile Open KOTs &amp; F&amp;B POS</strong> ({sandbox.kots.filter((k) => k.status !== 'Served').length} unserved KOTs checked)</span>
              </label>
              <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 p-3 cursor-pointer hover:bg-slate-50">
                <input type="checkbox" checked={auditChecks.cashBalanced} onChange={(e) => setAuditChecks({ ...auditChecks, cashBalanced: e.target.checked })} className="mt-0.5 accent-navy-900" />
                <span><strong>Step 3: Balance Front Desk Cash Drawer</strong> (Current Float: {formatCurrency(expectedCash)})</span>
              </label>
            </div>
            <button
              type="button"
              onClick={handleExecuteNightAudit}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-navy-900 py-2.5 text-xs font-bold text-white hover:bg-navy-800"
            >
              <Moon className="w-4 h-4 text-gold-400" /> Post Room Tariffs, Roll Date &amp; Run Night Audit
            </button>
          </div>

          <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
              <h2 className="text-xs font-bold text-navy-900">Night Audit &amp; Manager Flash History</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {sandbox.nightAuditHistory.map((na) => (
                <div key={na.id} className="p-4 text-xs flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-navy-900">{na.id} — {formatDate(na.businessDate)} <StatusBadge status="Completed" className="ml-1" /></p>
                    <p className="text-slate-600 mt-1">Occ: <strong>{na.occupancyPct}%</strong> • ADR: <strong>{formatCurrency(na.adr)}</strong> • RevPAR: <strong>{formatCurrency(na.revpar)}</strong></p>
                    <p className="text-[11px] text-slate-500">Room Rev: {formatCurrency(na.roomRevenue)} • F&amp;B: {formatCurrency(na.fbRevenue)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => generateNightAuditPDF(na, student?.name || sandbox.studentName)}
                    className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3 py-1.5 text-[11px] font-semibold text-white shrink-0"
                  >
                    <Download className="w-3 h-3" /> Flash PDF
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'cash-register' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleCashTx} className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-3 text-xs">
            <h2 className="text-sm font-bold text-navy-900">Front Desk Cashier Drawer Entry ({cash.shiftId})</h2>
            <div className="rounded-lg bg-slate-50 p-3 space-y-1">
              <p>Opening Float: <strong>{formatCurrency(cash.openingFloat)}</strong></p>
              <p>Cash Received: <strong className="text-emerald-700">+{formatCurrency(cash.cashReceived)}</strong></p>
              <p>Cash Paid-Out: <strong className="text-rose-700">-{formatCurrency(cash.cashPaidOut)}</strong></p>
              <p className="border-t border-slate-200 pt-1 font-bold text-navy-900">Closing Balance: {formatCurrency(expectedCash)}</p>
            </div>
            <select value={cashType} onChange={(e) => setCashType(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2">
              <option value="Inflow">Cash Inflow (Receipt / Forex)</option>
              <option value="Outflow">Paid-Out (Guest Petty Cash)</option>
            </select>
            <input type="text" required placeholder="Description" value={cashDesc} onChange={(e) => setCashDesc(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            <input type="number" required min="1" placeholder="Amount ₹" value={cashAmt} onChange={(e) => setCashAmt(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            <button type="submit" className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white"><Plus className="w-3.5 h-3.5" /> Record Drawer Entry</button>
          </form>

          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
              <h2 className="text-xs font-bold text-navy-900">Cash Register Log (Simulated)</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {cash.transactions.map((t) => (
                <div key={t.id} className="flex items-center justify-between px-4 py-2.5 text-xs">
                  <div>
                    <p className="font-semibold text-slate-900">{t.description}</p>
                    <p className="text-[11px] text-slate-500">{t.time} • {t.type}</p>
                  </div>
                  <strong className={t.type === 'Outflow' ? 'text-rose-700' : 'text-emerald-700'}>{formatCurrency(t.amount)}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'accounting' && (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="erp-table-region">
            <table className="min-w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-600">
                  <th className="px-4 py-2.5">Entry ID</th>
                  <th className="px-4 py-2.5">Date</th>
                  <th className="px-4 py-2.5">USALI Dept</th>
                  <th className="px-4 py-2.5">Account Head</th>
                  <th className="px-4 py-2.5">Reference</th>
                  <th className="px-4 py-2.5">Type</th>
                  <th className="px-4 py-2.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sandbox.accountingEntries.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-mono">{e.id}</td>
                    <td className="px-4 py-2.5">{formatDate(e.date)}</td>
                    <td className="px-4 py-2.5 font-semibold">{e.department}</td>
                    <td className="px-4 py-2.5">{e.account}</td>
                    <td className="px-4 py-2.5 font-mono text-[11px]">{e.reference}</td>
                    <td className="px-4 py-2.5"><StatusBadge status={e.type === 'Credit' ? 'Paid' : 'Pending'} /></td>
                    <td className="px-4 py-2.5 text-right font-bold tabular-nums">{formatCurrency(e.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
