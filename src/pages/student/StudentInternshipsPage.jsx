import { useState } from 'react';
import { Building2, Plus } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { formatCurrency, formatDate, todayISO } from '../../utils/formatters';

export function StudentInternshipsPage() {
  useDocumentTitle('My Industrial Internship');
  const student = useCurrentStudent();
  const { core } = useErpStore();
  const { showToast } = useToast();

  const [logText, setLogText] = useState('');
  const [logs, setLogs] = useState([
    { id: 'LOG-1', date: todayISO(), dept: 'Front Office & Concierge', summary: 'Assisted night shift check-ins, handled VIP welcome amenities and room key encoding.' },
  ]);

  if (!student || !core) return null;

  const internship = core.internships.find((i) => i.studentId === student.id) || core.internships[0];

  const handleAddLog = (e) => {
    e.preventDefault();
    if (!logText.trim()) return;
    setLogs((prev) => [{ id: `LOG-${prev.length + 1}`, date: todayISO(), dept: internship?.department || 'Hotel Rotation', summary: logText }, ...prev]);
    setLogText('');
    showToast('Added industrial training logbook entry.', 'success');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Industrial Training & Internship"
        subtitle="Track your partner hotel placement, stipend, mentor evaluation, and daily training logbook."
      />

      {internship && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-navy-900 text-gold-400">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-navy-900">{internship.partnerName}</h2>
                <p className="text-xs text-slate-500">Department: {internship.department} • Mentor: {internship.mentorName}</p>
              </div>
            </div>
            <StatusBadge status={internship.status} />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
            <div className="rounded-lg bg-slate-50 p-3"><p className="text-slate-500">Start Date</p><strong>{formatDate(internship.startDate)}</strong></div>
            <div className="rounded-lg bg-slate-50 p-3"><p className="text-slate-500">End Date</p><strong>{formatDate(internship.endDate)}</strong></div>
            <div className="rounded-lg bg-slate-50 p-3"><p className="text-slate-500">Monthly Stipend</p><strong className="text-emerald-700">{formatCurrency(internship.stipend)}</strong></div>
            <div className="rounded-lg bg-slate-50 p-3"><p className="text-slate-500">Mentor Rating</p><strong>{internship.rating} / 5.0</strong></div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form onSubmit={handleAddLog} className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h3 className="text-sm font-bold text-navy-900">Add Training Logbook Entry</h3>
          <textarea
            rows={4}
            required
            value={logText}
            onChange={(e) => setLogText(e.target.value)}
            placeholder="Describe tasks learned during today's hotel shift..."
            className="w-full rounded-lg border border-slate-300 p-3 text-xs"
          />
          <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">
            <Plus className="w-3.5 h-3.5" /> Save Log Entry
          </button>
        </form>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
            <h3 className="text-xs font-bold text-navy-900">Daily Training Logbook ({logs.length})</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {logs.map((l) => (
              <div key={l.id} className="px-4 py-3 text-xs space-y-1">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <strong className="text-navy-900">{l.dept}</strong>
                  <span>{formatDate(l.date)}</span>
                </div>
                <p className="text-slate-700">{l.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
