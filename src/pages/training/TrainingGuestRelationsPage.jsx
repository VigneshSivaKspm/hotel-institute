import { useState } from 'react';
import { CheckCircle2, Headphones, Mail, MessageSquareWarning, Plus, Send } from 'lucide-react';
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
import { formatCurrency } from '../../utils/formatters';

const COMM_TEMPLATES = [
  {
    channel: 'Guest Pre-Arrival Welcome Email',
    subject: 'Warm Welcome to Grand Elite Training Hotel — Confirming Your Stay',
    body: 'Dear Guest, We look forward to welcoming you. Your room preferences and airport transfer have been confirmed by our Front Office team.',
  },
  {
    channel: 'Complaint Apology & Recovery Letter',
    subject: 'Sincere Apologies & Service Recovery Credit — Duty Manager',
    body: 'Dear Guest, Thank you for bringing this concern to our immediate attention. As a gesture of goodwill, we have arranged complimentary lounge hospitality and resolved the engineering issue.',
  },
  {
    channel: 'Shift Handover Logbook Entry',
    subject: 'Front Office Afternoon-to-Night Shift Handover Briefing',
    body: 'All VIP arrivals checked in smoothly. Pending room folios verified. Housekeeping requested for urgent turn-down service on Floor 4.',
  },
];

