import { Award, Download } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { generateCertificatePDF } from '../../services/exportService';
import { formatDate } from '../../utils/formatters';

export function StudentCertificatesPage() {
  useDocumentTitle('My Certificates');
  const student = useCurrentStudent();
  const { core } = useErpStore();
  if (!student || !core) return null;

  const certs = core.certificates.filter((c) => c.studentId === student.id);
  const course = core.courses.find((c) => c.id === student.courseId);

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Verified Certificates"
        subtitle="Download high-resolution institute & practical training certificates with verification codes."
      />

      {certs.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No certificates issued yet for {student.name}. Complete practical modules and exams to earn certifications.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {certs.map((c) => (
            <div key={c.id} className="rounded-xl border border-gold-400/50 bg-white p-5 shadow-2xs space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-lg bg-navy-900 text-gold-400">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-navy-900">{c.title}</h2>
                    <p className="text-[11px] text-slate-500">{c.type} • {c.grade}</p>
                  </div>
                </div>
                <StatusBadge status={c.status} />
              </div>
              <div className="text-xs text-slate-600 flex items-center justify-between pt-2 border-t border-slate-100">
                <span>Code: <strong className="font-mono">{c.verificationCode}</strong></span>
                <span>Issued: {formatDate(c.issueDate)}</span>
              </div>
              <button
                type="button"
                onClick={() => generateCertificatePDF(c, student, course)}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
              >
                <Download className="w-3.5 h-3.5" /> Download PDF Certificate
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
