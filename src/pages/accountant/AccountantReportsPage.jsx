import { useMemo } from 'react';
import { BarChart3, Download, FileSpreadsheet } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useErpStore } from '../../store/useErpStore';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { exportMultiSheetExcel, exportTableToPDF } from '../../services/exportService';
import { formatCurrency } from '../../utils/formatters';

const COLORS = ['#0F2544', '#2563EB', '#B88423', '#0D9488', '#6366F1'];

export function AccountantReportsPage() {
  useDocumentTitle('Financial Reports');
  const { core } = useErpStore();

  const financials = useMemo(() => {
    if (!core) return null;
    const feeTotal = core.feeTransactions.reduce((s, t) => s + Number(t.amount || 0), 0);
    const otherInc = core.incomeExpenses.filter((e) => e.type === 'Income').reduce((s, e) => s + Number(e.amount || 0), 0);
    const totalExp = core.incomeExpenses.filter((e) => e.type === 'Expense').reduce((s, e) => s + Number(e.amount || 0), 0);
    const scholarships = core.scholarships.reduce((s, x) => s + Number(x.amount || 0), 0);
    const refunds = core.refunds.reduce((s, x) => s + Number(x.amount || 0), 0);
    const pending = core.students.reduce((s, x) => s + Number(x.pendingFee || 0), 0);

    const modeMap = {};
    core.feeTransactions.forEach((t) => {
      modeMap[t.mode] = (modeMap[t.mode] || 0) + Number(t.amount || 0);
    });
    const modeSeries = Object.entries(modeMap).map(([name, value]) => ({ name, value }));

    const pnlRows = [
      { head: 'Tuition, Lab & Hostel Fee Realizations', type: 'Revenue', amount: feeTotal },
      { head: 'Banquet, Bakery & Other Institutional Income', type: 'Revenue', amount: otherInc },
      { head: 'Total Operating Revenue', type: 'Subtotal', amount: feeTotal + otherInc },
      { head: 'Faculty Payroll, Kitchen Supplies & Campus Expenses', type: 'Expense', amount: totalExp },
      { head: 'Scholarships & Fee Concessions Disbursed', type: 'Memo / Waiver', amount: scholarships },
      { head: 'Fee & Caution Refunds Issued', type: 'Outflow', amount: refunds },
      { head: 'Net Operating Surplus', type: 'Net Surplus', amount: feeTotal + otherInc - totalExp },
    ];

    return { feeTotal, otherInc, totalExp, scholarships, refunds, pending, modeSeries, pnlRows };
  }, [core]);

  if (!financials || !core) return null;

  const handleExportWorkbook = () => {
    exportMultiSheetExcel(
      [
        { name: 'Income Statement', data: financials.pnlRows },
        { name: 'Payment Modes', data: financials.modeSeries },
        { name: 'Fee Transactions', data: core.feeTransactions.slice(0, 500) },
        { name: 'Scholarships', data: core.scholarships },
      ],
      'GrandElite_Financial_Statements.xlsx'
    );
  };

  const handleExportPdf = () => {
    exportTableToPDF({
      title: 'Institutional Income & Expenditure Statement',
      subtitle: 'Grand Elite Institute of Hotel Management & Catering Technology',
      columns: ['Accounting Head', 'Classification', 'Amount'],
      rows: financials.pnlRows.map((r) => [r.head, r.type, formatCurrency(r.amount)]),
      filename: 'GrandElite_Financial_Report.pdf',
      orientation: 'portrait',
    });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Financial Statements & Treasury Reports"
        subtitle="Live Income vs Expenditure summary, payment channel breakdown, and audit-ready Excel/PDF exports."
        actions={
          <>
            <button type="button" onClick={handleExportPdf} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              <Download className="w-3.5 h-3.5" /> P&amp;L PDF
            </button>
            <button type="button" onClick={handleExportWorkbook} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800">
              <FileSpreadsheet className="w-3.5 h-3.5" /> Financial Excel Workbook
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Gross Revenue" value={formatCurrency(financials.feeTotal + financials.otherInc)} icon={BarChart3} accent="emerald" />
        <StatCard label="Total Expenses" value={formatCurrency(financials.totalExp)} icon={BarChart3} accent="rose" />
        <StatCard label="Net Operating Surplus" value={formatCurrency(financials.feeTotal + financials.otherInc - financials.totalExp)} icon={BarChart3} accent="navy" />
        <StatCard label="Receivable Balance" value={formatCurrency(financials.pending)} icon={BarChart3} accent="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
            <h2 className="text-sm font-bold text-navy-900">Summary Income &amp; Expenditure Statement</h2>
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-100 text-left text-[11px] font-bold uppercase text-slate-600">
                <th className="px-4 py-2.5">Particulars</th>
                <th className="px-4 py-2.5">Type</th>
                <th className="px-4 py-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {financials.pnlRows.map((row) => (
                <tr key={row.head} className={row.type === 'Net Surplus' || row.type === 'Subtotal' ? 'bg-navy-50/60 font-bold' : ''}>
                  <td className="px-4 py-2.5 text-slate-800">{row.head}</td>
                  <td className="px-4 py-2.5 text-slate-500">{row.type}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-navy-900">{formatCurrency(row.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-bold text-navy-900 mb-2">Collection by Payment Channel</h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={financials.modeSeries} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                  {financials.modeSeries.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(val) => formatCurrency(val)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5 mt-2 text-xs">
            {financials.modeSeries.map((m, i) => (
              <div key={m.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  {m.name}
                </span>
                <strong className="tabular-nums">{formatCurrency(m.value)}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
