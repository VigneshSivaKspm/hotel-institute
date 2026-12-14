import { useState } from 'react';
import { CheckCircle2, Sparkles, Wrench } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useActiveSandbox } from '../../hooks/useActiveSandbox';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { TrainingBanner } from '../../components/TrainingBanner';
import { StatusBadge } from '../../components/StatusBadge';

export function TrainingHousekeepingPage() {
  useDocumentTitle('Housekeeping Management');
  const { studentId, student, sandbox } = useActiveSandbox();
  const { hotelUpdateRoom } = useErpStore();
  const { showToast } = useToast();

  const [filterStatus, setFilterStatus] = useState('ALL');

  if (!sandbox) return null;

  const dirty = sandbox.rooms.filter((r) => r.status.includes('Dirty')).length;
  const clean = sandbox.rooms.filter((r) => r.status === 'Vacant Clean' || r.status === 'Inspected').length;
  const ooo = sandbox.rooms.filter((r) => r.status === 'Out of Order').length;

  const filtered = sandbox.rooms.filter((r) => filterStatus === 'ALL' || r.status === filterStatus);

  const setStatus = (room, nextStatus) => {
    hotelUpdateRoom(studentId, room.id, {
      status: nextStatus,
      linenChanged: nextStatus.includes('Clean') || nextStatus === 'Inspected',
    });
    showToast(`Room ${room.roomNumber} updated to ${nextStatus}`, 'success');
  };

  return (
    <div className="space-y-5">
      <TrainingBanner studentName={student?.name || sandbox.studentName} studentId={studentId} businessDate={sandbox.businessDate} />

      <PageHeader
        title="Housekeeping & Room Inspection Matrix"
        subtitle="Track linen changes, room attendant assignments, floor inspections, and out-of-order maintenance tickets."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Total Rooms" value={sandbox.rooms.length} icon={Sparkles} accent="navy" />
        <StatCard label="Dirty Rooms (Priority)" value={dirty} icon={Sparkles} accent="amber" />
        <StatCard label="Clean & Inspected" value={clean} icon={CheckCircle2} accent="emerald" />
        <StatCard label="Out of Order (Maint)" value={ooo} icon={Wrench} accent="rose" />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {['ALL', 'Vacant Dirty', 'Occupied Dirty', 'Vacant Clean', 'Occupied Clean', 'Inspected', 'Out of Order'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilterStatus(st)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold border ${
              filterStatus === st ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {filtered.map((r) => (
          <div key={r.id} className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs space-y-2 shadow-2xs">
            <div className="flex items-center justify-between">
              <strong className="text-sm font-bold text-navy-900">Room {r.roomNumber}</strong>
              <StatusBadge status={r.status} />
            </div>
            <p className="text-[11px] text-slate-500">{r.categoryName} • Attendant: <strong>{r.housekeeper}</strong></p>
            <div className="flex items-center gap-3 text-[11px]">
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={r.linenChanged}
                  onChange={(e) => hotelUpdateRoom(studentId, r.id, { linenChanged: e.target.checked })}
                  className="accent-navy-900"
                />
                Linen
              </label>
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={r.minibarChecked}
                  onChange={(e) => hotelUpdateRoom(studentId, r.id, { minibarChecked: e.target.checked })}
                  className="accent-navy-900"
                />
                Minibar
              </label>
            </div>
            <div className="flex flex-wrap gap-1 pt-1">
              <button
                type="button"
                onClick={() => setStatus(r, r.currentGuestName ? 'Occupied Clean' : 'Vacant Clean')}
                className="rounded bg-emerald-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-emerald-700"
              >
                Mark Clean
              </button>
              {!r.currentGuestName && (
                <button
                  type="button"
                  onClick={() => setStatus(r, 'Inspected')}
                  className="rounded bg-navy-900 px-2 py-1 text-[10px] font-semibold text-white hover:bg-navy-800"
                >
                  Inspect
                </button>
              )}
              <button
                type="button"
                onClick={() => setStatus(r, r.status === 'Out of Order' ? 'Vacant Dirty' : 'Out of Order')}
                className="rounded border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-700 hover:bg-slate-50"
              >
                {r.status === 'Out of Order' ? 'Clear OOO' : 'OOO'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