export function TrainingGuestRelationsPage() {
  useDocumentTitle('Guest Complaints & Hospitality Communication');
  const { studentId, student, sandbox } = useActiveSandbox();
  const { hotelSaveComplaint, hotelAddCommunication } = useErpStore();
  const { showToast } = useToast();

  const [tab, setTab] = useState('complaints');
  const [resolveTarget, setResolveTarget] = useState(null);
  const [learnForm, setLearnForm] = useState({ listen: '', empathize: '', apologize: '', react: '', notify: '', compensationAmount: 0 });

  const [newCmpOpen, setNewCmpOpen] = useState(false);
  const [newCmp, setNewCmp] = useState({ roomNumber: '201', guestName: 'Guest', category: 'Housekeeping', severity: 'Medium', description: '' });

  const [commForm, setCommForm] = useState({
    channel: COMM_TEMPLATES[0].channel,
    recipient: 'Elena Rostova (RM 201)',
    subject: COMM_TEMPLATES[0].subject,
    body: COMM_TEMPLATES[0].body,
  });

  if (!sandbox) return null;

  const openResolve = (cmp) => {
    setResolveTarget(cmp);
    setLearnForm({
      listen: cmp.learnNotes?.listen || '',
      empathize: cmp.learnNotes?.empathize || '',
      apologize: cmp.learnNotes?.apologize || '',
      react: cmp.learnNotes?.react || '',
      notify: cmp.learnNotes?.notify || '',
      compensationAmount: cmp.compensationAmount || 0,
    });
  };

  const handleSaveLearn = (e) => {
    e.preventDefault();
    hotelSaveComplaint(studentId, {
      id: resolveTarget.id,
      status: 'Resolved',
      compensationAmount: Number(learnForm.compensationAmount || 0),
      learnNotes: {
        listen: learnForm.listen,
        empathize: learnForm.empathize,
        apologize: learnForm.apologize,
        react: learnForm.react,
        notify: learnForm.notify,
      },
    });
    showToast(`Resolved complaint ${resolveTarget.id} using LEARN framework.`, 'success');
    setResolveTarget(null);
  };

  const handleAddCmp = (e) => {
    e.preventDefault();
    hotelSaveComplaint(studentId, {
      ...newCmp,
      status: 'In Progress',
      learnNotes: { listen: newCmp.description, empathize: '', apologize: '', react: '', notify: '' },
      compensationAmount: 0,
    });
    showToast('Logged new guest complaint ticket.', 'info');
    setNewCmpOpen(false);
  };

  const handleSendComm = (e) => {
    e.preventDefault();
    hotelAddCommunication(studentId, {
      ...commForm,
      senderRole: 'Front Office Trainee',
      toneScore: 95,
    });
    showToast('Hospitality correspondence logged & dispatched (Simulation).', 'success');
  };

  return (
    <div className="space-y-5">
      <TrainingBanner studentName={student?.name || sandbox.studentName} studentId={studentId} businessDate={sandbox.businessDate} />

      <PageHeader
        title="Guest Complaint Handling & Hospitality Communication"
        subtitle="Practice LEARN service recovery workflows and professional hospitality correspondence & shift briefings."
        actions={
          <button type="button" onClick={() => setNewCmpOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Log Guest Complaint
          </button>
        }
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { key: 'complaints', label: 'Guest Complaint Handling (LEARN)', count: sandbox.complaints.length, icon: MessageSquareWarning },
          { key: 'communication', label: 'Hospitality Communication Lab', count: sandbox.communications.length, icon: Mail },
        ]}
      />

      {tab === 'complaints' ? (
        <div className="space-y-3">
          {sandbox.complaints.map((c) => (
            <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2.5 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="font-mono text-navy-900">{c.id}</strong>
                    <span className="font-bold text-slate-900">Room {c.roomNumber} — {c.guestName}</span>
                    <StatusBadge status={c.severity} />
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="text-slate-700 mt-1">{c.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => openResolve(c)}
                  className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 shrink-0"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> {c.status === 'Resolved' ? 'View LEARN Log' : 'Resolve via LEARN'}
                </button>
              </div>
              {c.compensationAmount > 0 && (
                <p className="text-[11px] font-semibold text-emerald-700">
                  Service Recovery Goodwill Waived: {formatCurrency(c.compensationAmount)}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleSendComm} className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-navy-900">Compose Guest Correspondence / Shift Memo</h2>
              <div className="flex gap-1">
                {COMM_TEMPLATES.map((tpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCommForm((p) => ({ ...p, channel: tpl.channel, subject: tpl.subject, body: tpl.body }))}
                    className="rounded border border-slate-200 px-2 py-1 text-[10px] font-semibold text-navy-900 hover:bg-slate-50"
                  >
                    Template {idx + 1}
                  </button>
                ))}
              </div>
            </div>
            <FormField label="Channel / Purpose">{(p) => <input {...p} type="text" value={commForm.channel} onChange={(e) => setCommForm({ ...commForm, channel: e.target.value })} className={inputClass} />}</FormField>
            <FormField label="Recipient">{(p) => <input {...p} type="text" required value={commForm.recipient} onChange={(e) => setCommForm({ ...commForm, recipient: e.target.value })} className={inputClass} />}</FormField>
            <FormField label="Subject">{(p) => <input {...p} type="text" required value={commForm.subject} onChange={(e) => setCommForm({ ...commForm, subject: e.target.value })} className={inputClass} />}</FormField>
            <FormField label="Message Body">{(p) => <textarea {...p} rows={4} required value={commForm.body} onChange={(e) => setCommForm({ ...commForm, body: e.target.value })} className={inputClass} />}</FormField>
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800">
              <Send className="w-3.5 h-3.5" /> Log &amp; Send Communication
            </button>
          </form>

          <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
              <h2 className="text-xs font-bold text-navy-900">Hospitality Communication Log ({sandbox.communications.length})</h2>
            </div>
            <div className="divide-y divide-slate-100 max-h-[460px] overflow-y-auto">
              {sandbox.communications.map((cm) => (
                <div key={cm.id} className="p-4 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-navy-900">{cm.subject}</span>
                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">Tone {cm.toneScore}%</span>
                  </div>
                  <p className="text-[11px] text-slate-500">{cm.channel} → {cm.recipient}</p>
                  <p className="text-slate-700 leading-relaxed">{cm.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ModalDialog
        open={Boolean(resolveTarget)}
        onClose={() => setResolveTarget(null)}
        title={`LEARN Service Recovery — ${resolveTarget?.id}`}
        subtitle={`Room ${resolveTarget?.roomNumber} • ${resolveTarget?.guestName}`}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setResolveTarget(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="learn-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Save &amp; Mark Resolved</button>
          </>
        }
      >
        <form id="learn-form" onSubmit={handleSaveLearn} className="space-y-2.5">
          <FormField label="L — Listen (Document guest's exact issue)" required>{(p) => <input {...p} type="text" value={learnForm.listen} onChange={(e) => setLearnForm({ ...learnForm, listen: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="E — Empathize (Acknowledge feeling)" required>{(p) => <input {...p} type="text" value={learnForm.empathize} onChange={(e) => setLearnForm({ ...learnForm, empathize: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="A — Apologize (Sincere ownership)" required>{(p) => <input {...p} type="text" value={learnForm.apologize} onChange={(e) => setLearnForm({ ...learnForm, apologize: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="R — React & Resolve (Action taken)" required>{(p) => <input {...p} type="text" value={learnForm.react} onChange={(e) => setLearnForm({ ...learnForm, react: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="N — Notify & Follow-Up" required>{(p) => <input {...p} type="text" value={learnForm.notify} onChange={(e) => setLearnForm({ ...learnForm, notify: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Goodwill Recovery Credit (₹)">{(p) => <input {...p} type="number" min="0" value={learnForm.compensationAmount} onChange={(e) => setLearnForm({ ...learnForm, compensationAmount: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>

      <ModalDialog
        open={newCmpOpen}
        onClose={() => setNewCmpOpen(false)}
        title="Log Guest Complaint Ticket"
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setNewCmpOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="new-cmp-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Log Ticket</button>
          </>
        }
      >
        <form id="new-cmp-form" onSubmit={handleAddCmp} className="space-y-3">
          <FormField label="Room Number">{(p) => <input {...p} type="text" required value={newCmp.roomNumber} onChange={(e) => setNewCmp({ ...newCmp, roomNumber: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Guest Name">{(p) => <input {...p} type="text" required value={newCmp.guestName} onChange={(e) => setNewCmp({ ...newCmp, guestName: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Severity">{(p) => <select {...p} value={newCmp.severity} onChange={(e) => setNewCmp({ ...newCmp, severity: e.target.value })} className={inputClass}><option value="Low">Low</option><option value="Medium">Medium</option><option value="High">High</option></select>}</FormField>
          <FormField label="Complaint Details" required>{(p) => <textarea {...p} rows={3} value={newCmp.description} onChange={(e) => setNewCmp({ ...newCmp, description: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
