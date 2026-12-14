import { useMemo, useState } from 'react';
import { BellRing, CalendarClock, IndianRupee } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { FeePaymentModal } from '../../modules/billing/FeePaymentModal';
import { formatCurrency } from '../../utils/formatters';

export function AccountantPendingPage() {
  useDocumentTitle('Pending Fees & Dues');
  const { core, mutateCore } = useErpStore();
  const { showToast } = useToast();
  const [payStudentId, setPayStudentId] = useState('');
  const [payOpen, setPayOpen] = useState(false);

  const pendingList = useMemo(
    () => (core?.students || []).filter((s) => s.pendingFee > 0),
    [core?.students]
  );

  const totalPending = pendingList.reduce((s, st) => s + st.pendingFee, 0);

  const sendReminder = (student) => {
    mutateCore((c) => ({
      ...c,
      notifications: [
        {
          id: `NTF-${Date.now()}`,
          title: `Fee Reminder sent to ${student.name} (${student.id}) for ${formatCurrency(student.pendingFee)}`,
          role: 'student',
          time: 'Just now',
          read: false,
        },
        ...c.notifications,
      ],
    }));
    showToast(`Fee demand reminder dispatched to ${student.name}.`, 'info');
  };

  const columns = [
    { key: 'id', label: 'Student ID', sortable: true },
    { key: 'name', label: 'Student Name', sortable: true },
    { key: 'batchCode', label: 'Batch', sortable: true },
    { key: 'phone', label: 'Contact' },
    { key: 'totalFee', label: 'Total Fee', type: 'number', align: 'right', render: (r) => formatCurrency(r.totalFee) },
    { key: 'paidFee', label: 'Paid', type: 'number', align: 'right', render: (r) => formatCurrency(r.paidFee) },
    { key: 'pendingFee', label: 'Pending Balance', type: 'number', sortable: true, align: 'right', render: (r) => <strong className="text-red-700 tabular-nums">{formatCurrency(r.pendingFee)}</strong> },
    { key: 'aging', label: 'Due Status', render: (r) => <StatusBadge status={r.pendingFee > 40000 ? 'Overdue' : 'Pending'} /> },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => sendReminder(r)}
            className="inline-flex items-center gap-1 rounded border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
          >
            <BellRing className="w-3 h-3" /> Remind
          </button>
          <button
            type="button"
            onClick={() => {
              setPayStudentId(r.id);
              setPayOpen(true);
            }}
            className="rounded bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-navy-800"
          >
            Collect
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Pending Fees & Defaulters"
        subtitle="Monitor unpaid student fee balances, send demand notifications, and collect dues."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <StatCard label="Total Pending Fees" value={formatCurrency(totalPending)} icon={IndianRupee} accent="rose" />
        <StatCard label="Students with Pending Dues" value={pendingList.length} icon={CalendarClock} accent="amber" />
        <StatCard label="High Balance (>₹40k)" value={pendingList.filter((s) => s.pendingFee > 40000).length} icon={CalendarClock} accent="navy" />
      </div>

      <DataTable
        data={pendingList}
        columns={columns}
        caption="Pending Student Fees"
        searchPlaceholder="Search student ID, name, batch..."
        initialSort={{ key: 'pendingFee', direction: 'descending' }}
        exportFileName="GrandElite_Pending_Fees"
      />

      <FeePaymentModal open={payOpen} onClose={() => setPayOpen(false)} initialStudentId={payStudentId} />
    </div>
  );
}
