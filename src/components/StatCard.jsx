export function StatCard({ label, value, subValue, icon: Icon, accent = 'navy', trend }) {
  const accentMap = {
    navy: 'border-l-navy-900 bg-navy-50/40 text-navy-900',
    blue: 'border-l-blue-600 bg-blue-50/40 text-blue-700',
    gold: 'border-l-gold-500 bg-gold-50/60 text-gold-600',
    emerald: 'border-l-emerald-600 bg-emerald-50/40 text-emerald-700',
    amber: 'border-l-amber-500 bg-amber-50/40 text-amber-700',
    rose: 'border-l-rose-600 bg-rose-50/40 text-rose-700',
  };

  const iconBgMap = {
    navy: 'bg-navy-900 text-white',
    blue: 'bg-blue-600 text-white',
    gold: 'bg-gold-500 text-white',
    emerald: 'bg-emerald-600 text-white',
    amber: 'bg-amber-500 text-white',
    rose: 'bg-rose-600 text-white',
  };

  return (
    <div
      className={`rounded-lg border border-slate-200 border-l-4 bg-white px-4 py-3 shadow-2xs transition-colors hover:border-slate-300 ${
        accentMap[accent]?.split(' ')[0] || 'border-l-navy-900'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate">
            {label}
          </p>
          <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums truncate">
            {value}
          </p>
          {(subValue || trend) && (
            <p className="mt-1 text-xs text-slate-500 truncate">
              {trend && <span className="font-semibold text-slate-700 mr-1">{trend}</span>}
              {subValue}
            </p>
          )}
        </div>
        {Icon && (
          <div className={`p-2 rounded-lg shrink-0 ${iconBgMap[accent] || iconBgMap.navy}`}>
            <Icon className="w-4 h-4" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
}
