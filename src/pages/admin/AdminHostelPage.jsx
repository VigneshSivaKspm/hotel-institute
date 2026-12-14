import { useState } from 'react';
import { BedDouble, UserPlus } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { formatCurrency } from '../../utils/formatters';

export function AdminHostelPage() {
  useDocumentTitle('Hostel Management');
  const { core, allocateHostelBed, vacateHostelBed } = useErpStore();
  const { showToast } = useToast();

  const beds = core?.hostelBeds || [];
  const students = core?.students || [];
  const nonResidents = students.filter((s) => !s.hostelResident);

  const [allocBed, setAllocBed] = useState(null);
  const [selectedStudentId, setSelectedStudentId] = useState(nonResidents[0]?.id || '');
  const [messPlan, setMessPlan] = useState('Full Veg/Non-Veg Mess');

  const occupied = beds.filter((b) => b.status === 'Occupied').length;
  const vacant = beds.filter((b) => b.status === 'Vacant').length;

  const handleAllocate = (e) => {
    e.preventDefault();
    if (!allocBed || !selectedStudentId) return;
    allocateHostelBed({ bedId: allocBed.id, studentId: selectedStudentId, messPlan });
    showToast(`Allocated bed ${allocBed.bedCode} to student ${selectedStudentId}`, 'success');
    setAllocBed(null);
  };

  const columns = [
    { key: 'bedCode', label: 'Bed Code', sortable: true },
    { key: 'wing', label: 'Hostel Wing', sortable: true },
    { key: 'roomType', label: 'Room Type' },
    { key: 'studentName', label: 'Occupant', sortable: true, render: (r) => r.studentName ? <div><p className="font-semibold">{r.studentName}</p><p className="text-[11px] text-slate-500">{r.studentId}</p></div> : <span className="text-slate-400">Unassigned</span> },
    { key: 'messPlan', label: 'Mess Plan' },
    { key: 'annualFee', label: 'Annual Fee', type: 'number', align: 'right', render: (r) => formatCurrency(r.annualFee) },
    { key: 'status', label: 'Status', sortable: true, render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) =>
        r.status === 'Occupied' ? (
          <button
            type="button"
            onClick={() => {
              vacateHostelBed(r.id);
              showToast(`Vacated bed ${r.bedCode}`, 'info');
            }}
            className="rounded border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
          >
            Vacate
          </button>
        ) : r.status === 'Vacant' ? (
          <button
            type="button"
            onClick={() => {
              setAllocBed(r);
              setSelectedStudentId(nonResidents[0]?.id || '');
            }}
            className="inline-flex items-center gap-1 rounded bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-navy-800"
          >
            <UserPlus className="w-3 h-3" /> Allocate
          </button>
        ) : (
          <span className="text-[11px] text-slate-400">Maint.</span>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Campus Hostel Management"
        subtitle="Manage Boys & Girls hostel blocks, 100 student beds, mess plans, and real-time occupancy."
        badge={`${beds.length} Beds`}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Total Beds" value={beds.length} icon={BedDouble} accent="navy" />
        <StatCard label="Occupied Beds" value={occupied} icon={BedDouble} accent="blue" />
        <StatCard label="Vacant Available" value={vacant} icon={BedDouble} accent="emerald" />
        <StatCard label="Occupancy Rate" value={`${Math.round((occupied / Math.max(1, beds.length)) * 100)}%`} icon={BedDouble} accent="gold" />
      </div>

      <DataTable
        data={beds}
        columns={columns}
        caption="Hostel Room & Bed Roster"
        searchPlaceholder="Search bed code, wing, occupant..."
        filters={[
          { key: 'wing', label: 'Wings', options: ['Nanda Devi Boys Hostel', 'Cauvery Girls Hostel'] },
          { key: 'status', label: 'Status', options: ['Occupied', 'Vacant', 'Maintenance'] },
        ]}
        exportFileName="GrandElite_Hostel_Beds"
      />

      <ModalDialog
        open={Boolean(allocBed)}
        onClose={() => setAllocBed(null)}
        title={`Allocate Hostel Bed — ${allocBed?.bedCode}`}
        subtitle={`${allocBed?.wing} • ${allocBed?.roomType}`}
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setAllocBed(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="hostel-alloc-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Allocate Bed</button>
          </>
        }
      >
        <form id="hostel-alloc-form" onSubmit={handleAllocate} className="space-y-3">
          <FormField label="Select Student">
            {(p) => (
              <select {...p} value={selectedStudentId} onChange={(e) => setSelectedStudentId(e.target.value)} className={inputClass}>
                {nonResidents.slice(0, 80).map((s) => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}
              </select>
            )}
          </FormField>
          <FormField label="Mess Plan">
            {(p) => (
              <select {...p} value={messPlan} onChange={(e) => setMessPlan(e.target.value)} className={inputClass}>
                <option value="Full Veg/Non-Veg Mess">Full Veg/Non-Veg Mess</option>
                <option value="Pure Vegetarian Mess">Pure Vegetarian Mess</option>
              </select>
            )}
          </FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
