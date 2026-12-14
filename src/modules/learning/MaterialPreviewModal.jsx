import { FileText } from 'lucide-react';
import { ModalDialog } from '../../components/ModalDialog';

export function MaterialPreviewModal({ material, onClose }) {
  return (
    <ModalDialog
      open={Boolean(material)}
      onClose={onClose}
      title={material?.title || 'Study Material'}
      subtitle={material ? `${material.type} • ${material.facultyName} • ${material.fileSize}` : ''}
      size="lg"
    >
      {material && (
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600">
            <p>
              Course: <strong className="text-slate-900">{material.courseName}</strong>
            </p>
            <p>
              Subject: <strong className="text-slate-900">{material.subjectName}</strong>
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
            <div className="flex items-center gap-2 font-bold text-navy-900">
              <FileText className="w-4 h-4" aria-hidden="true" /> Module Briefing &amp; Key Takeaways
            </div>
            <p className="text-slate-700 leading-relaxed">{material.summary}</p>
          </div>
          <div className="rounded-xl border border-navy-100 bg-navy-50/40 p-4 space-y-1.5">
            <p className="font-bold text-navy-900">Hospitality Standard Checklist:</p>
            <ul className="list-disc pl-4 text-slate-700 space-y-1">
              <li>Follow NCHMCT &amp; ISO 22000 hygiene and guest service protocols.</li>
              <li>Cross-verify GST / costing formulas inside the Virtual Hotel Training Lab.</li>
              <li>Complete linked practical assessment scenario prior to end-semester viva.</li>
            </ul>
          </div>
        </div>
      )}
    </ModalDialog>
  );
}
