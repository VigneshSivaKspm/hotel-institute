import { useState } from 'react';
import { Megaphone, Plus, Trash2 } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { formatDate, generateId, todayISO } from '../../utils/formatters';

export function FacultyAnnouncementsPage() {
  useDocumentTitle('Announcements');
  const { core, mutateCore, deleteCollectionItem } = useErpStore();
  const { user } = useAuth();
  const { showToast } = useToast();

  const announcements = core?.announcements || [];
  const batches = core?.batches || [];
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    targetBatch: 'All Batches',
    priority: 'Medium',
    message: '',
  });

  const handlePublish = (e) => {
    e.preventDefault();
    const id = generateId('ANN', announcements, 2);
    mutateCore((c) => ({
      ...c,
      announcements: [
        { id, ...form, postedBy: user?.name || 'Faculty', date: todayISO() },
        ...c.announcements,
      ],
      notifications: [
        { id: `NTF-${Date.now()}`, title: `Announcement: ${form.title}`, role: 'student', time: 'Just now', read: false },
        ...c.notifications,
      ],
    }));
    showToast(`Published announcement "${form.title}"`, 'success');
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Batch Announcements & Circulars"
        subtitle="Broadcast practical lab notices, exam briefings, and placement alerts to student portals."
        actions={
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Post Announcement
          </button>
        }
      />

      <div className="space-y-3">
        {announcements.map((a) => (
          <div key={a.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <Megaphone className="w-4 h-4 text-gold-600" />
                <h2 className="text-sm font-bold text-navy-900">{a.title}</h2>
                <StatusBadge status={a.priority} />
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">{a.targetBatch}</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{a.message}</p>
              <p className="text-[11px] text-slate-400">Posted by {a.postedBy} • {formatDate(a.date)}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                deleteCollectionItem('announcements', a.id);
                showToast('Announcement deleted', 'info');
              }}
              className="p-1.5 rounded hover:bg-red-50 text-red-600 shrink-0"
              aria-label={`Delete ${a.title}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <ModalDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Post New Announcement"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="ann-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Broadcast</button>
          </>
        }
      >
        <form id="ann-form" onSubmit={handlePublish} className="space-y-3">
          <FormField label="Headline" required>{(p) => <input {...p} type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} />}</FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Target Audience">
              {(p) => (
                <select {...p} value={form.targetBatch} onChange={(e) => setForm({ ...form, targetBatch: e.target.value })} className={inputClass}>
                  <option value="All Batches">All Batches</option>
                  {batches.map((b) => <option key={b.id} value={b.id}>{b.code}</option>)}
                </select>
              )}
            </FormField>
            <FormField label="Priority">
              {(p) => (
                <select {...p} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className={inputClass}>
                  <option value="Normal">Normal</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              )}
            </FormField>
          </div>
          <FormField label="Message" required>{(p) => <textarea {...p} rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>
    </div>
  );
}
