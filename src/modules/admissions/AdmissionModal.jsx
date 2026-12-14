import { useEffect, useState } from 'react';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { PAYMENT_MODES } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';

export function AdmissionModal({ open, onClose, initialEnquiry = null }) {
  const { core, admitStudent } = useErpStore();
  const { showToast } = useToast();

  const courses = core?.courses || [];
  const batches = core?.batches || [];

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    gender: 'Male',
    dob: '2006-04-12',
    city: 'Mumbai',
    courseId: courses[0]?.id || '',
    batchId: batches[0]?.id || '',
    guardianName: '',
    guardianPhone: '',
    hostelResident: false,
    scholarshipAmount: 0,
    initialPayment: 50000,
    paymentMode: 'UPI',
  });

  useEffect(() => {
    if (!open) return;
    const defaultCourseId = initialEnquiry?.interestedCourseId || courses[0]?.id || '';
    const matchingBatch = batches.find((b) => b.courseId === defaultCourseId) || batches[0];
    setForm({
      name: initialEnquiry?.applicantName || '',
      email: initialEnquiry?.email || '',
      phone: initialEnquiry?.phone || '',
      gender: 'Male',
      dob: '2006-04-12',
      city: initialEnquiry?.city || 'Mumbai',
      courseId: defaultCourseId,
      batchId: matchingBatch?.id || '',
      guardianName: '',
      guardianPhone: '',
      hostelResident: false,
      scholarshipAmount: 0,
      initialPayment: 50000,
      paymentMode: 'UPI',
    });
  }, [open, initialEnquiry, courses, batches]);

  const selectedCourse = courses.find((c) => c.id === form.courseId);
  const matchingBatches = batches.filter((b) => b.courseId === form.courseId);
  const totalFee = Math.max(
    0,
    (selectedCourse?.totalFee || 0) + (form.hostelResident ? 60000 : 0) - Number(form.scholarshipAmount || 0)
  );

  const handleCourseChange = (courseId) => {
    const firstBatch = batches.find((b) => b.courseId === courseId) || batches[0];
    setForm((prev) => ({ ...prev, courseId, batchId: firstBatch?.id || '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      showToast('Please complete all required student fields.', 'error');
      return;
    }
    const created = admitStudent({
      ...form,
      enquiryId: initialEnquiry?.id || null,
    });
    if (created) {
      showToast(
        `Admitted ${created.name} (${created.id}) • Batch ${created.batchCode} • Fee account & Virtual Hotel initialized.`,
        'success'
      );
      onClose();
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={initialEnquiry ? `Convert Enquiry ${initialEnquiry.id} to Admission` : 'New Student Admission (Connected Workflow)'}
      subtitle="Creates Student Profile, assigns Batch, initializes Fee Account & Virtual Hotel Training Sandbox."
      size="xl"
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
            form="admission-workflow-form"
            className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
          >
            Confirm &amp; Enroll Student
          </button>
        </>
      }
    >
      <form id="admission-workflow-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <FormField label="Full Student Name" required>
            {(props) => (
              <input
                {...props}
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
                placeholder="e.g. Kabir Malhotra"
              />
            )}
          </FormField>

          <FormField label="Email Address" required>
            {(props) => (
              <input
                {...props}
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputClass}
                placeholder="student@grandelite.edu.in"
              />
            )}
          </FormField>

          <FormField label="Mobile Number" required>
            {(props) => (
              <input
                {...props}
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={inputClass}
                placeholder="+91 98200 12345"
              />
            )}
          </FormField>

          <FormField label="Gender">
            {(props) => (
              <select
                {...props}
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className={inputClass}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            )}
          </FormField>

          <FormField label="Date of Birth">
            {(props) => (
              <input
                {...props}
                type="date"
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
                className={inputClass}
              />
            )}
          </FormField>

          <FormField label="City">
            {(props) => (
              <input
                {...props}
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className={inputClass}
              />
            )}
          </FormField>

          <FormField label="Select Course" required className="sm:col-span-2">
            {(props) => (
              <select
                {...props}
                value={form.courseId}
                onChange={(e) => handleCourseChange(e.target.value)}
                className={inputClass}
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.name} ({formatCurrency(c.totalFee)})
                  </option>
                ))}
              </select>
            )}
          </FormField>

          <FormField label="Assign Batch" required>
            {(props) => (
              <select
                {...props}
                value={form.batchId}
                onChange={(e) => setForm({ ...form, batchId: e.target.value })}
                className={inputClass}
              >
                {(matchingBatches.length > 0 ? matchingBatches : batches).map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.code} (AY {b.academicYear})
                  </option>
                ))}
              </select>
            )}
          </FormField>

          <FormField label="Guardian Name">
            {(props) => (
              <input
                {...props}
                type="text"
                value={form.guardianName}
                onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                className={inputClass}
                placeholder="Parent / Guardian"
              />
            )}
          </FormField>

          <FormField label="Guardian Phone">
            {(props) => (
              <input
                {...props}
                type="tel"
                value={form.guardianPhone}
                onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                className={inputClass}
              />
            )}
          </FormField>

          <div className="flex items-center gap-2.5 pt-5">
            <input
              id="hostel-opt-in"
              type="checkbox"
              checked={form.hostelResident}
              onChange={(e) => setForm({ ...form, hostelResident: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 accent-navy-900"
            />
            <label htmlFor="hostel-opt-in" className="text-xs font-semibold text-slate-800">
              Allocate Campus Hostel Bed (+₹60,000/yr)
            </label>
          </div>
        </div>

        {/* Fee Account Preview */}
        <div className="rounded-xl border border-navy-100 bg-navy-50/70 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900 mb-3">
            Automated Fee Account Initialization
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <FormField label="Scholarship / Waiver (₹)">
              {(props) => (
                <input
                  {...props}
                  type="number"
                  min="0"
                  value={form.scholarshipAmount}
                  onChange={(e) => setForm({ ...form, scholarshipAmount: e.target.value })}
                  className={inputClass}
                />
              )}
            </FormField>
            <FormField label="Initial Fee Payment (₹)">
              {(props) => (
                <input
                  {...props}
                  type="number"
                  min="0"
                  max={totalFee}
                  value={form.initialPayment}
                  onChange={(e) => setForm({ ...form, initialPayment: e.target.value })}
                  className={inputClass}
                />
              )}
            </FormField>
            <FormField label="Payment Mode">
              {(props) => (
                <select
                  {...props}
                  value={form.paymentMode}
                  onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}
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
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs pt-2.5 border-t border-navy-100">
            <span>
              Total Net Fee: <strong className="text-navy-900">{formatCurrency(totalFee)}</strong>
            </span>
            <span>
              Initial Payment:{' '}
              <strong className="text-emerald-700">{formatCurrency(form.initialPayment)}</strong>
            </span>
            <span>
              Initial Balance Pending:{' '}
              <strong className="text-amber-700">
                {formatCurrency(Math.max(0, totalFee - Number(form.initialPayment || 0)))}
              </strong>
            </span>
          </div>
        </div>
      </form>
    </ModalDialog>
  );
}
