import { useState } from 'react';
import { Download, Printer, Save } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { FormField, inputClass } from '../../components/FormField';
import { generateResumePDF } from '../../services/exportService';

export function StudentResumePage() {
  useDocumentTitle('Hospitality Resume Builder');
  const student = useCurrentStudent();
  const { core, saveStudentResume } = useErpStore();
  const { showToast } = useToast();

  const saved = student ? core?.studentResumes?.[student.id] : null;
  const internship = student ? core?.internships?.find((i) => i.studentId === student.id) : null;
  const certs = student ? core?.certificates?.filter((c) => c.studentId === student.id) : [];

  const [resume, setResume] = useState(
    saved || {
      fullName: student?.name || '',
      headline: `Hospitality Management Scholar • ${student?.courseName || ''}`,
      email: student?.email || '',
      phone: student?.phone || '',
      location: `${student?.city || 'Mumbai'}, India`,
      summary: `Motivated hospitality trainee with ${student?.cgpa || '8.8'} CGPA and ${student?.practicalScoreAvg || 90}% practical score in Virtual PMS Front Office, Restaurant POS, GST Folio Billing, Recipe Costing, and Night Audit.`,
      education: `${student?.courseName || ''} — Grand Elite Institute of Hotel Management & Catering Technology (CGPA: ${student?.cgpa || '8.8'})`,
      skills: (student?.skillBadges || []).join(', ') + ', Hotel PMS, Kitchen Display Systems, USALI Accounting, Guest Recovery (LEARN)',
      experienceText: internship
        ? `${internship.department} Trainee at ${internship.partnerName} (${internship.startDate} to ${internship.endDate})`
        : 'Completed 50-Room Virtual Hotel Operations & Training Kitchen Modules',
      certificationsText: certs.map((c) => `${c.title} (${c.grade})`).join('\n') || 'HACCP Food Safety & Virtual Hotel PMS Mastery',
    }
  );

  if (!student) return null;

  const handleSave = (e) => {
    e.preventDefault();
    saveStudentResume(student.id, resume);
    showToast('Saved resume draft persistently.', 'success');
  };

  const handleDownloadPdf = () => {
    generateResumePDF({
      ...resume,
      experience: resume.experienceText.split('\n').filter(Boolean),
      certifications: resume.certificationsText.split('\n').filter(Boolean),
    });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Hospitality Resume Builder"
        subtitle="Auto-populated from your ERP grades, Skill Passport, Virtual Hotel labs, and Industrial Internship."
        actions={
          <>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"><Printer className="w-3.5 h-3.5" /> Print</button>
            <button type="button" onClick={handleDownloadPdf} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white"><Download className="w-3.5 h-3.5" /> Download PDF CV</button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form onSubmit={handleSave} className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 space-y-3.5 no-print">
          <h2 className="text-sm font-bold text-navy-900">Edit Resume Sections</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Full Name">{(p) => <input {...p} type="text" value={resume.fullName} onChange={(e) => setResume({ ...resume, fullName: e.target.value })} className={inputClass} />}</FormField>
            <FormField label="Location">{(p) => <input {...p} type="text" value={resume.location} onChange={(e) => setResume({ ...resume, location: e.target.value })} className={inputClass} />}</FormField>
            <FormField label="Email">{(p) => <input {...p} type="email" value={resume.email} onChange={(e) => setResume({ ...resume, email: e.target.value })} className={inputClass} />}</FormField>
            <FormField label="Phone">{(p) => <input {...p} type="tel" value={resume.phone} onChange={(e) => setResume({ ...resume, phone: e.target.value })} className={inputClass} />}</FormField>
          </div>
          <FormField label="Headline">{(p) => <input {...p} type="text" value={resume.headline} onChange={(e) => setResume({ ...resume, headline: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Professional Summary">{(p) => <textarea {...p} rows={3} value={resume.summary} onChange={(e) => setResume({ ...resume, summary: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Education">{(p) => <input {...p} type="text" value={resume.education} onChange={(e) => setResume({ ...resume, education: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Industrial Experience & Virtual Lab">{(p) => <textarea {...p} rows={2} value={resume.experienceText} onChange={(e) => setResume({ ...resume, experienceText: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Skills">{(p) => <textarea {...p} rows={2} value={resume.skills} onChange={(e) => setResume({ ...resume, skills: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Certifications (one per line)">{(p) => <textarea {...p} rows={2} value={resume.certificationsText} onChange={(e) => setResume({ ...resume, certificationsText: e.target.value })} className={inputClass} />}</FormField>
          <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">
            <Save className="w-3.5 h-3.5" /> Save Resume Draft
          </button>
        </form>

        {/* Live CV Preview */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <div className="bg-navy-900 px-6 py-5 text-white">
            <h2 className="text-lg font-extrabold">{resume.fullName}</h2>
            <p className="text-xs font-semibold text-gold-400 mt-0.5">{resume.headline}</p>
            <p className="text-[11px] text-blue-100 mt-1.5">{resume.email} • {resume.phone} • {resume.location}</p>
          </div>
          <div className="p-6 space-y-4 text-xs">
            <div>
              <h3 className="font-bold text-navy-900 border-b border-gold-400 pb-1 mb-1.5 uppercase tracking-wider text-[11px]">Professional Summary</h3>
              <p className="text-slate-700 leading-relaxed">{resume.summary}</p>
            </div>
            <div>
              <h3 className="font-bold text-navy-900 border-b border-gold-400 pb-1 mb-1.5 uppercase tracking-wider text-[11px]">Education</h3>
              <p className="text-slate-700">{resume.education}</p>
            </div>
            <div>
              <h3 className="font-bold text-navy-900 border-b border-gold-400 pb-1 mb-1.5 uppercase tracking-wider text-[11px]">Hospitality Internship &amp; Training</h3>
              <p className="text-slate-700 whitespace-pre-line">{resume.experienceText}</p>
            </div>
            <div>
              <h3 className="font-bold text-navy-900 border-b border-gold-400 pb-1 mb-1.5 uppercase tracking-wider text-[11px]">Hospitality &amp; PMS Skills</h3>
              <p className="text-slate-700">{resume.skills}</p>
            </div>
            <div>
              <h3 className="font-bold text-navy-900 border-b border-gold-400 pb-1 mb-1.5 uppercase tracking-wider text-[11px]">Certifications</h3>
              <p className="text-slate-700 whitespace-pre-line">{resume.certificationsText}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
