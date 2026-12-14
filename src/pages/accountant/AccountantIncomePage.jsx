import { useState } from 'react';
import { Plus, TrendingUp } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { DataTable } from '../../components/DataTable';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { PAYMENT_MODES } from '../../utils/constants';
import { formatCurrency, formatDate, generateId, todayISO } from '../../utils/formatters';

export function AccountantIncomePage() {
  useDocumentTitle('Institute Income Ledger');
  const { core, addCollectionItem } = useErpStore();
  const { showToast } = useToast();

  const miscIncome = (core?.incomeExpenses || []).filter((e) => e.type === 'Income');
  const feeTotal = (core?.feeTransactions || []).reduce((s, t) => s + Number(t.amount || 0), 0);
  const miscTotal = miscIncome.reduce((s, i) => s + Number(i.amount || 0), 0);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    date: todayISO(),
    category: 'Bakery Retail / Banquet Event',
    description: '',
    amount: 25000,
    mode: 'UPI',
  });

  const handleSave = (e) => {
    e.preventDefault();
    const id = generateId('IE', core?.incomeExpenses || [], 2);
    addCollectionItem('incomeExpenses', {
      id,
      ...form,
      type: 'Income',
      amount: Number(form.amount),
      reference: `INC-${Date.now().toString().slice(-5)}`,
    });
    showToast(`Recorded income receipt ${id}`, 'success');
    setOpen(false);
  };

  const columns = [
    { key: 'id', label: 'Voucher ID', sortable: true },
    { key: 'date', label: 'Date', sortable: true, render: (r) => formatDate(r.date) },
    { key: 'category', label: 'Income Head', sortable: true },
    { key: 'description', label: 'Description' },
    { key: 'mode', label: 'Mode' },
    { key: 'amount', label: 'Amount', type: 'number', align: 'right', render: (r) => <strong className="text-emerald-700">{formatCurrency(r.amount)}</strong> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Institute Income Ledger"
        subtitle="Track tuition realizations alongside catering events, campus bakery retail, and grant inflows."
        actions={
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Record Non-Fee Income
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <StatCard label="Tuition & Fee Income" value={formatCurrency(feeTotal)} icon={TrendingUp} accent="navy" />
        <StatCard label="Other Institutional Income" value={formatCurrency(miscTotal)} icon={TrendingUp} accent="emerald" />
        <StatCard label="Gross Combined Revenue" value={formatCurrency(feeTotal + miscTotal)} icon={TrendingUp} accent="gold" />
      </div>

      <DataTable data={miscIncome} columns={columns} caption="Non-Fee Income Vouchers" searchPlaceholder="Search income head, description..." exportFileName="GrandElite_Income_Ledger" />

      <ModalDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Record Other Income Voucher"
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="inc-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Save Income</button>
          </>
        }
      >
        <form id="inc-form" onSubmit={handleSave} className="space-y-3">
          <FormField label="Date">{(p) => <input {...p} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Income Category" required>{(p) => <input {...p} type="text" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Amount (₹)">{(p) => <input {...p} type="number" min="1" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Mode">{(p) => <select {...p} value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} className={inputClass}>{PAYMENT_MODES.map((m) => <option key={m} value={m}>{m}</option>)}</select>}</FormField>
          <FormField label="Description" required>{(p) => <textarea {...p} rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
