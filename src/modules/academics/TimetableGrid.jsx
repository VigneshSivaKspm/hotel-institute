import { CalendarDays } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function TimetableGrid({ slots = [], showBatch = true }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {DAYS.map((day) => {
        const daySlots = slots.filter((s) => s.day === day);
        return (
          <div key={day} className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
            <div className="bg-navy-900 px-4 py-2.5 text-white flex items-center justify-between">
              <span className="text-xs font-bold flex items-center gap-1.5">
                <CalendarDays className="w-3.5 h-3.5 text-gold-400" aria-hidden="true" /> {day}
              </span>
              <span className="text-[11px] text-blue-200">{daySlots.length} Sessions</span>
            </div>
            <div className="p-3 space-y-2.5">
              {daySlots.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">No scheduled classes</p>
              ) : (
                daySlots.map((s) => (
                  <div key={s.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-navy-900">{s.time}</span>
                      {showBatch && (
                        <span className="rounded bg-gold-100 px-1.5 py-0.5 text-[10px] font-bold text-gold-600">
                          {s.batchId}
                        </span>
                      )}
                    </div>
                    <p className="font-semibold text-slate-900">{s.subject}</p>
                    <p className="text-[11px] text-slate-500">
                      {s.room} • {s.facultyName}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
