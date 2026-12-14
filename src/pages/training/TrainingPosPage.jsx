import { useMemo, useState } from 'react';
import { CreditCard, Minus, Plus, Search, Send, Trash2 } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useActiveSandbox } from '../../hooks/useActiveSandbox';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { TrainingBanner } from '../../components/TrainingBanner';
import { HotelInvoiceModal } from '../../modules/hotel-simulator/HotelInvoiceModal';
import { formatCurrency } from '../../utils/formatters';

export function TrainingPosPage() {
  useDocumentTitle('Restaurant POS Billing');
  const { studentId, student, sandbox } = useActiveSandbox();
  const { hotelPlacePosOrder } = useErpStore();
  const { showToast } = useToast();

  const [category, setCategory] = useState('ALL');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [orderType, setOrderType] = useState('Dine-In');
  const [tableId, setTableId] = useState(sandbox?.tables?.[0]?.id || 'TBL-01');
  const [roomNumber, setRoomNumber] = useState('');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [discountPct, setDiscountPct] = useState(0);
  const [invoiceModal, setInvoiceModal] = useState(null);

  const menu = sandbox?.menuItems || [];
  const categories = useMemo(() => ['ALL', ...new Set(menu.map((m) => m.category))], [menu]);

  const filteredMenu = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menu.filter((m) => {
      if (category !== 'ALL' && m.category !== category) return false;
      if (q && !m.name.toLowerCase().includes(q) && !m.code.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [menu, category, search]);

  if (!sandbox) return null;

  const occupiedRooms = sandbox.rooms.filter((r) => r.status.startsWith('Occupied'));

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) => (c.id === item.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { ...item, qty: 1, notes: '' }];
    });
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const subtotal = cart.reduce((s, it) => s + it.price * it.qty, 0);
  const discountAmt = (subtotal * Number(discountPct || 0)) / 100;
  const netSub = Math.max(0, subtotal - discountAmt);
  const gstAmt = netSub * 0.05;
  const grandTotal = netSub + gstAmt;

  const submitOrder = (settleNow) => {
    if (cart.length === 0) {
      showToast('Add menu items to the order ticket first.', 'warning');
      return;
    }
    if (orderType === 'Room Post' && !roomNumber) {
      showToast('Select an occupied room number to post charge to folio.', 'error');
      return;
    }

    const res = hotelPlacePosOrder(studentId, {
      tableId: orderType === 'Dine-In' ? tableId : '',
      orderType,
      roomNumber: orderType === 'Room Post' ? roomNumber : '',
      items: cart,
      settleNow,
      paymentMode,
      discountPct,
    });

    setCart([]);
    if (res.invoice) {
      setInvoiceModal(res.invoice);
      showToast(`Fired KOT ${res.kot.id} & Generated Simulated POS Bill ${res.invoice.id}`, 'success');
    } else {
      showToast(`Fired KOT ${res.kot.id} to Kitchen Display System (KDS)!`, 'success');
    }
  };

  return (
    <div className="space-y-4">
      <TrainingBanner studentName={student?.name || sandbox.studentName} studentId={studentId} businessDate={sandbox.businessDate} />

      <PageHeader
        title="Restaurant POS Billing Terminal"
        subtitle="Punch orders from 80 culinary menu items, fire KOTs to KDS, post to Room Folios, or settle POS bills."
        badge="TRAINING SIMULATION"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: 80 Menu Items Picker */}
        <div className="lg:col-span-7 space-y-3">
          <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search 80 dishes & beverages by name or code..."
                className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    category === cat ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[580px] overflow-y-auto pr-1">
            {filteredMenu.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => addToCart(item)}
                className="text-left rounded-xl border border-slate-200 bg-white p-3 hover:border-navy-700 hover:bg-navy-50/30 transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-xs border ${item.isVeg ? 'border-emerald-600 bg-emerald-500' : 'border-red-600 bg-red-500'}`} />
                    <span className="font-mono text-[10px] text-slate-400">{item.code}</span>
                    <span className="text-[10px] text-slate-400">• {item.station}</span>
                  </div>
                  <p className="text-xs font-bold text-slate-900 truncate mt-0.5">{item.name}</p>
                  <p className="text-[11px] text-slate-500">{item.category}</p>
                </div>
                <span className="shrink-0 font-bold text-xs text-navy-900 tabular-nums">{formatCurrency(item.price)}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Active POS Order Cart */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          <div className="bg-navy-900 px-4 py-3 text-white flex items-center justify-between">
            <span className="text-sm font-bold flex items-center gap-2"><CreditCard className="w-4 h-4 text-gold-400" /> Current POS Ticket</span>
            <span className="rounded bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-navy-950">SIMULATION</span>
          </div>

          <div className="p-4 space-y-3 text-xs">
            <div className="grid grid-cols-3 gap-1.5">
              {['Dine-In', 'Room Post', 'Takeaway'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setOrderType(type)}
                  className={`rounded-lg py-1.5 font-semibold border ${
                    orderType === type ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {orderType === 'Dine-In' && (
              <select value={tableId} onChange={(e) => setTableId(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold">
                {sandbox.tables.map((t) => <option key={t.id} value={t.id}>{t.tableNumber} ({t.zone}) — {t.status}</option>)}
              </select>
            )}

            {orderType === 'Room Post' && (
              <select value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold">
                <option value="">Select Occupied Room...</option>
                {occupiedRooms.map((r) => <option key={r.id} value={r.roomNumber}>Room {r.roomNumber} — {r.currentGuestName}</option>)}
              </select>
            )}

            {/* Cart Items */}
            <div className="border-y border-slate-200 py-2.5 space-y-2 max-h-56 overflow-y-auto">
              {cart.length === 0 ? (
                <p className="text-center text-slate-400 py-6">Tap menu items on the left to build ticket</p>
              ) : (
                cart.map((it) => (
                  <div key={it.id} className="flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-900 truncate">{it.name}</p>
                      <p className="text-[11px] text-slate-500">{formatCurrency(it.price)} × {it.qty}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button type="button" onClick={() => updateQty(it.id, -1)} className="p-1 rounded border border-slate-200 hover:bg-slate-100"><Minus className="w-3 h-3" /></button>
                      <span className="w-5 text-center font-bold">{it.qty}</span>
                      <button type="button" onClick={() => updateQty(it.id, 1)} className="p-1 rounded border border-slate-200 hover:bg-slate-100"><Plus className="w-3 h-3" /></button>
                      <button type="button" onClick={() => updateQty(it.id, -it.qty)} className="p-1 rounded text-red-600 hover:bg-red-50"><Trash2 className="w-3 h-3" /></button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Discount (%)</label>
                <input type="number" min="0" max="50" value={discountPct} onChange={(e) => setDiscountPct(e.target.value)} className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Settlement Mode</label>
                <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)} className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5">
                  <option value="UPI">UPI</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>
            </div>

            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1 text-xs">
              <div className="flex justify-between"><span>Subtotal:</span><span>{formatCurrency(subtotal, true)}</span></div>
              {discountAmt > 0 && <div className="flex justify-between text-emerald-700"><span>Discount ({discountPct}%):</span><span>-{formatCurrency(discountAmt, true)}</span></div>}
              <div className="flex justify-between"><span>Restaurant GST (5%):</span><span>{formatCurrency(gstAmt, true)}</span></div>
              <div className="flex justify-between font-bold text-sm text-navy-900 pt-1 border-t border-slate-200">
                <span>Total Payable:</span><span className="tabular-nums">{formatCurrency(grandTotal, true)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => submitOrder(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-navy-900 bg-white py-2.5 text-xs font-bold text-navy-900 hover:bg-navy-50"
              >
                <Send className="w-3.5 h-3.5" /> Fire KOT Only
              </button>
              <button
                type="button"
                onClick={() => submitOrder(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-navy-900 py-2.5 text-xs font-bold text-white hover:bg-navy-800"
              >
                <CreditCard className="w-3.5 h-3.5" /> {orderType === 'Room Post' ? 'Post to Room' : 'KOT + Settle Bill'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <HotelInvoiceModal invoice={invoiceModal} open={Boolean(invoiceModal)} onClose={() => setInvoiceModal(null)} studentName={student?.name || sandbox.studentName} />
    </div>
  );
}
