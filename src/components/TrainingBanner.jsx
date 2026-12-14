import { FlaskConical, ShieldAlert } from 'lucide-react';

export function TrainingBanner({ studentName, studentId, businessDate }) {
  return (
    <div
      role="note"
      className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50/90 px-4 py-2.5 text-amber-950"
    >
      <div className="flex items-center gap-2.5">
        <span className="p-1.5 rounded-md bg-amber-200/80 text-amber-900 shrink-0">
          <FlaskConical className="w-4 h-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-bold tracking-wide uppercase flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
            TRAINING SIMULATION ENVIRONMENT — NON-REAL TRANSACTIONS
          </p>
          <p className="text-[11px] text-amber-800">
            Independent Virtual Hotel Sandbox for <strong>{studentName}</strong> ({studentId}). All folios, KOTs, GST invoices &amp; night audits are educational simulations.
          </p>
        </div>
      </div>
      {businessDate && (
        <div className="text-xs font-semibold bg-white/80 border border-amber-200 rounded-md px-2.5 py-1 text-amber-900 shrink-0 self-start sm:self-center">
          Hotel Business Date: <span className="font-mono">{businessDate}</span>
        </div>
      )}
    </div>
  );
}
