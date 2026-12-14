import { useState } from 'react';
import { AlertTriangle, Minus, Package, Plus } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { formatCurrency, generateId } from '../../utils/formatters';

export function AdminInventoryPage() {
  useDocumentTitle('Institute Inventory Management');
  const { core, addCollectionItem, updateCollectionItem } = useErpStore();
  const { showToast } = useToast();

  const items = core?.instituteInventory || [];
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'Student Uniforms', unit: 'pcs', stockQty: 25, minStock: 10, unitCost: 500, location: 'Central Store' });

  const lowStock = items.filter((i) => i.stockQty <= i.minStock).length;
  const totalValue = items.reduce((s, i) => s + i.stockQty * i.unitCost, 0);

  const handleSave = (e) => {
    e.preventDefault();
    const id = generateId('II', items, 2);
    addCollectionItem('instituteInventory', {
      id,
      ...form,
      stockQty: Number(form.stockQty),
      minStock: Number(form.minStock),
      unitCost: Number(form.unitCost),
    });
    showToast(`Added inventory item ${form.name}`, 'success');
    setModalOpen(false);
  };

  const adjustStock = (item, delta) => {
    const next = Math.max(0, item.stockQty + delta);
    updateCollectionItem('instituteInventory', item.id, { stockQty: next });
    showToast(`${item.name}: stock updated to ${next} ${item.unit}`, 'info');
  };

  const columns = [
    { key: 'id', label: 'SKU', sortable: true },
    { key: 'name', label: 'Item Name', sortable: true },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'location', label: 'Store Location' },
    { key: 'stockQty', label: 'In Stock', type: 'number', sortable: true, render: (r) => <strong className="tabular-nums">{r.stockQty} {r.unit}</strong> },
    { key: 'minStock', label: 'Par Level', type: 'number' },
    { key: 'unitCost', label: 'Unit Cost', type: 'number', align: 'right', render: (r) => formatCurrency(r.unitCost) },
    {
      key: 'health',
      label: 'Stock Status',
      render: (r) => <StatusBadge status={r.stockQty <= r.minStock ? 'Overdue' : 'Operational'} />,
    },
    {
      key: 'actions',
      label: 'Quick Adjust',
      noExport: true,
      render: (r) => (
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => adjustStock(r, -5)} className="p-1 rounded border border-slate-200 hover:bg-slate-100" title="Issue 5 units"><Minus className="w-3 h-3" /></button>
          <button type="button" onClick={() => adjustStock(r, 10)} className="p-1 rounded border border-slate-200 hover:bg-emerald-50 text-emerald-700" title="Restock +10"><Plus className="w-3 h-3" /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Institute Store & Inventory"
        subtitle="Track student chef kits, lab consumables, crockery, linen sets, and par reorder thresholds."
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Add Store Item
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
        <StatCard label="Tracked SKUs" value={items.length} icon={Package} accent="navy" />
        <StatCard label="Total Store Valuation" value={formatCurrency(totalValue)} icon={Package} accent="gold" />
        <StatCard label="Low-Stock Alerts" value={lowStock} icon={AlertTriangle} accent="rose" />
      </div>

      <DataTable data={items} columns={columns} caption="Institute Central Store Inventory" searchPlaceholder="Search item, category, store..." exportFileName="GrandElite_Institute_Inventory" />

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Store Inventory Item"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="inv-inst-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Save Item</button>
          </>
        }
      >
        <form id="inv-inst-form" onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormField label="Item Name" required className="sm:col-span-2">{(p) => <input {...p} type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Category">{(p) => <input {...p} type="text" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Store Location">{(p) => <input {...p} type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Unit">{(p) => <input {...p} type="text" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Stock Qty">{(p) => <input {...p} type="number" value={form.stockQty} onChange={(e) => setForm({ ...form, stockQty: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Par Level">{(p) => <input {...p} type="number" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Unit Cost (₹)">{(p) => <input {...p} type="number" value={form.unitCost} onChange={(e) => setForm({ ...form, unitCost: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
