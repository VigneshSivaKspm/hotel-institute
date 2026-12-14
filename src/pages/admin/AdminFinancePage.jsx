import { useMemo, useState } from 'react';
import { Edit2, Plus, Trash2, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { FormField, inputClass } from '../../components/FormField';
import { PAYMENT_MODES } from '../../utils/constants';
import { formatCurrency, formatDate, generateId, todayISO } from '../../utils/formatters';

export function AdminFinancePage() {
  useDocumentTitle('Income & Expenses');
  const { core, addCollectionItem, updateCollectionItem, deleteCollectionItem } = useErpStore();
  const { showToast } = useToast();

  const entries = core?.incomeExpenses || [];
  const feeIncome = (core?.feeTransactions || []).reduce((s, t) => s + Number(t.amount || 0), 0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    date: todayISO(),
    type: 'Expense',
    category: 'Culinary & Bakery Lab Raw Materials',
    description: '',
    amount: '',
    mode: 'Bank Transfer (NEFT/RTGS)',
    reference: '',
  });

  const stats = useMemo(() => {
    const otherIncome = entries.filter((e) => e.type === 'Income').reduce((s, e) => s + Number(e.amount || 0), 0);
    const totalExpenses = entries.filter((e) => e.type === 'Expense').reduce((s, e) => s + Number(e.amount || 0), 0);
    const totalIncome = feeIncome + otherIncome;
    return { feeIncome, otherIncome, totalIncome, totalExpenses, netSurplus: totalIncome - totalExpenses };
  }, [entries, feeIncome]);

  const categoryChart = useMemo(() => {
    const map = {};
    entries.forEach((e) => {
      const k = e.category.slice(0, 22);
      if (!map[k]) map[k] = { category: k, Income: 0, Expense: 0 };
      map[k][e.type] += Number(e.amount || 0);
    });
    return Object.values(map);
  }, [entries]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      date: todayISO(),
      type: 'Expense',
      category: 'Culinary & Bakery Lab Raw Materials',
      description: '',
      amount: '',
      mode: 'Bank Transfer (NEFT/RTGS)',
      reference: `VCH-${Date.now().toString().slice(-5)}`,
    });
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({ ...row });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const payload = { ...form, amount: Number(form.amount || 0) };
    if (editing) {
      updateCollectionItem('incomeExpenses', editing.id, payload);
      showToast(`Updated voucher ${editing.id}`, 'success');
    } else {
      const id = generateId('IE', entries, 2);
      addCollectionItem('incomeExpenses', { id, ...payload });
      showToast(`Recorded ${payload.type} entry ${id}`, 'success');
    }
    setModalOpen(false);
  };

  const columns = [
    { key: 'id', label: 'Voucher ID', sortable: true },
    { key: 'date', label: 'Date', sortable: true, render: (r) => formatDate(r.date) },
    { key: 'type', label: 'Type', sortable: true, render: (r) => <StatusBadge status={r.type === 'Income' ? 'Paid' : 'Overdue'} className="mr-1" /> },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'description', label: 'Description' },
    { key: 'mode', label: 'Mode' },
    {
      key: 'amount',
      label: 'Amount',
      type: 'number',
      sortable: true,
      align: 'right',
      render: (r) => (
        <strong className={r.type === 'Income' ? 'text-emerald-700' : 'text-rose-700'}>
          {r.type === 'Income' ? '+' : '-'}{formatCurrency(r.amount)}
        </strong>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) => (
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => openEdit(r)} className="p-1.5 rounded hover:bg-slate-100 text-slate-600"><Edit2 className="w-3.5 h-3.5" /></button>
          <button type="button" onClick={() => setDeleteTarget(r)} className="p-1.5 rounded hover:bg-red-50 text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Institute Income & Expenses"
        subtitle="Track operational revenue, culinary lab procurements, payroll disbursements, and net surplus."
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800"
          >
            <Plus className="w-3.5 h-3.5" /> Add Income / Expense
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Total Revenue (Incl. Fees)" value={formatCurrency(stats.totalIncome)} subValue={`Misc Income: ${formatCurrency(stats.otherIncome)}`} icon={TrendingUp} accent="emerald" />
        <StatCard label="Total Operational Expenses" value={formatCurrency(stats.totalExpenses)} icon={TrendingDown} accent="rose" />
        <StatCard label="Net Operating Surplus" value={formatCurrency(stats.netSurplus)} icon={Wallet} accent="navy" />
        <StatCard label="Ledger Vouchers" value={entries.length} icon={Wallet} accent="gold" />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-bold text-navy-900 mb-3">Voucher Category Breakdown</h2>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="category" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
              <Tooltip formatter={(val) => formatCurrency(val)} />
              <Bar dataKey="Income" fill="#059669" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Expense" fill="#0F2544" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <DataTable
        data={entries}
        columns={columns}
        caption="Institute Income and Expense Vouchers"
        searchPlaceholder="Search voucher ID, category, description..."
        filters={[{ key: 'type', label: 'Types', options: ['Income', 'Expense'] }]}
        exportFileName="GrandElite_Income_Expenses"
      />

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Voucher ${editing.id}` : 'Record Income / Expense Voucher'}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="ie-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Save Voucher</button>
          </>
        }
      >
        <form id="ie-form" onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Voucher Type">
            {(props) => (
              <select {...props} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={inputClass}>
                <option value="Income">Income</option>
                <option value="Expense">Expense</option>
              </select>
            )}
          </FormField>
          <FormField label="Date">
            {(props) => <input {...props} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputClass} />}
          </FormField>
          <FormField label="Category" className="sm:col-span-2">
            {(props) => <input {...props} type="text" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass} />}
          </FormField>
          <FormField label="Amount (₹)" required>
            {(props) => <input {...props} type="number" min="1" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className={inputClass} />}
          </FormField>
          <FormField label="Mode">
            {(props) => (
              <select {...props} value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} className={inputClass}>
                {PAYMENT_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            )}
          </FormField>
          <FormField label="Description" required className="sm:col-span-2">
            {(props) => <textarea {...props} rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} />}
          </FormField>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Financial Voucher"
        message={`Delete voucher ${deleteTarget?.id}?`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteCollectionItem('incomeExpenses', deleteTarget.id);
          showToast(`Deleted voucher ${deleteTarget.id}`, 'info');
        }}
      />
    </div>
  );
}
