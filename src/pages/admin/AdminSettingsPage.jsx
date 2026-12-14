import { useRef, useState } from 'react';
import { Database, Download, RotateCcw, Save, Upload } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { FormField, inputClass } from '../../components/FormField';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { ACADEMIC_YEARS } from '../../utils/constants';

export function AdminSettingsPage() {
  useDocumentTitle('Settings & Backup');
  const { core, updateSettings, exportFullBackup, restoreFullBackup, resetToFactoryDemo } = useErpStore();
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    instituteName: core?.settings?.instituteName || '',
    shortName: core?.settings?.shortName || '',
    academicYear: core?.settings?.academicYear || '2025-26',
    gstin: core?.settings?.gstin || '',
    minAttendancePct: core?.settings?.minAttendancePct || 75,
    passingMarksPct: core?.settings?.passingMarksPct || 40,
    defaultLateFeePerDay: core?.settings?.defaultLateFeePerDay || 50,
  });

  const [resetOpen, setResetOpen] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings({
      ...form,
      minAttendancePct: Number(form.minAttendancePct),
      passingMarksPct: Number(form.passingMarksPct),
      defaultLateFeePerDay: Number(form.defaultLateFeePerDay),
    });
    showToast('Institute configuration saved persistently.', 'success');
  };

  const handleDownloadBackup = () => {
    const jsonStr = exportFullBackup();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `GrandElite_IHMCT_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Full ERP + Virtual Hotel backup exported as JSON.', 'success');
  };

  const handleRestoreFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await restoreFullBackup(parsed);
      showToast('Backup restored successfully into IndexedDB!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to restore backup file.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="System Settings, Backup & Restore"
        subtitle="Configure institute parameters and export/restore complete IndexedDB ERP & Virtual Hotel data."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form onSubmit={handleSave} className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="text-sm font-bold text-navy-900 border-b border-slate-100 pb-2">
            Institute Academic &amp; Financial Configuration
          </h2>
          <FormField label="Institute Legal Name" required>
            {(p) => <input {...p} type="text" value={form.instituteName} onChange={(e) => setForm({ ...form, instituteName: e.target.value })} className={inputClass} />}
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField label="Short Brand Name">
              {(p) => <input {...p} type="text" value={form.shortName} onChange={(e) => setForm({ ...form, shortName: e.target.value })} className={inputClass} />}
            </FormField>
            <FormField label="Default Academic Year">
              {(p) => (
                <select {...p} value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} className={inputClass}>
                  {ACADEMIC_YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              )}
            </FormField>
            <FormField label="Institute GSTIN">
              {(p) => <input {...p} type="text" value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} className={inputClass} />}
            </FormField>
            <FormField label="Min Attendance Threshold (%)">
              {(p) => <input {...p} type="number" min="50" max="95" value={form.minAttendancePct} onChange={(e) => setForm({ ...form, minAttendancePct: e.target.value })} className={inputClass} />}
            </FormField>
            <FormField label="Passing Marks (%)">
              {(p) => <input {...p} type="number" min="30" max="60" value={form.passingMarksPct} onChange={(e) => setForm({ ...form, passingMarksPct: e.target.value })} className={inputClass} />}
            </FormField>
            <FormField label="Default Late Fee / Day (₹)">
              {(p) => <input {...p} type="number" min="0" value={form.defaultLateFeePerDay} onChange={(e) => setForm({ ...form, defaultLateFeePerDay: e.target.value })} className={inputClass} />}
            </FormField>
          </div>
          <div className="pt-2">
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800">
              <Save className="w-3.5 h-3.5" /> Save Settings
            </button>
          </div>
        </form>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
            <Database className="w-4 h-4 text-navy-900" />
            <h2 className="text-sm font-bold text-navy-900">Persistent Storage &amp; Backup</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            All 500 students, 1,000 fee transactions, exam marks, and every student&apos;s independent Virtual Hotel sandbox are persisted locally in browser IndexedDB so page refreshes never lose data.
          </p>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-navy-800"
            >
              <Download className="w-4 h-4" /> Export Full JSON Backup
            </button>

            <input ref={fileInputRef} type="file" accept=".json,application/json" onChange={handleRestoreFile} className="hidden" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Upload className="w-4 h-4" /> Restore from JSON Backup
            </button>

            <div className="pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setResetOpen(true)}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                <RotateCcw className="w-4 h-4" /> Reset to Factory Demonstration Data
              </button>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset All Data to Factory Demo?"
        message="This will wipe your custom edits across all ERP portals and Virtual Hotel sandboxes and restore the initial 500-student demonstration dataset."
        confirmLabel="Reset Data"
        onConfirm={async () => {
          await resetToFactoryDemo();
          showToast('Restored factory demonstration dataset.', 'success');
        }}
      />
    </div>
  );
}
