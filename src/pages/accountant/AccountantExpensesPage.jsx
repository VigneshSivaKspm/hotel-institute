import { useState } from 'react';
import { Plus, Trash2, TrendingDown } from 'lucide-react';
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

export function AccountantExpensesPage() {
  useDocumentTitle('Expense Vouchers');
  const { core, addCollectionItem, deleteCollectionItem } = useErpStore();
  const { showToast } = useToast();

  const expenses = (core?.incomeExpenses || []).filter((e) => e.type === 'Expense');
  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    date: todayISO(),
    category: 'Culinary & Bakery Lab Raw Materials',
    description: '',
    amount: 18500,
    mode: 'Bank Transfer (NEFT/RTGS)',
  });

  const handleSave = (e) => {
    e.preventDefault();
    const id = generateId('IE', core?.incomeExpenses || [], 2);
    addCollectionItem('incomeExpenses', {
      id,
      ...form,
      type: 'Expense',
      amount: Number(form.amount),
      reference: `EXP-${Date.now().toString().slice(-5)}`,
    });
    showToast(`Logged expense voucher ${id}`, 'success');
    setOpen(false);
  };

  const columns = [
    { key: 'id', label: 'Voucher ID', sortable: true },
    { key: 'date', label: 'Date', sortable: true, render: (r) => formatDate(r.date) },
    { key: 'category', label: 'Expense Head', sortable: true },
    { key: 'description', label: 'Description' },
    { key: 'mode', label: 'Mode' },
    { key: 'amount', label: 'Amount', type: 'number', align: 'right', render: (r) => <strong className="text-rose-700">{formatCurrency(r.amount)}</strong> },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) => (
        <button type="button" onClick={() => deleteCollectionItem('incomeExpenses', r.id)} className="p-1.5 rounded hover:bg-red-50 text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Institute Expense Vouchers"
        subtitle="Manage culinary kitchen raw material procurement, payroll, utilities, and campus vendor payments."
        actions={
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Record Expense
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <StatCard label="Total Recorded Expenses" value={formatCurrency(totalExpenses)} icon={TrendingDown} accent="rose" />
        <StatCard label="Expense Vouchers" value={expenses.length} icon={TrendingDown} accent="navy" />
      </div>

      <DataTable data={expenses} columns={columns} caption="Expense Vouchers" searchPlaceholder="Search category, description..." exportFileName="GrandElite_Expenses" />

      <ModalDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Record Institute Expense"
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="exp-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Save Expense</button>
          </>
        }
      >
        <form id="exp-form" onSubmit={handleSave} className="space-y-3">
          <FormField label="Date">{(p) => <input {...p} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Expense Category" required>{(p) => <input {...p} type="text" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Amount (₹)">{(p) => <input {...p} type="number" min="1" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Mode">{(p) => <select {...p} value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} className={inputClass}>{PAYMENT_MODES.map((m) => <option key={m} value={m}>{m}</option>)}</select>}</FormField>
          <FormField label="Description" required>{(p) => <textarea {...p} rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
