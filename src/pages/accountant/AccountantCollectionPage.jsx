import { useMemo, useState } from 'react';
import { Download, IndianRupee, Plus, Receipt, Users, Wallet } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { FeePaymentModal } from '../../modules/billing/FeePaymentModal';
import { generateFeeReceiptPDF } from '../../services/exportService';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function AccountantCollectionPage() {
  useDocumentTitle('Fee Collection Counter');
  const { core } = useErpStore();
  const [payOpen, setPayOpen] = useState(false);
  const [targetStudentId, setTargetStudentId] = useState('');

  const students = core?.students || [];
  const txns = core?.feeTransactions || [];
  const courses = core?.courses || [];

  const stats = useMemo(() => {
    const collected = txns.reduce((s, t) => s + Number(t.amount || 0), 0);
    const pending = students.reduce((s, st) => s + Number(st.pendingFee || 0), 0);
    const dueStudents = students.filter((s) => s.pendingFee > 0).length;
    const activeShift = core?.cashRegisterShifts?.[0];
    return { collected, pending, dueStudents, cashInDrawer: activeShift?.closingBalance || 0 };
  }, [txns, students, core?.cashRegisterShifts]);

  const studentCols = [
    { key: 'id', label: 'Student ID', sortable: true },
    {
      key: 'name',
      label: 'Student',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900">{r.name}</p>
          <p className="text-[11px] text-slate-500">{r.batchCode} • {r.courseName}</p>
        </div>
      ),
    },
    { key: 'totalFee', label: 'Net Payable', type: 'number', align: 'right', render: (r) => formatCurrency(r.totalFee) },
    { key: 'paidFee', label: 'Paid', type: 'number', align: 'right', render: (r) => <span className="text-emerald-700 font-semibold">{formatCurrency(r.paidFee)}</span> },
    { key: 'pendingFee', label: 'Balance Due', type: 'number', sortable: true, align: 'right', render: (r) => <strong className={r.pendingFee > 0 ? 'text-amber-700' : 'text-emerald-700'}>{formatCurrency(r.pendingFee)}</strong> },
    {
      key: 'actions',
      label: 'Collect',
      noExport: true,
      render: (r) =>
        r.pendingFee > 0 ? (
          <button
            type="button"
            onClick={() => {
              setTargetStudentId(r.id);
              setPayOpen(true);
            }}
            className="rounded-md bg-navy-900 px-3 py-1 text-[11px] font-semibold text-white hover:bg-navy-800"
          >
            Collect Fee
          </button>
        ) : (
          <StatusBadge status="Paid" />
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Bursar Fee Collection Counter"
        subtitle="Collect tuition, practical lab, and hostel fees with instant PDF receipt issuance and cash drawer posting."
        badge="Accounts Desk"
        actions={
          <button
            type="button"
            onClick={() => {
              setTargetStudentId('');
              setPayOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" /> New Fee Collection
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Total Collected" value={formatCurrency(stats.collected)} icon={IndianRupee} accent="emerald" />
        <StatCard label="Outstanding Receivables" value={formatCurrency(stats.pending)} icon={Receipt} accent="amber" />
        <StatCard label="Students with Dues" value={stats.dueStudents} icon={Users} accent="blue" />
        <StatCard label="Cash Register Balance" value={formatCurrency(stats.cashInDrawer)} icon={Wallet} accent="navy" />
      </div>

      <DataTable
        data={students}
        columns={studentCols}
        caption="Student Fee Collection Directory"
        searchPlaceholder="Search student ID, name, batch..."
        searchKeys={['id', 'name', 'batchCode']}
        initialSort={{ key: 'pendingFee', direction: 'descending' }}
        exportFileName="GrandElite_Fee_Collection_Ledger"
      />

      {/* Quick Recent Receipts Strip */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-navy-900">Latest Issued Fee Receipts</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {txns.slice(0, 5).map((t) => (
            <div key={t.id} className="flex items-center justify-between px-4 py-2.5 text-xs">
              <div>
                <p className="font-semibold text-slate-900">{t.receiptNo} — {t.studentName}</p>
                <p className="text-[11px] text-slate-500">{formatDate(t.date)} • {t.mode}</p>
              </div>
              <div className="flex items-center gap-3">
                <strong className="text-emerald-700 tabular-nums">{formatCurrency(t.amount)}</strong>
                <button
                  type="button"
                  onClick={() => {
                    const st = students.find((s) => s.id === t.studentId);
                    const crs = courses.find((c) => c.id === t.courseId);
                    generateFeeReceiptPDF(t, st, crs);
                  }}
                  className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-semibold text-navy-900 hover:bg-slate-50"
                >
                  <Download className="w-3 h-3" /> PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <FeePaymentModal open={payOpen} onClose={() => setPayOpen(false)} initialStudentId={targetStudentId} />
    </div>
  );
}
