import { BadgeCheck, Building2, Send } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export function PartnerCard({ partner, applied = false, onApply }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs flex flex-col justify-between gap-3">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-navy-900 shrink-0" aria-hidden="true" />
            <h3 className="text-sm font-bold text-navy-900">{partner.name}</h3>
          </div>
          <span className="rounded bg-gold-50 px-2 py-0.5 text-[10px] font-bold text-gold-600 shrink-0">
            {partner.tier}
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          {partner.city} • {partner.openPositions} Positions Open
        </p>
        <p className="text-xs font-semibold text-emerald-700 mt-2">
          Avg CTC: {formatCurrency(partner.avgPackage)} / annum
        </p>
      </div>
      {onApply && (
        <button
          type="button"
          disabled={applied}
          onClick={() => onApply(partner)}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold ${
            applied
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
              : 'bg-navy-900 text-white hover:bg-navy-800'
          }`}
        >
          {applied ? (
            <>
              <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" /> Applied
            </>
          ) : (
            <>
              <Send className="w-3.5 h-3.5" aria-hidden="true" /> Apply for Drive
            </>
          )}
        </button>
      )}
    </div>
  );
}
