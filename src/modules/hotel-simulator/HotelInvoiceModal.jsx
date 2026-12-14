import { Download, FlaskConical, Printer } from 'lucide-react';
import { ModalDialog } from '../../components/ModalDialog';
import { generateHotelInvoicePDF } from '../../services/exportService';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function HotelInvoiceModal({ invoice, open, onClose, studentName }) {
  if (!invoice) return null;

  const handleDownload = () => {
    generateHotelInvoicePDF({
      invoiceNo: invoice.id,
      title: invoice.type,
      guestName: invoice.guestName,
      roomNumber: invoice.roomNumber,
      items: invoice.items || [],
      subtotal: invoice.subtotal,
      taxAmount: invoice.taxAmount,
      discount: invoice.discount,
      grandTotal: invoice.grandTotal,
      paymentMode: invoice.paymentMode,
      studentName,
    });
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={`Simulated Hotel Invoice — ${invoice.id}`}
      subtitle="TRAINING SIMULATION — NON-REAL TRANSACTION"
      size="lg"
      footer={
        <>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="w-3.5 h-3.5" /> Print
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800"
          >
            <Download className="w-3.5 h-3.5" /> Download Simulation PDF
          </button>
        </>
      }
    >
      <div className="relative rounded-xl border border-amber-300 bg-white p-5 space-y-4 overflow-hidden">
        <div className="flex items-center justify-between gap-3 rounded-lg bg-amber-100/90 border border-amber-300 px-3.5 py-2 text-xs font-bold text-amber-900">
          <span className="flex items-center gap-1.5">
            <FlaskConical className="w-4 h-4" /> TRAINING SIMULATION — EDUCATIONAL RECEIPT ONLY
          </span>
          <span className="font-mono">{invoice.id}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border-b border-slate-200 pb-3">
          <div>
            <p className="text-slate-400">Guest / Table</p>
            <p className="font-semibold text-slate-900">{invoice.guestName}</p>
          </div>
          <div>
            <p className="text-slate-400">Room / Outlet</p>
            <p className="font-semibold text-slate-900">{invoice.roomNumber}</p>
          </div>
          <div>
            <p className="text-slate-400">Date</p>
            <p className="font-semibold text-slate-900">{formatDate(invoice.date)}</p>
          </div>
          <div>
            <p className="text-slate-400">Settlement</p>
            <p className="font-semibold text-emerald-700">{invoice.paymentMode}</p>
          </div>
        </div>

        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-left text-[11px] font-bold uppercase text-slate-500">
              <th className="py-2">Description</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Rate</th>
              <th className="py-2 text-right">GST</th>
              <th className="py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(invoice.items || []).map((it, idx) => (
              <tr key={idx}>
                <td className="py-2 font-medium text-slate-800">{it.description || it.name}</td>
                <td className="py-2 text-right tabular-nums">{it.qty || 1}</td>
                <td className="py-2 text-right tabular-nums">{formatCurrency(it.rate ?? it.price ?? 0, true)}</td>
                <td className="py-2 text-right tabular-nums">{formatCurrency(it.tax ?? 0, true)}</td>
                <td className="py-2 text-right font-semibold tabular-nums">{formatCurrency(it.total ?? 0, true)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border-t border-slate-200 pt-3 flex flex-col items-end gap-1 text-xs">
          <p>Subtotal: <strong className="tabular-nums">{formatCurrency(invoice.subtotal, true)}</strong></p>
          <p>Taxes / GST: <strong className="tabular-nums">{formatCurrency(invoice.taxAmount, true)}</strong></p>
          {invoice.discount > 0 && (
            <p className="text-emerald-700">Discount: -<strong className="tabular-nums">{formatCurrency(invoice.discount, true)}</strong></p>
          )}
          <p className="text-sm font-bold text-navy-900 pt-1">
            Simulated Grand Total: <span className="tabular-nums">{formatCurrency(invoice.grandTotal, true)}</span>
          </p>
        </div>
      </div>
    </ModalDialog>
  );
}
