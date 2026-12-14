import { useMemo, useState } from 'react';
import { ArrowRightCircle, Edit2, Kanban, List, Plus, Trash2, UserPlus } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { FormField, inputClass } from '../../components/FormField';
import { AdmissionModal } from '../../modules/admissions/AdmissionModal';
import { ENQUIRY_STAGES } from '../../utils/constants';
import { formatDate, generateId, todayISO } from '../../utils/formatters';

export function AdminAdmissionsPage() {
  useDocumentTitle('Admissions CRM');
  const { core, addCollectionItem, updateCollectionItem, deleteCollectionItem } = useErpStore();
  const { showToast } = useToast();

  const [viewMode, setViewMode] = useState('table');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [convertTarget, setConvertTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const enquiries = core?.enquiries || [];
  const courses = core?.courses || [];

  const [form, setForm] = useState({
    applicantName: '',
    email: '',
    phone: '',
    city: 'Mumbai',
    interestedCourseId: courses[0]?.id || '',
    source: 'Website Form',
    stage: 'New Enquiry',
    score12thPct: 80,
    followUpDate: todayISO(),
    notes: '',
  });

  const openAdd = () => {
    setEditing(null);
    setForm({
      applicantName: '',
      email: '',
      phone: '',
      city: 'Mumbai',
      interestedCourseId: courses[0]?.id || '',
      source: 'Website Form',
      stage: 'New Enquiry',
      score12thPct: 80,
      followUpDate: todayISO(),
      notes: '',
    });
    setFormOpen(true);
  };

  const openEdit = (enq) => {
    setEditing(enq);
    setForm({
      applicantName: enq.applicantName,
      email: enq.email,
      phone: enq.phone,
      city: enq.city,
      interestedCourseId: enq.interestedCourseId,
      source: enq.source,
      stage: enq.stage,
      score12thPct: enq.score12thPct,
      followUpDate: enq.followUpDate,
      notes: enq.notes || '',
    });
    setFormOpen(true);
  };

  const handleSaveEnquiry = (e) => {
    e.preventDefault();
    const course = courses.find((c) => c.id === form.interestedCourseId);
    if (editing) {
      updateCollectionItem('enquiries', editing.id, {
        ...form,
        interestedCourseName: course?.name || editing.interestedCourseName,
      });
      showToast(`Updated enquiry ${editing.id}`, 'success');
    } else {
      const newEnq = {
        id: generateId('ENQ', enquiries, 3),
        ...form,
        interestedCourseName: course?.name || '',
        counsellor: 'Neha Thakur',
        enquiryDate: todayISO(),
      };
      addCollectionItem('enquiries', newEnq);
      showToast(`Created admission enquiry ${newEnq.id}`, 'success');
    }
    setFormOpen(false);
  };

  const stats = useMemo(() => {
    const total = enquiries.length;
    const newLeads = enquiries.filter((e) => e.stage === 'New Enquiry').length;
    const counselling = enquiries.filter((e) => e.stage === 'Counselling Scheduled').length;
    const enrolled = enquiries.filter((e) => e.stage === 'Enrolled').length;
    return { total, newLeads, counselling, enrolled };
  }, [enquiries]);

  const columns = [
    { key: 'id', label: 'Enquiry ID', sortable: true },
    {
      key: 'applicantName',
      label: 'Applicant',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900">{r.applicantName}</p>
          <p className="text-[11px] text-slate-500">{r.phone} • {r.city}</p>
        </div>
      ),
    },
    { key: 'interestedCourseName', label: 'Course Interest', sortable: true },
    { key: 'source', label: 'Source', sortable: true },
    {
      key: 'score12thPct',
      label: '12th %',
      type: 'number',
      sortable: true,
      render: (r) => <span className="font-semibold tabular-nums">{r.score12thPct}%</span>,
    },
    {
      key: 'followUpDate',
      label: 'Follow-Up',
      sortable: true,
      render: (r) => formatDate(r.followUpDate),
    },
    {
      key: 'stage',
      label: 'Pipeline Stage',
      sortable: true,
      render: (r) => <StatusBadge status={r.stage} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) => (
        <div className="flex items-center gap-1">
          {r.stage !== 'Enrolled' && (
            <button
              type="button"
              onClick={() => setConvertTarget(r)}
              title="Convert to Student Admission"
              className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
            >
              <ArrowRightCircle className="w-3 h-3" /> Enroll
            </button>
          )}
          <button
            type="button"
            onClick={() => openEdit(r)}
            aria-label={`Edit ${r.applicantName}`}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-600"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            aria-label={`Delete ${r.applicantName}`}
            className="p-1.5 rounded hover:bg-red-50 text-red-600"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Admissions CRM"
        subtitle="Manage leads, counselling follow-ups, and 1-click connected student enrollment."
        badge={`${enquiries.length} Enquiries`}
        actions={
          <>
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md ${
                  viewMode === 'table' ? 'bg-navy-900 text-white' : 'text-slate-600'
                }`}
              >
                <List className="w-3.5 h-3.5" /> List
              </button>
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md ${
                  viewMode === 'kanban' ? 'bg-navy-900 text-white' : 'text-slate-600'
                }`}
              >
                <Kanban className="w-3.5 h-3.5" /> Pipeline
              </button>
            </div>
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" /> New Enquiry
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Total Enquiries" value={stats.total} icon={UserPlus} accent="navy" />
        <StatCard label="New Leads" value={stats.newLeads} icon={UserPlus} accent="blue" />
        <StatCard label="Counselling Queue" value={stats.counselling} icon={UserPlus} accent="amber" />
        <StatCard label="Converted & Enrolled" value={stats.enrolled} icon={ArrowRightCircle} accent="emerald" />
      </div>

      {viewMode === 'table' ? (
        <DataTable
          data={enquiries}
          columns={columns}
          caption="Admissions CRM Enquiries"
          searchPlaceholder="Search applicant, ID, phone, city..."
          searchKeys={['id', 'applicantName', 'phone', 'city', 'interestedCourseName']}
          filters={[
            { key: 'stage', label: 'Stages', options: ENQUIRY_STAGES },
            {
              key: 'interestedCourseId',
              label: 'Courses',
              options: courses.map((c) => ({ value: c.id, label: c.code })),
            },
          ]}
          exportFileName="GrandElite_Admissions_CRM"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-3">
          {ENQUIRY_STAGES.map((stage) => {
            const stageItems = enquiries.filter((e) => e.stage === stage);
            return (
              <div key={stage} className="rounded-xl border border-slate-200 bg-slate-100/70 p-2.5 flex flex-col max-h-[560px]">
                <div className="flex items-center justify-between px-1 pb-2 mb-2 border-b border-slate-200">
                  <span className="text-xs font-bold text-navy-900 truncate">{stage}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-slate-700 border border-slate-200">
                    {stageItems.length}
                  </span>
                </div>
                <div className="erp-scroll space-y-2 pr-0.5">
                  {stageItems.slice(0, 15).map((item) => (
                    <div key={item.id} className="rounded-lg border border-slate-200 bg-white p-2.5 shadow-2xs space-y-1.5">
                      <p className="text-xs font-bold text-slate-900 truncate">{item.applicantName}</p>
                      <p className="text-[11px] text-slate-500 truncate">{item.interestedCourseName}</p>
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span>{item.id}</span>
                        <span>{item.score12thPct}%</span>
                      </div>
                      <div className="flex items-center gap-1 pt-1">
                        {stage !== 'Enrolled' && (
                          <button
                            type="button"
                            onClick={() => setConvertTarget(item)}
                            className="flex-1 rounded bg-emerald-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-emerald-700"
                          >
                            Convert &amp; Enroll
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Enquiry Modal */}
      <ModalDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit Enquiry ${editing.id}` : 'Add New Admission Enquiry'}
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="enquiry-form"
              className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
            >
              Save Enquiry
            </button>
          </>
        }
      >
        <form id="enquiry-form" onSubmit={handleSaveEnquiry} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Applicant Name" required>
            {(props) => (
              <input
                {...props}
                type="text"
                value={form.applicantName}
                onChange={(e) => setForm({ ...form, applicantName: e.target.value })}
                className={inputClass}
              />
            )}
          </FormField>
          <FormField label="Email" required>
            {(props) => (
              <input
                {...props}
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputClass}
              />
            )}
          </FormField>
          <FormField label="Phone" required>
            {(props) => (
              <input
                {...props}
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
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
          <FormField label="Interested Course" className="sm:col-span-2">
            {(props) => (
              <select
                {...props}
                value={form.interestedCourseId}
                onChange={(e) => setForm({ ...form, interestedCourseId: e.target.value })}
                className={inputClass}
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <FormField label="Pipeline Stage">
            {(props) => (
              <select
                {...props}
                value={form.stage}
                onChange={(e) => setForm({ ...form, stage: e.target.value })}
                className={inputClass}
              >
                {ENQUIRY_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <FormField label="Lead Source">
            {(props) => (
              <select
                {...props}
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
                className={inputClass}
              >
                {['Website Form', 'Campus Walk-In', 'NCHMCT Counseling', 'Education Fair', 'Instagram Campaign', 'Alumni Referral'].map(
                  (src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  )
                )}
              </select>
            )}
          </FormField>
          <FormField label="12th Percentage (%)">
            {(props) => (
              <input
                {...props}
                type="number"
                min="35"
                max="100"
                value={form.score12thPct}
                onChange={(e) => setForm({ ...form, score12thPct: e.target.value })}
                className={inputClass}
              />
            )}
          </FormField>
          <FormField label="Next Follow-Up Date">
            {(props) => (
              <input
                {...props}
                type="date"
                value={form.followUpDate}
                onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
                className={inputClass}
              />
            )}
          </FormField>
          <FormField label="Counsellor Notes" className="sm:col-span-2">
            {(props) => (
              <textarea
                {...props}
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className={inputClass}
              />
            )}
          </FormField>
        </form>
      </ModalDialog>

      <AdmissionModal
        open={Boolean(convertTarget)}
        onClose={() => setConvertTarget(null)}
        initialEnquiry={convertTarget}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Enquiry"
        message={`Remove enquiry ${deleteTarget?.id} (${deleteTarget?.applicantName}) from CRM?`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteCollectionItem('enquiries', deleteTarget.id);
          showToast(`Deleted enquiry ${deleteTarget.id}`, 'info');
        }}
      />
    </div>
  );
}
