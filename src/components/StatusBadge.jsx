const VARIANT_STYLES = {
  // Positive / Active / Clean
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  published: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  issued: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  present: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  enrolled: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  evaluated: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  graded: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  operational: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'vacant clean': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  inspected: 'bg-teal-50 text-teal-700 border-teal-200',
  'offer accepted': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  settled: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  disbursed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  ready: 'bg-emerald-50 text-emerald-700 border-emerald-200',

  // Info / In Progress / Occupied / Confirmed
  'checked in': 'bg-blue-50 text-blue-700 border-blue-200',
  'occupied clean': 'bg-blue-50 text-blue-700 border-blue-200',
  occupied: 'bg-blue-50 text-blue-700 border-blue-200',
  confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  ongoing: 'bg-blue-50 text-blue-700 border-blue-200',
  scheduled: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  submitted: 'bg-blue-50 text-blue-700 border-blue-200',
  'in progress': 'bg-blue-50 text-blue-700 border-blue-200',
  preparing: 'bg-blue-50 text-blue-700 border-blue-200',
  pressing: 'bg-blue-50 text-blue-700 border-blue-200',
  'on duty': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'received (grn)': 'bg-emerald-50 text-emerald-700 border-emerald-200',

  // Warning / Pending / Dirty / Upcoming
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  'pending review': 'bg-amber-50 text-amber-800 border-amber-200',
  upcoming: 'bg-amber-50 text-amber-800 border-amber-200',
  partial: 'bg-amber-50 text-amber-800 border-amber-200',
  late: 'bg-amber-50 text-amber-800 border-amber-200',
  reserved: 'bg-amber-50 text-amber-800 border-amber-200',
  'vacant dirty': 'bg-amber-50 text-amber-800 border-amber-200',
  'occupied dirty': 'bg-orange-50 text-orange-800 border-orange-200',
  billing: 'bg-purple-50 text-purple-700 border-purple-200',
  'new enquiry': 'bg-sky-50 text-sky-700 border-sky-200',
  'counselling scheduled': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'application submitted': 'bg-blue-50 text-blue-700 border-blue-200',
  'document verification': 'bg-amber-50 text-amber-800 border-amber-200',

  // Danger / Overdue / Absent / Out of Order
  overdue: 'bg-red-50 text-red-700 border-red-200',
  absent: 'bg-red-50 text-red-700 border-red-200',
  fail: 'bg-red-50 text-red-700 border-red-200',
  lost: 'bg-red-50 text-red-700 border-red-200',
  revoked: 'bg-red-50 text-red-700 border-red-200',
  'out of order': 'bg-red-50 text-red-700 border-red-200',
  maintenance: 'bg-red-50 text-red-700 border-red-200',
  'all issued': 'bg-red-50 text-red-700 border-red-200',
  high: 'bg-red-50 text-red-700 border-red-200',
};

export function StatusBadge({ status, className = '' }) {
  const key = String(status || '').trim().toLowerCase();
  const style = VARIANT_STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${style} ${className}`}
    >
      {status || '—'}
    </span>
  );
}
