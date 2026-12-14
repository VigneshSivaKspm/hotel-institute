import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CreditCard, Utensils } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useActiveSandbox } from '../../hooks/useActiveSandbox';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { TrainingBanner } from '../../components/TrainingBanner';
import { StatusBadge } from '../../components/StatusBadge';
import { Tabs } from '../../components/Tabs';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';

const SERVICE_STEPS = [
  'Mise-en-place & Table Cover Inspected',
  'Guest Welcomed & Seated Within 30s',
  'Water Service & Menu Presented',
  'KOT Fired & Silver/Plated Service Completed',
  'Crumbing Down, Dessert & Check Presented',
];

export function TrainingTablesPage() {
  useDocumentTitle('Restaurant Tables & F&B Service');
  const { studentId, student, sandbox } = useActiveSandbox();
  const { hotelUpdateTable } = useErpStore();
  const { showToast } = useToast();

  const [tab, setTab] = useState('floor');
  const [editTable, setEditTable] = useState(null);
  const [serviceTable, setServiceTable] = useState(null);
  const [checkedSteps, setCheckedSteps] = useState({});

  if (!sandbox) return null;

  const occupied = sandbox.tables.filter((t) => t.status === 'Occupied' || t.status === 'Billing').length;

  return (
    <div className="space-y-5">
      <TrainingBanner studentName={student?.name || sandbox.studentName} studentId={studentId} businessDate={sandbox.businessDate} />

      <PageHeader
        title="Restaurant Table Management & F&B Service"
        subtitle="Manage 20 dining covers across Main Dining, Poolside Deck, Private Dining & Lounge Bar, plus F&B service sequence."
        badge={`${occupied}/20 Tables Active`}
        actions={
          <Link to="/training/pos" className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <CreditCard className="w-3.5 h-3.5" /> Open Restaurant POS
          </Link>
        }
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { key: 'floor', label: '20-Table Floor Plan', count: sandbox.tables.length, icon: Utensils },
          { key: 'fb-service', label: 'F&B Service Sequence Lab', icon: CheckCircle2 },
        ]}
      />

      {tab === 'floor' ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3.5">
          {sandbox.tables.map((t) => (
            <div key={t.id} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs flex flex-col justify-between gap-2 text-xs">
              <div className="flex items-start justify-between">
                <div>
                  <strong className="text-base font-bold text-navy-900">{t.tableNumber}</strong>
                  <p className="text-[11px] text-slate-500">{t.zone}</p>
                </div>
                <StatusBadge status={t.status} />
              </div>
              <div className="text-[11px] text-slate-600 space-y-0.5">
                <p>Capacity: <strong>{t.capacity} Pax</strong> ({t.guestsSeated} seated)</p>
                <p>Steward: <strong>{t.steward}</strong></p>
                <p className="text-navy-700 font-medium truncate">{t.serviceStep}</p>
              </div>
              <div className="flex items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setEditTable(t)}
                  className="flex-1 rounded border border-slate-200 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Manage
                </button>
                <button
                  type="button"
                  onClick={() => setServiceTable(t)}
                  className="flex-1 rounded bg-navy-900 py-1 text-[11px] font-semibold text-white hover:bg-navy-800"
                >
                  Service Log
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="text-sm font-bold text-navy-900">Fine-Dining F&amp;B Service Sequence Practice</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sandbox.tables.slice(0, 6).map((t) => (
              <div key={t.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <strong className="text-navy-900">{t.tableNumber} — {t.zone}</strong>
                  <StatusBadge status={t.status} />
                </div>
                <p className="text-slate-600">Current Stage: <strong>{t.serviceStep}</strong></p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {SERVICE_STEPS.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        hotelUpdateTable(studentId, t.id, { serviceStep: st, status: 'Occupied' });
                        showToast(`${t.tableNumber}: Logged "${st}"`, 'success');
                      }}
                      className={`rounded px-2 py-1 text-[10px] font-semibold border ${
                        t.serviceStep === st ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {st.split('&')[0]}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ModalDialog
        open={Boolean(editTable)}
        onClose={() => setEditTable(null)}
        title={`Manage Table ${editTable?.tableNumber}`}
        size="sm"
      >
        {editTable && (
          <div className="space-y-3 text-xs">
            <FormField label="Table Status">
              {(p) => (
                <select
                  {...p}
                  value={editTable.status}
                  onChange={(e) => {
                    const status = e.target.value;
                    hotelUpdateTable(studentId, editTable.id, { status, guestsSeated: status === 'Available' ? 0 : editTable.guestsSeated || 2 });
                    setEditTable({ ...editTable, status });
                    showToast(`Table ${editTable.tableNumber} set to ${status}`, 'info');
                  }}
                  className={inputClass}
                >
                  {['Available', 'Occupied', 'Reserved', 'Billing', 'Cleaning'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              )}
            </FormField>
            <FormField label="Steward Assignment">
              {(p) => (
                <input
                  {...p}
                  type="text"
                  value={editTable.steward}
                  onChange={(e) => {
                    hotelUpdateTable(studentId, editTable.id, { steward: e.target.value });
                    setEditTable({ ...editTable, steward: e.target.value });
                  }}
                  className={inputClass}
                />
              )}
            </FormField>
          </div>
        )}
      </ModalDialog>

      <ModalDialog
        open={Boolean(serviceTable)}
        onClose={() => setServiceTable(null)}
        title={`F&B Service Sequence — ${serviceTable?.tableNumber}`}
        size="md"
      >
        {serviceTable && (
          <div className="space-y-2.5 text-xs">
            {SERVICE_STEPS.map((step, i) => {
              const key = `${serviceTable.id}-${i}`;
              return (
                <label key={key} className="flex items-center gap-2.5 rounded-lg border border-slate-200 p-3 cursor-pointer hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={Boolean(checkedSteps[key])}
                    onChange={(e) => {
                      setCheckedSteps((p) => ({ ...p, [key]: e.target.checked }));
                      if (e.target.checked) {
                        hotelUpdateTable(studentId, serviceTable.id, { serviceStep: step });
                      }
                    }}
                    className="h-4 w-4 accent-navy-900"
                  />
                  <span className="font-medium text-slate-800">{step}</span>
                </label>
              );
            })}
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
