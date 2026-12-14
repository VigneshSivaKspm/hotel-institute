import { useState } from 'react';
import { Award, Download, Plus, ShieldOff } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { generateCertificatePDF } from '../../services/exportService';
import { formatDate, todayISO } from '../../utils/formatters';

export function AdminCertificatesPage() {
  useDocumentTitle('Certificate Management');
  const { core, addCollectionItem, updateCollectionItem } = useErpStore();
  const { showToast } = useToast();

  const certs = core?.certificates || [];
  const students = core?.students || [];
  const courses = core?.courses || [];

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    studentId: students[0]?.id || '',
    title: 'Hospitality & Hotel Management Excellence',
    type: 'Course Completion',
    grade: 'Distinction',
    issueDate: todayISO(),
  });

  const handleIssue = (e) => {
    e.preventDefault();
    const st = students.find((s) => s.id === form.studentId);
    if (!st) return;
    const cert = {
      id: `CERT-2025-${String(certs.length + 1).padStart(3, '0')}`,
      verificationCode: `GE-VER-${Math.floor(10000 + Math.random() * 90000)}`,
      studentId: st.id,
      studentName: st.name,
      batchId: st.batchId,
      title: form.title,
      type: form.type,
      grade: form.grade,
      issueDate: form.issueDate,
      status: 'Issued',
    };
    addCollectionItem('certificates', cert);
    showToast(`Issued certificate ${cert.id} to ${st.name}`, 'success');
    setModalOpen(false);
  };

  const columns = [
    { key: 'id', label: 'Cert ID', sortable: true },
    { key: 'verificationCode', label: 'Verification Code' },
    { key: 'studentName', label: 'Recipient', sortable: true, render: (r) => <div><p className="font-semibold">{r.studentName}</p><p className="text-[11px] text-slate-500">{r.studentId}</p></div> },
    { key: 'title', label: 'Certificate Title', sortable: true },
    { key: 'type', label: 'Category' },
    { key: 'issueDate', label: 'Issued On', render: (r) => formatDate(r.issueDate) },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              const st = students.find((s) => s.id === r.studentId);
              const crs = courses.find((c) => c.id === st?.courseId);
              generateCertificatePDF(r, st, crs);
            }}
            className="inline-flex items-center gap-1 rounded bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-navy-800"
          >
            <Download className="w-3 h-3" /> PDF
          </button>
          {r.status === 'Issued' && (
            <button
              type="button"
              onClick={() => {
                updateCollectionItem('certificates', r.id, { status: 'Revoked' });
                showToast(`Revoked certificate ${r.id}`, 'warning');
              }}
              className="p-1.5 rounded hover:bg-red-50 text-red-600"
              title="Revoke Certificate"
            >
              <ShieldOff className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Certificate Management"
        subtitle="Issue verifiable course, HACCP, internship, and Virtual Hotel proficiency certificates in PDF."
        badge={`${certs.length} Issued`}
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Issue Certificate
          </button>
        }
      />

      <DataTable data={certs} columns={columns} caption="Issued Institute Certificates" searchPlaceholder="Search cert ID, code, student..." exportFileName="GrandElite_Certificates" />

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Issue New Verified Certificate"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="cert-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Issue Certificate</button>
          </>
        }
      >
        <form id="cert-form" onSubmit={handleIssue} className="space-y-3.5">
          <FormField label="Recipient Student" required>
            {(p) => (
              <select {...p} value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className={inputClass}>
                {students.slice(0, 80).map((s) => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}
              </select>
            )}
          </FormField>
          <FormField label="Certificate Title" required>{(p) => <input {...p} type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} />}</FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Category">{(p) => <select {...p} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={inputClass}><option value="Course Completion">Course Completion</option><option value="Practical Certification">Practical Certification</option><option value="Simulator Competency">Simulator Competency</option><option value="Internship Certificate">Internship Certificate</option></select>}</FormField>
            <FormField label="Grade / Standing">{(p) => <input {...p} type="text" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className={inputClass} />}</FormField>
          </div>
          <FormField label="Issue Date">{(p) => <input {...p} type="date" value={form.issueDate} onChange={(e) => setForm({ ...form, issueDate: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
