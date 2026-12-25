import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  toDateStr,
  addDaysToDateStr,
  getDayCompletionStats,
  getRangeAveragePct,
  formatDate,
} from '../utils/chronoEngine';
import { DoubleBezel } from './DoubleBezel';
import { EmptyState, PillButton, ProgressBar, ScreenHero, SectionTitle } from './Ui';
import { IconPlus } from './Icons';

function DeltaBadge({ delta }) {
  const positive = delta >= 0;
  return (
    <span
      className={`px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums ${
        positive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'
      }`}
    >
      {positive ? `+${delta}%` : `${delta}%`}
    </span>
  );
}

function HabitLearningSection({ title, checkins, habits, tone, emptyMessage, onOpenCreateHabit }) {
  const [expandedHabitId, setExpandedHabitId] = useState(null);
  const groups = habits
    .map((habit) => ({
      habit,
      entries: checkins
        .filter((checkin) => checkin.habitId === habit.id)
        .sort(
          (a, b) =>
            b.dateStr.localeCompare(a.dateStr) ||
            (b.completedAt || '').localeCompare(a.completedAt || '')
        ),
    }))
    .filter((group) => group.entries.length > 0);
  const colors =
    tone === 'sky'
      ? {
          badge: 'bg-sky-50 text-sky-800',
          selected: 'bg-sky-50/80 ring-sky-200',
          icon: 'text-sky-700',
        }
      : {
          badge: 'bg-emerald-50 text-emerald-800',
          selected: 'bg-emerald-50/80 ring-emerald-200',
          icon: 'text-emerald-700',
        };

  return (
    <DoubleBezel innerClassName="p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="section-title text-2xl">{title}</h3>
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums ${colors.badge}`}>
          {checkins.length}
        </span>
      </div>
      {groups.length === 0 ? (
        <EmptyState
          title="No topics logged yet"
          message={emptyMessage}
          actionLabel="Create a habit"
          onAction={onOpenCreateHabit}
        />
      ) : (
        <div className="space-y-2">
          {groups.map(({ habit, entries }, index) => {
            const expanded = expandedHabitId === habit.id;
            return (
              <motion.div
                key={habit.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.04 }}
                className="rounded-2xl bg-appleBg/70 ring-1 ring-black/[0.05] overflow-hidden"
              >
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setExpandedHabitId(expanded ? null : habit.id)}
                  aria-expanded={expanded}
                  className={`w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors ${
                    expanded ? colors.selected : 'hover:bg-white/70'
                  }`}
                >
                  <span className="font-display font-bold text-sm text-appleInk">
                    {habit.name}
                  </span>
                  <span className="flex items-center gap-2 shrink-0">
                    <span className="px-2 py-0.5 rounded-full bg-white text-appleSub text-[11px] font-bold tabular-nums">
                      {entries.length} {entries.length === 1 ? 'session' : 'sessions'}
                    </span>
                    <span className={`text-xs font-bold ${colors.icon}`}>
                      {expanded ? 'Hide' : 'View'}
                    </span>
                  </span>
                </motion.button>

                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-3 pb-3 space-y-2">
                        {entries.map((entry) => (
                          <motion.div
                            key={entry.id}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-3.5 rounded-xl bg-white/90 ring-1 ring-black/[0.04] space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-appleSub">
                                {formatDate(entry.dateStr)}
                              </span>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-appleAccent">
                                Concept
                              </span>
                            </div>
                            <p className="font-display font-bold text-sm text-appleInk">
                              {entry.whatLearned}
                            </p>
                            {(entry.detailsList || []).length > 0 && (
                              <div className="pt-1 space-y-1">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-appleSub">
                                  Questions / details
                                </span>
                                {entry.detailsList.map((detail, detailIndex) => (
                                  <div
                                    key={`${entry.id}-${detailIndex}`}
                                    className="flex gap-2 text-xs leading-relaxed text-appleSub"
                                  >
                                    <span className="font-bold text-appleInk tabular-nums">
                                      {detailIndex + 1}.
                                    </span>
                                    <span>{detail}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}
    </DoubleBezel>
  );
}

export function ProgressTab({ state, now, onOpenCreateHabit }) {
  const todayStr = toDateStr(now);
  const yestStr = addDaysToDateStr(todayStr, -1);
  const activeHabitIds = new Set(state.habits.map((habit) => habit.id));
  const activeCheckins = state.checkins.filter((checkin) =>
    activeHabitIds.has(checkin.habitId)
  );
  const activeState = { ...state, checkins: activeCheckins };

  const todayPct = getDayCompletionStats(activeState, todayStr).pct;
  const yestPct = getDayCompletionStats(activeState, yestStr).pct;
  const dayDelta = todayPct - yestPct;

  const thisWeekPct = getRangeAveragePct(activeState, todayStr, 7);
  const lastWeekPct = getRangeAveragePct(activeState, addDaysToDateStr(todayStr, -7), 7);
  const weekDelta = thisWeekPct - lastWeekPct;

  const monthPrefix = todayStr.slice(0, 7);
  const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthPrefix = toDateStr(prevMonthDate).slice(0, 7);

  const getMonthAvg = (prefix) => {
    const daysInPrefix = [
      ...new Set([
        ...activeCheckins.filter((c) => c.dateStr.startsWith(prefix)).map((c) => c.dateStr),
        ...state.holidays.filter((h) => h.dateStr.startsWith(prefix)).map((h) => h.dateStr),
        ...(prefix === monthPrefix ? [todayStr] : []),
      ]),
    ];
    if (daysInPrefix.length === 0) return 0;
    const total = daysInPrefix.reduce(
      (acc, d) => acc + getDayCompletionStats(activeState, d).pct,
      0
    );
    return Math.round(total / daysInPrefix.length);
  };

  const thisMonthPct = getMonthAvg(monthPrefix);
  const lastMonthPct = getMonthAvg(prevMonthPrefix);
  const monthDelta = thisMonthPct - lastMonthPct;

  const comparisons = [
    {
      title: 'Today vs. Yesterday',
      currentLabel: 'Today',
      priorLabel: 'Yesterday',
      currentVal: todayPct,
      priorVal: yestPct,
      delta: dayDelta,
      verdict:
        dayDelta >= 0
          ? `Up ${dayDelta}% from yesterday.`
          : `Down ${Math.abs(dayDelta)}% from yesterday.`,
    },
    {
      title: 'This Week vs. Last Week',
      currentLabel: 'Last 7 Days',
      priorLabel: 'Prior 7 Days',
      currentVal: thisWeekPct,
      priorVal: lastWeekPct,
      delta: weekDelta,
      verdict:
        weekDelta >= 0
          ? `Up ${weekDelta}% from the prior 7 days.`
          : `Down ${Math.abs(weekDelta)}% from the prior 7 days.`,
    },
    {
      title: 'This Month vs. Last Month',
      currentLabel: 'Current Month',
      priorLabel: 'Previous Month',
      currentVal: thisMonthPct,
      priorVal: lastMonthPct,
      delta: monthDelta,
      verdict:
        monthDelta >= 0
          ? `Up ${monthDelta}% from last month.`
          : `Down ${Math.abs(monthDelta)}% from last month.`,
    },
  ];

  // Weekly & Monthly Learned Topics (Topic Names Only)
  const weekStartStr = addDaysToDateStr(todayStr, -6);
  const weekCheckins = activeCheckins.filter(
    (checkin) => checkin.dateStr >= weekStartStr && checkin.dateStr <= todayStr
  );
  const monthCheckins = activeCheckins.filter((checkin) =>
    checkin.dateStr.startsWith(monthPrefix)
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      <ScreenHero
        eyebrow="Live deltas"
        title="See the story,"
        accent="in your progress."
        description="A clear view of recent consistency."
        action={
          <PillButton type="button" onClick={onOpenCreateHabit}>
            <IconPlus className="h-4 w-4" />
            New habit
          </PillButton>
        }
        sticker="progress-hero"
        artClassName="progress-hero-art"
      />

      <section className="space-y-4">
        <SectionTitle title="Compare your rhythm," accent="day by day." />
        <div className="space-y-3">
          {comparisons.map((comp, i) => (
            <motion.div
              key={comp.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              <DoubleBezel innerClassName="space-y-4 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-appleInk">{comp.title}</h3>
                  <DeltaBadge delta={comp.delta} />
                </div>
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-sm font-semibold text-appleSub">{comp.currentLabel}</span>
                      <span className="font-display text-2xl font-extrabold text-appleInk tabular-nums">{comp.currentVal}%</span>
                    </div>
                    <ProgressBar value={comp.currentVal} className="h-2.5" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-sm font-semibold text-appleSub">{comp.priorLabel}</span>
                      <span className="font-display text-xl font-bold text-appleSub tabular-nums">{comp.priorVal}%</span>
                    </div>
                    <ProgressBar
                      value={comp.priorVal}
                      fillClassName="progress-fill--secondary"
                      className="h-2"
                    />
                  </div>
                </div>
                <p className="text-sm font-medium leading-relaxed text-appleSub">{comp.verdict}</p>
              </DoubleBezel>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Habit-by-Habit Improvement Breakdown */}
      <DoubleBezel delay={0.08} innerClassName="space-y-4 p-5 sm:p-6">
        <SectionTitle title="Habit progress," accent="in context." />

        {state.habits.length === 0 ? (
          <EmptyState
            title="No habits to compare"
            message="Add a habit to see its recent and prior 7-day execution."
            actionLabel="Create a habit"
            onAction={onOpenCreateHabit}
          />
        ) : (
          <div className="space-y-3">
            {state.habits.map((h, i) => {
              let recentHits = 0;
              let priorHits = 0;
              for (let offset = 0; offset < 7; offset++) {
                const dRecent = addDaysToDateStr(todayStr, -offset);
                if (
                  activeCheckins.some((c) => c.habitId === h.id && c.dateStr === dRecent) ||
                  state.holidays.some((hol) => hol.dateStr === dRecent)
                ) {
                  recentHits++;
                }
                const dPrior = addDaysToDateStr(todayStr, -(offset + 7));
                if (
                  activeCheckins.some((c) => c.habitId === h.id && c.dateStr === dPrior) ||
                  state.holidays.some((hol) => hol.dateStr === dPrior)
                ) {
                  priorHits++;
                }
              }
              const recentPct = Math.round((recentHits / 7) * 100);
              const priorPct = Math.round((priorHits / 7) * 100);
              const diff = recentPct - priorPct;
              const improving = diff >= 0;

              return (
                <motion.div
                  key={h.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.38, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className="glass-card glass-card--static space-y-3 rounded-2xl p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-display font-bold text-base sm:text-lg text-appleInk">
                        {h.name}
                      </h4>
                      <span className="text-xs text-appleSub font-medium tabular-nums">
                        {h.startTime} – {h.endTime}
                      </span>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
                        improving
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {improving ? `Improving (+${diff}%)` : `Not Improving (${diff}%)`}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
                    <span className="text-appleInk">Recent 7d: {recentPct}%</span>
                    <span className="text-appleSub">Prior 7d: {priorPct}%</span>
                  </div>

                  <ProgressBar value={recentPct} />
                </motion.div>
              );
            })}
          </div>
        )}
      </DoubleBezel>

      {/* Weekly & Monthly Learning by Habit */}
      <div className="space-y-5">
        <HabitLearningSection
          title="Topics Learned This Week"
          checkins={weekCheckins}
          habits={state.habits}
          tone="sky"
          emptyMessage="No topics learned this week yet."
          onOpenCreateHabit={onOpenCreateHabit}
        />
        <HabitLearningSection
          title="Topics Learned This Month"
          checkins={monthCheckins}
          habits={state.habits}
          tone="emerald"
          emptyMessage="No topics learned this month yet."
          onOpenCreateHabit={onOpenCreateHabit}
        />
      </div>
    </div>
  );
}
