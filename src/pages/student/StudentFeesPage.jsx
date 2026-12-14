import { useMemo, useState } from 'react';
import { CreditCard, Download, IndianRupee, Receipt } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { FeePaymentModal } from '../../modules/billing/FeePaymentModal';
import { generateFeeReceiptPDF } from '../../services/exportService';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function StudentFeesPage() {
  useDocumentTitle('Fee Payment History');
  const student = useCurrentStudent();
  const { core } = useErpStore();
  const [payOpen, setPayOpen] = useState(false);

  const txns = useMemo(
    () => (core?.feeTransactions || []).filter((t) => t.studentId === student?.id),
    [core?.feeTransactions, student?.id]
  );

  if (!student || !core) return null;

  const course = core.courses.find((c) => c.id === student.courseId);

  const columns = [
    { key: 'receiptNo', label: 'Receipt No', sortable: true },
    { key: 'date', label: 'Payment Date', sortable: true, render: (r) => formatDate(r.date) },
    { key: 'feeHead', label: 'Fee Head', sortable: true },
    { key: 'mode', label: 'Mode' },
    { key: 'reference', label: 'UTR / Ref' },
    { key: 'amount', label: 'Amount Paid', type: 'number', align: 'right', render: (r) => <strong className="text-emerald-700">{formatCurrency(r.amount)}</strong> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Receipt',
      noExport: true,
      render: (r) => (
        <button
          type="button"
          onClick={() => generateFeeReceiptPDF(r, student, course)}
          className="inline-flex items-center gap-1 rounded bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-navy-800"
        >
          <Download className="w-3 h-3" /> PDF
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Fee Account & Payment History"
        subtitle="View tuition, lab & hostel fee breakdown, download receipts, or pay pending balance online."
        actions={
          student.pendingFee > 0 && (
            <button
              type="button"
              onClick={() => setPayOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 shadow-xs"
            >
              <CreditCard className="w-3.5 h-3.5" /> Pay Pending ({formatCurrency(student.pendingFee)})
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <StatCard label="Total Net Payable" value={formatCurrency(student.totalFee)} subValue={`Scholarship: ${formatCurrency(student.scholarshipAmount || 0)}`} icon={Receipt} accent="navy" />
        <StatCard label="Total Paid" value={formatCurrency(student.paidFee)} subValue={`${txns.length} Receipts`} icon={IndianRupee} accent="emerald" />
        <StatCard label="Balance Due" value={formatCurrency(student.pendingFee)} icon={CreditCard} accent={student.pendingFee > 0 ? 'amber' : 'emerald'} />
      </div>

      <DataTable data={txns} columns={columns} caption="My Fee Payment History" searchPlaceholder="Search receipt no, UTR..." exportFileName={`Fee_History_${student.id}`} />

      <FeePaymentModal open={payOpen} onClose={() => setPayOpen(false)} initialStudentId={student.id} />
    </div>
  );
}
