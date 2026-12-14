import { useMemo, useState } from 'react';
import { Download, IndianRupee, Plus, Receipt, Users } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { Tabs } from '../../components/Tabs';
import { FeePaymentModal } from '../../modules/billing/FeePaymentModal';
import { generateFeeReceiptPDF } from '../../services/exportService';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function AdminFeesPage() {
  useDocumentTitle('Fee Billing');
  const { core } = useErpStore();
  const [tab, setTab] = useState('transactions');
  const [payOpen, setPayOpen] = useState(false);
  const [payStudentId, setPayStudentId] = useState('');

  const txns = core?.feeTransactions || [];
  const students = core?.students || [];
  const courses = core?.courses || [];

  const stats = useMemo(() => {
    const collected = txns.reduce((a, b) => a + Number(b.amount || 0), 0);
    const pending = students.reduce((a, s) => a + Number(s.pendingFee || 0), 0);
    const clearedCount = students.filter((s) => s.pendingFee === 0).length;
    return { collected, pending, clearedCount, txnCount: txns.length };
  }, [txns, students]);

  const handleDownloadReceipt = (txn) => {
    const st = students.find((s) => s.id === txn.studentId);
    const crs = courses.find((c) => c.id === txn.courseId);
    generateFeeReceiptPDF(txn, st, crs);
  };

  const txnColumns = [
    { key: 'receiptNo', label: 'Receipt No', sortable: true },
    { key: 'date', label: 'Date', sortable: true, render: (r) => formatDate(r.date) },
    {
      key: 'studentName',
      label: 'Student',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900">{r.studentName}</p>
          <p className="text-[11px] text-slate-500">{r.studentId} • {r.courseName}</p>
        </div>
      ),
    },
    { key: 'feeHead', label: 'Fee Head', sortable: true },
    { key: 'mode', label: 'Mode', sortable: true },
    {
      key: 'amount',
      label: 'Amount',
      type: 'number',
      sortable: true,
      align: 'right',
      render: (r) => <strong className="text-emerald-700 tabular-nums">{formatCurrency(r.amount)}</strong>,
    },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Receipt',
      noExport: true,
      render: (r) => (
        <button
          type="button"
          onClick={() => handleDownloadReceipt(r)}
          className="inline-flex items-center gap-1 rounded bg-navy-50 border border-navy-100 px-2.5 py-1 text-[11px] font-semibold text-navy-900 hover:bg-navy-100"
        >
          <Download className="w-3 h-3" /> PDF
        </button>
      ),
    },
  ];

  const ledgerColumns = [
    { key: 'id', label: 'Student ID', sortable: true },
    { key: 'name', label: 'Student Name', sortable: true },
    { key: 'batchCode', label: 'Batch', sortable: true },
    { key: 'totalFee', label: 'Net Fee', type: 'number', sortable: true, align: 'right', render: (r) => formatCurrency(r.totalFee) },
    { key: 'paidFee', label: 'Paid', type: 'number', sortable: true, align: 'right', render: (r) => <span className="text-emerald-700 font-semibold">{formatCurrency(r.paidFee)}</span> },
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
              setPayStudentId(r.id);
              setPayOpen(true);
            }}
            className="rounded bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-navy-800"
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
        title="Fee Billing & Receipts"
        subtitle="Manage student fee accounts, record fee payments, and issue official PDF receipts."
        badge={`${stats.txnCount} Transactions`}
        actions={
          <button
            type="button"
            onClick={() => {
              setPayStudentId('');
              setPayOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" /> Record Fee Payment
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Total Fee Collected" value={formatCurrency(stats.collected)} icon={IndianRupee} accent="emerald" />
        <StatCard label="Total Pending Dues" value={formatCurrency(stats.pending)} icon={Receipt} accent="amber" />
        <StatCard label="Fee Receipts Issued" value={stats.txnCount} icon={Receipt} accent="navy" />
        <StatCard label="100% Fee Cleared" value={`${stats.clearedCount} / ${students.length}`} icon={Users} accent="blue" />
      </div>

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { key: 'transactions', label: 'Fee Receipts Ledger', count: txns.length },
          { key: 'student-ledger', label: 'Student Fee Balances', count: students.length },
        ]}
      />

      {tab === 'transactions' ? (
        <DataTable
          data={txns}
          columns={txnColumns}
          caption="Fee Payment Transactions"
          searchPlaceholder="Search receipt no, student ID, student name..."
          searchKeys={['receiptNo', 'studentId', 'studentName', 'mode', 'reference']}
          filters={[{ key: 'mode', label: 'Payment Modes', options: ['UPI', 'Bank Transfer (NEFT/RTGS)', 'Credit/Debit Card', 'Cash', 'Cheque/DD'] }]}
          exportFileName="GrandElite_Fee_Transactions"
        />
      ) : (
        <DataTable
          data={students}
          columns={ledgerColumns}
          caption="Student Fee Account Balances"
          searchPlaceholder="Search student ID, name, batch..."
          searchKeys={['id', 'name', 'batchCode']}
          exportFileName="GrandElite_Student_Fee_Ledger"
        />
      )}

      <FeePaymentModal open={payOpen} onClose={() => setPayOpen(false)} initialStudentId={payStudentId} />
    </div>
  );
}
