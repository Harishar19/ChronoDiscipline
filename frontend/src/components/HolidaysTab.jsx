import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { toDateStr, addDaysToDateStr, formatDate } from '../utils/chronoEngine';
import { DoubleBezel } from './DoubleBezel';
import { IconPlus, IconSun } from './Icons';
import { EmptyState, PillButton, ProgressBar, ScreenHero, SectionTitle } from './Ui';

export function HolidaysTab({ state, now, onDeclareHoliday }) {
  const todayStr = toDateStr(now);
  const [dateStr, setDateStr] = useState(() => addDaysToDateStr(todayStr, 2));
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const dateInputRef = useRef(null);

  useEffect(() => {
    if (!dateStr) setDateStr(addDaysToDateStr(todayStr, 2));
  }, [todayStr, dateStr]);

  const monthPrefix = todayStr.slice(0, 7);
  const usedThisMonth = state.holidays.filter((h) => h.dateStr.startsWith(monthPrefix)).length;
  const pct = Math.min(100, (usedThisMonth / 4) * 100);
  const focusDateInput = () => {
    dateInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    dateInputRef.current?.focus({ preventScroll: true });
  };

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
    <div className="space-y-5 sm:space-y-6">
      <ScreenHero
        eyebrow="Time to reset"
        title="Make room to rest,"
        accent="with intention."
        description="Plan time off and track your monthly quota."
        action={
          <PillButton type="button" onClick={focusDateInput}>
            <IconPlus className="h-4 w-4" />
            Plan a holiday
          </PillButton>
        }
        sticker="holidays"
        artClassName="overview-hero-art"
      />

      <DoubleBezel innerClassName="space-y-3 p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="section-title text-2xl">Monthly <em>quota.</em></h2>
          <span className={`text-sm font-bold tabular-nums ${usedThisMonth > 4 ? 'text-rose-700' : 'text-appleInk'}`}>
            {usedThisMonth} / 4 used
          </span>
        </div>
        <ProgressBar
          value={pct}
          fillClassName={usedThisMonth > 4 ? 'progress-fill--coral' : ''}
          className="h-3"
        />
        {usedThisMonth > 4 && (
          <p className="text-sm font-semibold text-rose-700">
            Over quota: additional holidays are marked and penalized by the existing rule.
          </p>
        )}
      </DoubleBezel>

      <div className="mx-auto w-full max-w-[720px]">
        <DoubleBezel innerClassName="space-y-5 p-5 sm:p-6">
          <SectionTitle title="Plan your" accent="next break." />
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-appleSub">
                Event / Holiday Date
              </label>
              <input
                ref={dateInputRef}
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
                Event name
              </label>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter event name..."
                className="w-full h-11 px-4 rounded-2xl bg-appleBg border border-black/[0.08] text-sm text-appleInk placeholder:text-appleSub/70 focus:outline-none focus:ring-2 focus:ring-appleAccent"
              />
            </div>

            <PillButton
              type="submit"
              disabled={submitting}
              className="w-full min-h-[46px] py-3 disabled:opacity-60 text-sm"
            >
              {submitting ? 'Scheduling...' : 'Schedule Holiday'}
            </PillButton>
          </form>
        </DoubleBezel>
      </div>

      <DoubleBezel delay={0.08} innerClassName="space-y-4 p-5 sm:p-6">
        <SectionTitle title="Days set aside," accent="for you." />

        {sorted.length === 0 ? (
          <EmptyState
            title="Nothing planned yet"
            message="Scheduled days off will appear here."
            actionLabel="Plan a holiday"
            onAction={focusDateInput}
            sticker="holidays"
          />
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
