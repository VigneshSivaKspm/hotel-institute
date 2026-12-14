import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BedDouble, BookOpen, Edit2, Hotel, IdCard, Megaphone, Printer, Save } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function StudentProfilePage() {
  useDocumentTitle('Student Personal Profile');
  const student = useCurrentStudent();
  const { core, updateCollectionItem } = useErpStore();
  const { showToast } = useToast();

  const [editing, setEditing] = useState(false);
  const [phone, setPhone] = useState(student?.phone || '');
  const [city, setCity] = useState(student?.city || '');

  if (!student || !core) return null;

  const bed = core.hostelBeds.find((b) => b.studentId === student.id);
  const announcements = core.announcements.filter(
    (a) => a.targetBatch === 'All Batches' || a.targetBatch === student.batchId
  );

  const handleSave = (e) => {
    e.preventDefault();
    updateCollectionItem('students', student.id, { phone, city });
    setEditing(false);
    showToast('Updated personal contact details.', 'success');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Student Personal Profile"
        subtitle={`${student.courseName} • Batch ${student.batchCode} • Roll No: ${student.rollNo}`}
        badge={student.id}
        actions={
          <>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700">
              <Printer className="w-3.5 h-3.5" /> Print ID Card
            </button>
            <Link to="/training/overview" className="inline-flex items-center gap-1.5 rounded-lg bg-gold-500 px-3.5 py-2 text-xs font-bold text-navy-950 hover:bg-gold-400 shadow-xs">
              <Hotel className="w-4 h-4" /> Launch Virtual Hotel Lab
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Attendance" value={`${student.attendancePct}%`} subValue="Min required: 75%" icon={IdCard} accent="emerald" />
        <StatCard label="Current CGPA" value={student.cgpa} subValue="Academic Standing" icon={Award} accent="navy" />
        <StatCard label="Virtual Hotel Score" value={`${student.practicalScoreAvg}%`} subValue="Independent PMS Lab" icon={Hotel} accent="gold" />
        <StatCard label="Fee Balance Due" value={formatCurrency(student.pendingFee)} subValue={`Paid: ${formatCurrency(student.paidFee)}`} icon={BookOpen} accent={student.pendingFee > 0 ? 'amber' : 'emerald'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Profile Card */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-start justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-navy-900 text-gold-400 font-display text-lg font-extrabold">
                {student.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
              </div>
              <div>
                <h2 className="text-base font-bold text-navy-900">{student.name}</h2>
                <p className="text-xs text-slate-500">{student.email}</p>
                <div className="mt-1 flex items-center gap-2">
                  <StatusBadge status={student.status} />
                  <span className="text-[11px] font-semibold text-navy-700">Sem {student.semester}</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setPhone(student.phone);
                setCity(student.city);
                setEditing((v) => !v);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Edit2 className="w-3.5 h-3.5" /> {editing ? 'Cancel' : 'Edit Contact'}
            </button>
          </div>

          {editing ? (
            <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">City</label>
                <input type="text" value={city} onChange={(e) => setCity(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
              </div>
              <div className="sm:col-span-2">
                <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">
                  <Save className="w-3.5 h-3.5" /> Save Changes
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <p><span className="text-slate-500">Roll Number:</span> <strong className="font-mono">{student.rollNo}</strong></p>
              <p><span className="text-slate-500">Phone:</span> <strong>{student.phone}</strong></p>
              <p><span className="text-slate-500">Date of Birth:</span> <strong>{formatDate(student.dob)}</strong></p>
              <p><span className="text-slate-500">City:</span> <strong>{student.city}</strong></p>
              <p><span className="text-slate-500">Guardian:</span> <strong>{student.guardianName}</strong></p>
              <p><span className="text-slate-500">Guardian Phone:</span> <strong>{student.guardianPhone}</strong></p>
              <p><span className="text-slate-500">Admission Date:</span> <strong>{formatDate(student.admissionDate)}</strong></p>
              <p className="flex items-center gap-1.5"><BedDouble className="w-3.5 h-3.5 text-slate-400" /> <span className="text-slate-500">Hostel:</span> <strong>{bed ? `${bed.wing} (${bed.bedCode})` : 'Day Scholar'}</strong></p>
            </div>
          )}
        </div>

        {/* Notices & Quick Launch */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-gold-400/50 bg-gradient-to-br from-navy-900 to-navy-800 p-5 text-white space-y-3">
            <div className="flex items-center gap-2 text-gold-400 text-xs font-bold uppercase tracking-wider">
              <Hotel className="w-4 h-4" /> Independent Virtual Hotel Environment
            </div>
            <h3 className="text-base font-bold">Grand Elite Training Hotel (50 Rooms • 20 Tables)</h3>
            <p className="text-xs text-blue-100 leading-relaxed">
              Practice Reservations, Front Office Check-In/Out, GST Slabs, Restaurant POS, KDS, Recipe Costing, Housekeeping, Laundry, Purchase GRN, Night Audit &amp; Guest Relations in your own isolated sandbox.
            </p>
            <Link
              to="/training/overview"
              className="inline-flex items-center gap-2 rounded-lg bg-gold-500 px-4 py-2 text-xs font-bold text-navy-950 hover:bg-gold-400 transition-colors"
            >
              Open Virtual Hotel Training
            </Link>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-gold-600" />
              <h3 className="text-xs font-bold text-navy-900">Campus Announcements</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {announcements.map((a) => (
                <div key={a.id} className="px-4 py-3 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-slate-900">{a.title}</strong>
                    <StatusBadge status={a.priority} />
                  </div>
                  <p className="text-slate-600">{a.message}</p>
                  <p className="text-[10px] text-slate-400">{a.postedBy} • {formatDate(a.date)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
