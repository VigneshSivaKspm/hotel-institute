import { useEffect, useState } from 'react';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { PAYMENT_MODES } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';
import { generateFeeReceiptPDF } from '../../services/exportService';

export function FeePaymentModal({ open, onClose, initialStudentId = '' }) {
  const { core, recordFeePayment } = useErpStore();
  const { user } = useAuth();
  const { showToast } = useToast();

  const students = core?.students || [];
  const [studentId, setStudentId] = useState(initialStudentId || students[0]?.id || '');
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState('UPI');
  const [feeHead, setFeeHead] = useState('Academic & Practical Lab Fee');
  const [description, setDescription] = useState('Semester Fee Installment');
  const [reference, setReference] = useState('');
  const [downloadPdf, setDownloadPdf] = useState(true);

  const selectedStudent = students.find((s) => s.id === studentId);

  useEffect(() => {
    if (!open) return;
    const targetId = initialStudentId || students[0]?.id || '';
    setStudentId(targetId);
    const st = students.find((s) => s.id === targetId);
    setAmount(st?.pendingFee > 0 ? String(st.pendingFee) : '15000');
    setReference(`UTR${Date.now().toString().slice(-8)}`);
  }, [open, initialStudentId, students]);

  const handleStudentChange = (id) => {
    setStudentId(id);
    const st = students.find((s) => s.id === id);
    if (st) setAmount(String(st.pendingFee > 0 ? st.pendingFee : 10000));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const numAmt = Number(amount || 0);
    if (!selectedStudent || numAmt <= 0) {
      showToast('Enter a valid positive fee amount.', 'error');
      return;
    }

    const txn = recordFeePayment({
      studentId: selectedStudent.id,
      amount: numAmt,
      mode,
      feeHead,
      description,
      reference,
      collectedBy: user?.name || 'Accounts Office',
    });

    if (txn) {
      showToast(`Receipt ${txn.receiptNo} generated for ${formatCurrency(txn.amount)}.`, 'success');
      if (downloadPdf) {
        const course = core.courses.find((c) => c.id === selectedStudent.courseId);
        const updatedStudent = {
          ...selectedStudent,
          pendingFee: Math.max(0, selectedStudent.pendingFee - numAmt),
        };
        generateFeeReceiptPDF(txn, updatedStudent, course);
      }
      onClose();
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Collect Student Fee & Issue Receipt"
      subtitle="Automatically updates student ledger, installment schedule, cash drawer, and generates official PDF receipt."
      size="md"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="fee-payment-form"
            className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
          >
            Record Payment &amp; Issue Receipt
          </button>
        </>
      }
    >
      <form id="fee-payment-form" onSubmit={handleSubmit} className="space-y-3.5">
        <FormField label="Select Student" required>
          {(props) => (
            <select
              {...props}
              value={studentId}
              onChange={(e) => handleStudentChange(e.target.value)}
              className={inputClass}
              disabled={Boolean(initialStudentId)}
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.id}) — Pending: {formatCurrency(s.pendingFee)}
                </option>
              ))}
            </select>
          )}
        </FormField>

        {selectedStudent && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
            <span>Course: <strong>{selectedStudent.batchCode}</strong></span>
            <span>Paid: <strong className="text-emerald-700">{formatCurrency(selectedStudent.paidFee)}</strong></span>
            <span>Pending Balance: <strong className="text-amber-700">{formatCurrency(selectedStudent.pendingFee)}</strong></span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Payment Amount (₹)" required>
            {(props) => (
              <input
                {...props}
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={inputClass}
              />
            )}
          </FormField>

          <FormField label="Payment Mode" required>
            {(props) => (
              <select
                {...props}
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className={inputClass}
              >
                {PAYMENT_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            )}
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Fee Head">
            {(props) => (
              <select
                {...props}
                value={feeHead}
                onChange={(e) => setFeeHead(e.target.value)}
                className={inputClass}
              >
                <option value="Academic & Practical Lab Fee">Academic &amp; Practical Lab Fee</option>
                <option value="Tuition Fee Installment">Tuition Fee Installment</option>
                <option value="Hostel & Mess Fee">Hostel &amp; Mess Fee</option>
                <option value="Examination & Certification Fee">Examination &amp; Certification Fee</option>
              </select>
            )}
          </FormField>

          <FormField label="Transaction / UTR Reference">
            {(props) => (
              <input
                {...props}
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className={inputClass}
              />
            )}
          </FormField>
        </div>

        <FormField label="Receipt Remarks / Description">
          {(props) => (
            <input
              {...props}
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputClass}
            />
          )}
        </FormField>

        <div className="flex items-center gap-2 pt-1">
          <input
            id="auto-pdf-receipt"
            type="checkbox"
            checked={downloadPdf}
            onChange={(e) => setDownloadPdf(e.target.checked)}
            className="h-4 w-4 rounded accent-navy-900"
          />
          <label htmlFor="auto-pdf-receipt" className="text-xs font-medium text-slate-700">
            Automatically download PDF Fee Receipt upon confirmation
          </label>
        </div>
      </form>
    </ModalDialog>
  );
}
