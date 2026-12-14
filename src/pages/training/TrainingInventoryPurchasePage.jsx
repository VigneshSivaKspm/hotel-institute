import { useState } from 'react';
import { CheckCircle2, Minus, Package, Plus, ShoppingCart, Truck } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useActiveSandbox } from '../../hooks/useActiveSandbox';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { TrainingBanner } from '../../components/TrainingBanner';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { Tabs } from '../../components/Tabs';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { addDaysISO, formatCurrency, formatDate } from '../../utils/formatters';

export function TrainingInventoryPurchasePage() {
  useDocumentTitle('Hotel Inventory & Purchase');
  const { studentId, student, sandbox } = useActiveSandbox();
  const { hotelAdjustInventoryStock, hotelCreatePurchaseOrder, hotelReceivePurchaseOrder } = useErpStore();
  const { showToast } = useToast();

  const [tab, setTab] = useState('inventory');
  const [poOpen, setPoOpen] = useState(false);
  const [poForm, setPoForm] = useState({
    supplierId: sandbox?.suppliers?.[0]?.id || 'SUP-01',
    inventoryId: sandbox?.inventory?.[0]?.id || 'HINV-001',
    qty: 15,
  });

  if (!sandbox) return null;

  const handleCreatePo = (e) => {
    e.preventDefault();
    const sup = sandbox.suppliers.find((s) => s.id === poForm.supplierId);
    const inv = sandbox.inventory.find((i) => i.id === poForm.inventoryId);
    if (!sup || !inv) return;
    const qty = Number(poForm.qty || 1);
    hotelCreatePurchaseOrder(studentId, {
      supplierId: sup.id,
      supplierName: sup.name,
      expectedDate: addDaysISO(sandbox.businessDate, 2),
      items: [{ inventoryId: inv.id, name: inv.name, qty, unit: inv.unit, unitCost: inv.unitCost }],
      totalCost: qty * inv.unitCost,
    });
    showToast(`Issued Simulated Purchase Order to ${sup.name}`, 'success');
    setPoOpen(false);
  };

  const invCols = [
    { key: 'sku', label: 'SKU', sortable: true },
    { key: 'name', label: 'Product Name', sortable: true },
    { key: 'category', label: 'Store Category', sortable: true },
    { key: 'stockQty', label: 'Stock', type: 'number', sortable: true, render: (r) => <strong className="tabular-nums">{r.stockQty} {r.unit}</strong> },
    { key: 'parLevel', label: 'Par', type: 'number' },
    { key: 'unitCost', label: 'Unit Cost', type: 'number', align: 'right', render: (r) => formatCurrency(r.unitCost) },
    { key: 'health', label: 'Level', render: (r) => <StatusBadge status={r.stockQty < r.parLevel ? 'Overdue' : 'Operational'} /> },
    {
      key: 'actions',
      label: 'Requisition',
      noExport: true,
      render: (r) => (
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => hotelAdjustInventoryStock(studentId, r.id, -2)} className="p-1 rounded border border-slate-200 hover:bg-slate-100" title="Issue 2 to Kitchen/HK"><Minus className="w-3 h-3" /></button>
          <button type="button" onClick={() => hotelAdjustInventoryStock(studentId, r.id, 5)} className="p-1 rounded border border-slate-200 hover:bg-emerald-50 text-emerald-700" title="Adjust +5"><Plus className="w-3 h-3" /></button>
        </div>
      ),
    },
  ];

  const supCols = [
    { key: 'id', label: 'Supplier ID', sortable: true },
    { key: 'name', label: 'Vendor Name', sortable: true },
    { key: 'category', label: 'Supply Category', sortable: true },
    { key: 'contactPerson', label: 'Contact' },
    { key: 'phone', label: 'Phone' },
    { key: 'paymentTerms', label: 'Terms' },
    { key: 'gstin', label: 'GSTIN' },
  ];

  return (
    <div className="space-y-5">
      <TrainingBanner studentName={student?.name || sandbox.studentName} studentId={studentId} businessDate={sandbox.businessDate} />

      <PageHeader
        title="Hotel Inventory & Purchase Management"
        subtitle="Manage 100 hotel store SKUs, issue kitchen/housekeeping requisitions, raise POs to 15 suppliers & process GRNs."
        actions={
          <button type="button" onClick={() => setPoOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Raise Purchase Order
          </button>
        }
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { key: 'inventory', label: '100 Hotel Products', count: sandbox.inventory.length, icon: Package },
          { key: 'purchases', label: 'Purchase Orders & GRN', count: sandbox.purchaseOrders.length, icon: ShoppingCart },
          { key: 'suppliers', label: '15 Approved Suppliers', count: sandbox.suppliers.length, icon: Truck },
        ]}
      />

      {tab === 'inventory' && (
        <DataTable data={sandbox.inventory} columns={invCols} caption="Hotel Stores Inventory" searchPlaceholder="Search SKU, product, store..." isSimulation exportFileName={`Sim_Hotel_Inventory_${studentId}`} />
      )}

      {tab === 'purchases' && (
        <div className="space-y-3">
          {sandbox.purchaseOrders.map((po) => (
            <div key={po.id} className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <strong className="font-mono text-sm text-navy-900">{po.id}</strong>
                  <StatusBadge status={po.status} />
                </div>
                <p className="text-slate-700 font-semibold">{po.supplierName}</p>
                <p className="text-slate-500">
                  {po.items.map((i) => `${i.qty} ${i.unit} ${i.name}`).join(', ')} • Date: {formatDate(po.date)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <strong className="text-sm text-navy-900 tabular-nums">{formatCurrency(po.totalCost)}</strong>
                {po.status !== 'Received (GRN)' && (
                  <button
                    type="button"
                    onClick={() => {
                      hotelReceivePurchaseOrder(studentId, po.id);
                      showToast(`Processed GRN for ${po.id}: Inventory incremented & Payable posted!`, 'success');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Receive Goods (GRN)
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'suppliers' && (
        <DataTable data={sandbox.suppliers} columns={supCols} caption="Approved Hotel Vendors" searchPlaceholder="Search vendor, category..." isSimulation exportFileName={`Sim_Suppliers_${studentId}`} />
      )}

      <ModalDialog
        open={poOpen}
        onClose={() => setPoOpen(false)}
        title="Create Purchase Order (Simulation)"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setPoOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="po-sim-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Issue PO</button>
          </>
        }
      >
        <form id="po-sim-form" onSubmit={handleCreatePo} className="space-y-3">
          <FormField label="Select Approved Supplier">{(p) => <select {...p} value={poForm.supplierId} onChange={(e) => setPoForm({ ...poForm, supplierId: e.target.value })} className={inputClass}>{sandbox.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.category})</option>)}</select>}</FormField>
          <FormField label="Inventory Item">{(p) => <select {...p} value={poForm.inventoryId} onChange={(e) => setPoForm({ ...poForm, inventoryId: e.target.value })} className={inputClass}>{sandbox.inventory.map((i) => <option key={i.id} value={i.id}>{i.name} (Stock: {i.stockQty} {i.unit} @ {formatCurrency(i.unitCost)})</option>)}</select>}</FormField>
          <FormField label="Order Quantity">{(p) => <input {...p} type="number" min="1" value={poForm.qty} onChange={(e) => setPoForm({ ...poForm, qty: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
