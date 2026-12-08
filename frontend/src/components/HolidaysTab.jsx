import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toDateStr, addDaysToDateStr, formatDate } from '../utils/chronoEngine';
import { DoubleBezel } from './DoubleBezel';
import { IconSun } from './Icons';

export function HolidaysTab({ state, now, onDeclareHoliday }) {
  const todayStr = toDateStr(now);
  const [dateStr, setDateStr] = useState(() => addDaysToDateStr(todayStr, 2));
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!dateStr) setDateStr(addDaysToDateStr(todayStr, 2));
  }, [todayStr, dateStr]);

  const monthPrefix = todayStr.slice(0, 7);
  const usedThisMonth = state.holidays.filter((h) => h.dateStr.startsWith(monthPrefix)).length;
  const pct = Math.min(100, (usedThisMonth / 4) * 100);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!dateStr || !reason.trim() || submitting) return;
    setSubmitting(true);
    try {
      const ok = await onDeclareHoliday({ dateStr, reason: reason.trim() });
      if (ok) setReason('');
    } finally {
      setSubmitting(false);
    }
  };

  const sorted = [...state.holidays].sort((a, b) => b.dateStr.localeCompare(a.dateStr));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
      {/* Left 5 Cols: Declare Holiday Form */}
      <DoubleBezel className="lg:col-span-5" innerClassName="p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="font-display font-extrabold text-xl tracking-tight text-appleInk">
            Declare Planned Holiday
          </h2>
        </div>

        {/* Monthly Allowance Meter */}
        <div className="p-4 rounded-2xl bg-sky-50/75 border border-sky-200/70 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-sky-900">Monthly Holiday Quota</span>
            <span className="text-sky-700 tabular-nums">{usedThisMonth} / 4 Used</span>
          </div>
          <div className="w-full h-2 bg-sky-200/70 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className={`h-full rounded-full ${
                usedThisMonth > 4 ? 'bg-rose-500' : 'bg-appleAccent'
              }`}
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-appleSub">
              Event / Holiday Date
            </label>
            <input
              type="date"
              required
              lang="en-GB"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="w-full h-11 px-4 rounded-2xl bg-appleBg border border-black/[0.08] text-sm font-semibold text-appleInk focus:outline-none focus:ring-2 focus:ring-appleAccent"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-appleSub">
              Reason (Function / Event)
            </label>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter event or reason..."
              className="w-full h-11 px-4 rounded-2xl bg-appleBg border border-black/[0.08] text-sm text-appleInk placeholder:text-appleSub/70 focus:outline-none focus:ring-2 focus:ring-appleAccent"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="tactile-press w-full min-h-[46px] py-3 rounded-full bg-appleAccent hover:bg-appleAccentHover disabled:opacity-60 text-white text-sm font-bold shadow-[0_8px_20px_-6px_rgba(0,113,227,0.45)]"
          >
            {submitting ? 'Scheduling...' : 'Schedule Holiday'}
          </button>
        </form>
      </DoubleBezel>

      {/* Right 7 Cols: Declared Holidays Log */}
      <DoubleBezel delay={0.08} className="lg:col-span-7" innerClassName="p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-appleInk">
            Declared Holidays
          </h3>
        </div>

        {sorted.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-appleBg text-sm text-appleSub">
            No holidays scheduled.
          </div>
        ) : (
          <div className="space-y-3">
            {sorted.map((h, i) => (
              <motion.div
                key={h.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
                className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                  h.exceededCap
                    ? 'bg-rose-50/60 border-rose-200/80'
                    : 'bg-sky-50/55 border-sky-200/80'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 font-display font-bold text-sm text-appleInk tabular-nums">
                      <IconSun className="w-4 h-4 text-sky-600" />
                      {formatDate(h.dateStr)}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        h.exceededCap
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-sky-100 text-sky-800'
                      }`}
                    >
                      {h.exceededCap ? 'Extra Holiday' : 'Scheduled'}
                    </span>
                  </div>
                  <p className="text-xs text-appleSub mt-1 font-medium">{h.reason}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </DoubleBezel>
    </div>
  );
}
