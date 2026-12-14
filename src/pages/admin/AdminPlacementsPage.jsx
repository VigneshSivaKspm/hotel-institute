import { useState } from 'react';
import { BadgeCheck, Building2, Plus, Trash2 } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { Tabs } from '../../components/Tabs';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { formatCurrency, formatDate, generateId, todayISO } from '../../utils/formatters';

export function AdminPlacementsPage() {
  useDocumentTitle('Placement Management');
  const { core, addCollectionItem, updateCollectionItem, deleteCollectionItem } = useErpStore();
  const { showToast } = useToast();

  const placements = core?.placements || [];
  const partners = core?.partners || [];
  const students = core?.students || [];

  const [tab, setTab] = useState('records');
  const [plcModal, setPlcModal] = useState(false);
  const [prtModal, setPrtModal] = useState(false);

  const [plcForm, setPlcForm] = useState({
    studentId: students[0]?.id || '',
    partnerId: partners[0]?.id || '',
    roleTitle: 'Management Trainee (Rooms)',
    packageAnnual: 520000,
    status: 'Interview Scheduled',
  });

  const [prtForm, setPrtForm] = useState({
    name: '',
    tier: 'Luxury',
    city: 'Mumbai',
    hrContact: '',
    hrEmail: '',
    openPositions: 10,
    avgPackage: 480000,
  });

  const handleAddPlacement = (e) => {
    e.preventDefault();
    const st = students.find((s) => s.id === plcForm.studentId);
    const prt = partners.find((p) => p.id === plcForm.partnerId);
    if (!st || !prt) return;
    const id = generateId('PLC', placements, 3);
    addCollectionItem('placements', {
      id,
      studentId: st.id,
      studentName: st.name,
      courseName: st.courseName,
      partnerId: prt.id,
      partnerName: prt.name,
      roleTitle: plcForm.roleTitle,
      packageAnnual: Number(plcForm.packageAnnual),
      interviewDate: todayISO(),
      status: plcForm.status,
    });
    showToast(`Recorded placement entry ${id} for ${st.name}`, 'success');
    setPlcModal(false);
  };

  const handleAddPartner = (e) => {
    e.preventDefault();
    const id = generateId('PRT', partners, 2);
    addCollectionItem('partners', {
      id,
      ...prtForm,
      openPositions: Number(prtForm.openPositions),
      avgPackage: Number(prtForm.avgPackage),
      mouValidTill: '2029-03-31',
      status: 'Active Partner',
    });
    showToast(`Added partner hotel ${prtForm.name}`, 'success');
    setPrtModal(false);
  };

  const accepted = placements.filter((p) => p.status === 'Offer Accepted');
  const avgPkg = accepted.length ? Math.round(accepted.reduce((a, b) => a + b.packageAnnual, 0) / accepted.length) : 0;

  const plcColumns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'studentName', label: 'Student', sortable: true, render: (r) => <div><p className="font-semibold">{r.studentName}</p><p className="text-[11px] text-slate-500">{r.studentId}</p></div> },
    { key: 'partnerName', label: 'Recruiting Hotel', sortable: true },
    { key: 'roleTitle', label: 'Role / Position', sortable: true },
    { key: 'packageAnnual', label: 'Annual CTC', type: 'number', sortable: true, align: 'right', render: (r) => <strong className="text-navy-900">{formatCurrency(r.packageAnnual)}</strong> },
    { key: 'interviewDate', label: 'Drive Date', render: (r) => formatDate(r.interviewDate) },
    { key: 'status', label: 'Status', sortable: true, render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) => (
        <div className="flex items-center gap-1">
          {r.status !== 'Offer Accepted' && (
            <button
              type="button"
              onClick={() => {
                updateCollectionItem('placements', r.id, { status: 'Offer Accepted' });
                showToast(`Marked ${r.studentName} as Offer Accepted`, 'success');
              }}
              className="rounded bg-emerald-50 border border-emerald-200 px-2 py-1 text-[11px] font-semibold text-emerald-700"
            >
              Mark Placed
            </button>
          )}
          <button type="button" onClick={() => deleteCollectionItem('placements', r.id)} className="p-1.5 rounded hover:bg-red-50 text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
        </div>
      ),
    },
  ];

  const partnerColumns = [
    { key: 'id', label: 'Partner ID', sortable: true },
    { key: 'name', label: 'Hotel / Brand Name', sortable: true },
    { key: 'tier', label: 'Segment', sortable: true },
    { key: 'city', label: 'City', sortable: true },
    { key: 'hrContact', label: 'HR Contact' },
    { key: 'openPositions', label: 'Openings', type: 'number', sortable: true },
    { key: 'avgPackage', label: 'Avg CTC', type: 'number', align: 'right', render: (r) => formatCurrency(r.avgPackage) },
    { key: 'status', label: 'MOU', render: (r) => <StatusBadge status="Active" /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Placement & Industry Partner Cell"
        subtitle="Track campus recruitment drives, job offers, and MOUs with 25 leading luxury hospitality groups."
        actions={
          <>
            <button type="button" onClick={() => setPrtModal(true)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <Building2 className="w-3.5 h-3.5" /> Add Hotel Partner
            </button>
            <button type="button" onClick={() => setPlcModal(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
              <Plus className="w-3.5 h-3.5" /> Record Placement
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Placement Records" value={placements.length} icon={BadgeCheck} accent="navy" />
        <StatCard label="Offers Accepted" value={accepted.length} icon={BadgeCheck} accent="emerald" />
        <StatCard label="Avg Annual CTC" value={formatCurrency(avgPkg)} icon={BadgeCheck} accent="gold" />
        <StatCard label="Hotel Industry Partners" value={partners.length} icon={Building2} accent="blue" />
      </div>

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { key: 'records', label: 'Placement Records', count: placements.length },
          { key: 'partners', label: 'Hotel Industry Partners', count: partners.length },
        ]}
      />

      {tab === 'records' ? (
        <DataTable
          data={placements}
          columns={plcColumns}
          caption="Student Campus Placements"
          searchPlaceholder="Search student, hotel partner, role..."
          filters={[{ key: 'status', label: 'Status', options: ['Offer Accepted', 'Shortlisted', 'Interview Scheduled'] }]}
          exportFileName="GrandElite_Placements"
        />
      ) : (
        <DataTable data={partners} columns={partnerColumns} caption="Hotel Industry Partners" searchPlaceholder="Search partner hotel, city..." exportFileName="GrandElite_Hotel_Partners" />
      )}

      <ModalDialog
        open={plcModal}
        onClose={() => setPlcModal(false)}
        title="Record Campus Placement"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setPlcModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="plc-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Save</button>
          </>
        }
      >
        <form id="plc-form" onSubmit={handleAddPlacement} className="space-y-3">
          <FormField label="Student">{(p) => <select {...p} value={plcForm.studentId} onChange={(e) => setPlcForm({ ...plcForm, studentId: e.target.value })} className={inputClass}>{students.slice(0, 150).map((s) => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}</select>}</FormField>
          <FormField label="Recruiting Partner">{(p) => <select {...p} value={plcForm.partnerId} onChange={(e) => setPlcForm({ ...plcForm, partnerId: e.target.value })} className={inputClass}>{partners.map((pt) => <option key={pt.id} value={pt.id}>{pt.name}</option>)}</select>}</FormField>
          <FormField label="Role Title" required>{(p) => <input {...p} type="text" value={plcForm.roleTitle} onChange={(e) => setPlcForm({ ...plcForm, roleTitle: e.target.value })} className={inputClass} />}</FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Annual Package (₹)">{(p) => <input {...p} type="number" value={plcForm.packageAnnual} onChange={(e) => setPlcForm({ ...plcForm, packageAnnual: e.target.value })} className={inputClass} />}</FormField>
            <FormField label="Status">{(p) => <select {...p} value={plcForm.status} onChange={(e) => setPlcForm({ ...plcForm, status: e.target.value })} className={inputClass}><option value="Interview Scheduled">Interview Scheduled</option><option value="Shortlisted">Shortlisted</option><option value="Offer Accepted">Offer Accepted</option></select>}</FormField>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        open={prtModal}
        onClose={() => setPrtModal(false)}
        title="Add Hotel Industry Partner"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setPrtModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="prt-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Add Partner</button>
          </>
        }
      >
        <form id="prt-form" onSubmit={handleAddPartner} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormField label="Hotel / Group Name" required className="sm:col-span-2">{(p) => <input {...p} type="text" value={prtForm.name} onChange={(e) => setPrtForm({ ...prtForm, name: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Tier">{(p) => <input {...p} type="text" value={prtForm.tier} onChange={(e) => setPrtForm({ ...prtForm, tier: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="City">{(p) => <input {...p} type="text" value={prtForm.city} onChange={(e) => setPrtForm({ ...prtForm, city: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="HR Contact">{(p) => <input {...p} type="text" value={prtForm.hrContact} onChange={(e) => setPrtForm({ ...prtForm, hrContact: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="HR Email">{(p) => <input {...p} type="email" value={prtForm.hrEmail} onChange={(e) => setPrtForm({ ...prtForm, hrEmail: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
