import { useState } from 'react';
import { CheckCircle2, Clock, Flame, UtensilsCrossed } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useActiveSandbox } from '../../hooks/useActiveSandbox';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { TrainingBanner } from '../../components/TrainingBanner';
import { StatusBadge } from '../../components/StatusBadge';

const STATIONS = ['ALL', 'Hot Range', 'Tandoor', 'Cold Garde Manger', 'Bakery', 'Bar'];

export function TrainingKdsPage() {
  useDocumentTitle('KOT & Kitchen Display System');
  const { studentId, student, sandbox } = useActiveSandbox();
  const { hotelUpdateKotStatus } = useErpStore();
  const { showToast } = useToast();
  const [stationFilter, setStationFilter] = useState('ALL');

  if (!sandbox) return null;

  const kots = sandbox.kots.filter(
    (k) => stationFilter === 'ALL' || k.station === stationFilter || k.items.some((i) => i.station === stationFilter)
  );

  const advance = (kot, nextStatus) => {
    hotelUpdateKotStatus(studentId, kot.id, nextStatus);
    showToast(`${kot.id} bumped to "${nextStatus}"`, 'success');
  };

  return (
    <div className="space-y-5">
      <TrainingBanner studentName={student?.name || sandbox.studentName} studentId={studentId} businessDate={sandbox.businessDate} />

      <PageHeader
        title="Kitchen Order Tickets (KOT) & Kitchen Display System (KDS)"
        subtitle="Expedite orders by kitchen section, monitor ticket prep timers, and bump ready plates to F&B service."
        badge={`${sandbox.kots.filter((k) => k.status !== 'Served').length} Active KOTs`}
      />

      <div className="flex flex-wrap gap-2">
        {STATIONS.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStationFilter(st)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold border ${
              stationFilter === st ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {kots.map((kot) => {
          const mins = Math.max(1, Math.round((Date.now() - new Date(kot.createdAt).getTime()) / 60000));
          const headerTone =
            kot.status === 'Pending'
              ? 'bg-amber-600'
              : kot.status === 'Preparing'
              ? 'bg-blue-700'
              : kot.status === 'Ready'
              ? 'bg-emerald-700'
              : 'bg-slate-600';

          return (
            <div key={kot.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs flex flex-col justify-between">
              <div>
                <div className={`${headerTone} px-4 py-2.5 text-white flex items-center justify-between text-xs`}>
                  <div>
                    <strong className="font-mono text-sm">{kot.id}</strong>
                    <span className="ml-2 opacity-90">{kot.tableNumber}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono font-bold">
                    <Clock className="w-3.5 h-3.5" /> {mins}m
                  </span>
                </div>
                <div className="p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-navy-900">{kot.orderType} • Steward: {kot.steward}</span>
                    <StatusBadge status={kot.status} />
                  </div>
                  <ul className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
                    {kot.items.map((it, idx) => (
                      <li key={idx} className="py-1.5 flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-slate-900">{it.qty}× {it.name}</p>
                          {it.notes && <p className="text-[11px] text-amber-700 font-medium">Note: {it.notes}</p>}
                        </div>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 shrink-0">
                          {it.station}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5 flex items-center gap-2">
                {kot.status === 'Pending' && (
                  <button type="button" onClick={() => advance(kot, 'Preparing')} className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">
                    <Flame className="w-3.5 h-3.5" /> Start Firing
                  </button>
                )}
                {kot.status === 'Preparing' && (
                  <button type="button" onClick={() => advance(kot, 'Ready')} className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-600 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Mark Ready
                  </button>
                )}
                {kot.status === 'Ready' && (
                  <button type="button" onClick={() => advance(kot, 'Served')} className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-navy-900 py-1.5 text-xs font-semibold text-white hover:bg-navy-800">
                    <UtensilsCrossed className="w-3.5 h-3.5" /> Bump Served
                  </button>
                )}
                {kot.status === 'Served' && (
                  <span className="w-full text-center text-[11px] font-semibold text-slate-500">Completed &amp; Served</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
