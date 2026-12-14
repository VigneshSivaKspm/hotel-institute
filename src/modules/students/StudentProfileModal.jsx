import { Award, BedDouble, BookOpen, GraduationCap, Hotel, Receipt } from 'lucide-react';
import { ModalDialog } from '../../components/ModalDialog';
import { StatusBadge } from '../../components/StatusBadge';
import { useErpStore } from '../../store/useErpStore';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function StudentProfileModal({ student, open, onClose }) {
  const { core, sandboxes } = useErpStore();
  if (!student || !core) return null;

  const txns = core.feeTransactions.filter((t) => t.studentId === student.id);
  const marks = core.examMarks.filter((m) => m.studentId === student.id);
  const bed = core.hostelBeds.find((b) => b.studentId === student.id);
  const books = core.bookIssues.filter((i) => i.borrowerId === student.id && i.status !== 'Returned');
  const internship = core.internships.find((i) => i.studentId === student.id);
  const sandbox = sandboxes[student.id];

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={`${student.name} (${student.id})`}
      subtitle={`${student.courseName} • Batch ${student.batchCode} • Roll No: ${student.rollNo}`}
      size="xl"
    >
      <div className="space-y-4">
        {/* Top Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold text-slate-500 uppercase">Attendance</p>
            <p className="text-lg font-bold text-navy-900 tabular-nums">{student.attendancePct}%</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold text-slate-500 uppercase">CGPA</p>
            <p className="text-lg font-bold text-navy-900 tabular-nums">{student.cgpa || 'N/A'}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold text-slate-500 uppercase">Fees Paid</p>
            <p className="text-lg font-bold text-emerald-700 tabular-nums">{formatCurrency(student.paidFee)}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold text-slate-500 uppercase">Pending Fee</p>
            <p className="text-lg font-bold text-amber-700 tabular-nums">{formatCurrency(student.pendingFee)}</p>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 p-4 space-y-2 text-xs">
            <h3 className="font-bold text-navy-900 flex items-center gap-1.5 text-sm mb-2">
              <GraduationCap className="w-4 h-4 text-navy-700" aria-hidden="true" />
              Personal &amp; Academic Record
            </h3>
            <p><span className="text-slate-500">Email:</span> <strong>{student.email}</strong></p>
            <p><span className="text-slate-500">Phone:</span> <strong>{student.phone}</strong></p>
            <p><span className="text-slate-500">City:</span> <strong>{student.city}</strong> | <span className="text-slate-500">DOB:</span> {formatDate(student.dob)}</p>
            <p><span className="text-slate-500">Guardian:</span> {student.guardianName} ({student.guardianPhone})</p>
            <p><span className="text-slate-500">Admission Date:</span> {formatDate(student.admissionDate)}</p>
            <p className="flex items-center gap-2"><span className="text-slate-500">Status:</span> <StatusBadge status={student.status} /></p>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 space-y-2 text-xs">
            <h3 className="font-bold text-navy-900 flex items-center gap-1.5 text-sm mb-2">
              <Hotel className="w-4 h-4 text-gold-600" aria-hidden="true" />
              Campus &amp; Practical Training Summary
            </h3>
            <p className="flex items-center gap-1.5">
              <BedDouble className="w-3.5 h-3.5 text-slate-400" />
              <span>Hostel Bed:</span>{' '}
              <strong>{bed ? `${bed.wing} (${bed.bedCode})` : 'Day Scholar'}</strong>
            </p>
            <p className="flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-slate-400" />
              <span>Active Library Books:</span> <strong>{books.length}</strong>
            </p>
            <p>
              <span className="text-slate-500">Internship Partner:</span>{' '}
              <strong>{internship ? `${internship.partnerName} (${internship.department})` : 'Not assigned yet'}</strong>
            </p>
            <p>
              <span className="text-slate-500">Virtual Hotel Practical Avg:</span>{' '}
              <strong>{student.practicalScoreAvg}%</strong>
              {sandbox && ` (${sandbox.invoices.length} sim invoices, ${sandbox.nightAuditHistory.length} audits)`}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(student.skillBadges || []).map((b) => (
                <span key={b} className="inline-flex items-center gap-1 rounded bg-gold-50 border border-gold-400/40 px-2 py-0.5 text-[10px] font-semibold text-gold-600">
                  <Award className="w-3 h-3" /> {b}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Fee Transactions */}
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-xs font-bold text-navy-900 flex items-center gap-1.5">
              <Receipt className="w-4 h-4" /> Recent Fee Transactions ({txns.length})
            </h3>
          </div>
          <div className="divide-y divide-slate-100 max-h-40 overflow-y-auto">
            {txns.length === 0 ? (
              <p className="p-3 text-xs text-slate-500">No transactions recorded.</p>
            ) : (
              txns.map((t) => (
                <div key={t.id} className="flex items-center justify-between px-4 py-2 text-xs">
                  <div>
                    <p className="font-semibold text-slate-800">{t.receiptNo} — {t.feeHead}</p>
                    <p className="text-[11px] text-slate-500">{formatDate(t.date)} • {t.mode} ({t.reference})</p>
                  </div>
                  <strong className="text-emerald-700 tabular-nums">{formatCurrency(t.amount)}</strong>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Marks Snapshot */}
        {marks.length > 0 && (
          <div className="rounded-xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200">
              <h3 className="text-xs font-bold text-navy-900">Published Exam Marks ({marks.length})</h3>
            </div>
            <div className="divide-y divide-slate-100 max-h-40 overflow-y-auto">
              {marks.map((m) => (
                <div key={m.id} className="flex items-center justify-between px-4 py-2 text-xs">
                  <span>{m.subjectName}</span>
                  <span className="font-semibold tabular-nums">
                    {m.totalMarks}/{m.maxMarks} ({m.grade})
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ModalDialog>
  );
}
