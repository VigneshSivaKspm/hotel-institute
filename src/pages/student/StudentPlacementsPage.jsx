import { useErpStore } from '../../store/useErpStore';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { PartnerCard } from '../../modules/placements/PartnerCard';
import { formatCurrency, generateId, todayISO } from '../../utils/formatters';

export function StudentPlacementsPage() {
  useDocumentTitle('Campus Placements');
  const student = useCurrentStudent();
  const { core, addCollectionItem } = useErpStore();
  const { showToast } = useToast();

  if (!student || !core) return null;

  const myApplications = core.placements.filter((p) => p.studentId === student.id);
  const appliedPartnerIds = new Set(myApplications.map((a) => a.partnerId));

  const applyDrive = (partner) => {
    const id = generateId('PLC', core.placements, 3);
    addCollectionItem('placements', {
      id,
      studentId: student.id,
      studentName: student.name,
      courseName: student.courseName,
      partnerId: partner.id,
      partnerName: partner.name,
      roleTitle: 'Management Trainee / Hospitality Associate',
      packageAnnual: partner.avgPackage,
      interviewDate: todayISO(),
      status: 'Interview Scheduled',
    });
    showToast(`Applied to campus drive at ${partner.name}!`, 'success');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Campus Placement Drives & Offers"
        subtitle="Apply directly to luxury hotel recruitment drives and track interview shortlists."
      />

      {myApplications.length > 0 && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-900">Your Active Applications &amp; Offers</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {myApplications.map((app) => (
              <div key={app.id} className="rounded-lg bg-white border border-emerald-200 p-3 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-navy-900">{app.partnerName}</p>
                  <p className="text-slate-600">{app.roleTitle} • {formatCurrency(app.packageAnnual)}/yr</p>
                </div>
                <StatusBadge status={app.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {core.partners.slice(0, 12).map((prt) => (
          <PartnerCard key={prt.id} partner={prt} applied={appliedPartnerIds.has(prt.id)} onApply={applyDrive} />
        ))}
      </div>
    </div>
  );
}
