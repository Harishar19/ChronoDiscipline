import { motion } from 'framer-motion';
import {
  toDateStr,
  formatDate,
  addDaysToDateStr,
  timeToMins,
  formatMinsTo12H,
  getHabitStatusForDate,
  computeDisciplineStreak,
  getDayCompletionStats,
  getMissedHabitPenalties,
} from '../utils/chronoEngine';
import { DoubleBezel, ProgressRing } from './DoubleBezel';
import { CountUp, EmptyState, PillButton, ScreenHero, SectionTitle } from './Ui';
import { Sticker } from './Sticker';
import {
  IconCheck,
  IconClock,
  IconFlame,
  IconBolt,
  IconChevronLeft,
  IconChevronRight,
  IconPlus,
  IconSun,
  IconEdit,
  IconTrash,
} from './Icons';

export function OverviewTab({
  state,
  now,
  onOpenCheckin,
  onOpenCreateHabit,
  onOpenEditHabit,
  onDeleteHabit,
  onSelectCalDate,
  onChangeCalMonth,
}) {
  const todayStr = toDateStr(now);
  const yestStr = addDaysToDateStr(todayStr, -1);

  const yestStats = getDayCompletionStats(state, yestStr);
  const todayStats = getDayCompletionStats(state, todayStr);
  const delta = todayStats.pct - yestStats.pct;

  const disciplineStreak = computeDisciplineStreak(state);
  const missedHabitPenalties = getMissedHabitPenalties(state);
  const punishmentCount = missedHabitPenalties.length;
  const todayMissedPenalties = missedHabitPenalties.filter(
    (penalty) => penalty.dateStr === todayStr
  );
  const todayMissedHabitNames = todayMissedPenalties
    .map((penalty) => {
      const habitId = penalty.key.slice(`miss-habit-${todayStr}-`.length);
      return state.habits.find((habit) => habit.id === habitId)?.name;
    })
    .filter(Boolean);

  // Dynamic Priority Sorting matching v2 HTML
  const enrichedHabits = state.habits
    .map((h) => ({
      habit: h,
      status: getHabitStatusForDate(state, h, todayStr, now),
    }))
    .sort((a, b) => {
      if (a.status.sortRank !== b.status.sortRank) {
        return a.status.sortRank - b.status.sortRank;
      }
      return timeToMins(a.habit.startTime) - timeToMins(b.habit.startTime);
    });

  // Calendar calculation
  const baseMonth = new Date(now.getFullYear(), now.getMonth() + (state.calMonthOffset || 0), 1);
  const calYear = baseMonth.getFullYear();
  const calMonth = baseMonth.getMonth();
  const firstDayWeekday = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const selectedCalDate = state.selectedCalDate || todayStr;
  const selectedStats = getDayCompletionStats(state, selectedCalDate);
  const selectedHabits = state.habits.filter(
    (habit) => !habit.createdDateStr || habit.createdDateStr <= selectedCalDate
  );
  const selectedHoliday = state.holidays.find((h) => h.dateStr === selectedCalDate);

  return (
    <div className="space-y-5 sm:space-y-6">
      <ScreenHero
        eyebrow="Your daily rhythm"
        title="Small steps,"
        accent="real momentum."
        description="One focused session at a time."
        action={
          <PillButton type="button" onClick={onOpenCreateHabit}>
            <IconPlus className="h-4 w-4" />
            New habit
          </PillButton>
        }
        sticker="hero"
        artClassName="overview-hero-art"
      />

      <section className="deep-band space-y-3 p-4 sm:space-y-4 sm:p-6">
        <SectionTitle title="Your day," accent="at a glance." />
        <DoubleBezel hoverLift delay={0.02} innerClassName="flex items-center justify-between gap-4 p-4 sm:p-5">
          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-wider text-appleSub">Yesterday</div>
            <div className="font-display text-3xl font-extrabold tracking-tight text-appleInk tabular-nums">
              <CountUp value={yestStats.pct} suffix="%" />
            </div>
            <p className="mt-1 text-sm font-medium text-appleSub">
              {yestStats.isHoliday ? 'Declared Holiday' : `${yestStats.completed} / ${yestStats.total} done`}
            </p>
          </div>
          <ProgressRing
            pct={yestStats.pct}
            label="YEST"
            trackClass="text-white/20"
            strokeClass="text-white/80"
            labelClass="text-white"
          />
        </DoubleBezel>

        <DoubleBezel hoverLift delay={0.06} innerClassName="flex items-center justify-between gap-4 p-4 sm:p-5">
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-appleSub">Today</span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${delta >= 0 ? 'bg-emerald-900/30 text-emerald-700' : 'bg-rose-900/30 text-rose-700'}`}>
                {delta >= 0 ? `+${delta}%` : `${delta}%`}
              </span>
            </div>
            <div className="font-display text-3xl font-extrabold tracking-tight text-appleInk tabular-nums">
              <CountUp value={todayStats.pct} suffix="%" />
            </div>
            <p className="mt-1 text-sm font-medium text-appleSub">
              {todayStats.isHoliday ? 'Declared Holiday' : `${todayStats.completed} / ${todayStats.total} done`}
            </p>
          </div>
          <ProgressRing
            pct={todayStats.pct}
            label="LIVE"
            trackClass="text-white/20"
            strokeClass="text-emerald-300"
            labelClass="text-emerald-200"
          />
        </DoubleBezel>

        <DoubleBezel hoverLift delay={0.1} innerClassName="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-appleSub">Discipline streak</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-amber-300 tabular-nums">
                  <CountUp value={disciplineStreak} />
                </span>
                <span className="text-sm font-semibold text-appleSub">Completed</span>
              </div>
              <p className="mt-1 text-sm text-appleSub">Consistent daily execution</p>
            </div>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-300/15 text-amber-300">
              <IconFlame className="h-5 w-5" />
            </span>
          </div>
          <Sticker name="streak" className="mt-2 h-10 w-14" />
        </DoubleBezel>

        <DoubleBezel hoverLift delay={0.14} innerClassName="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-appleSub">Punishment streak</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-[#F26B5B] tabular-nums">
                  <CountUp value={punishmentCount} />
                </span>
                <span className="text-sm font-semibold text-appleSub">Penalties</span>
              </div>
              <p className="mt-1 text-sm text-appleSub" title={todayMissedHabitNames.join(', ')}>
                {todayMissedHabitNames.length > 0 ? todayMissedHabitNames.join(', ') : 'No incomplete habits today'}
              </p>
            </div>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-300/15 text-[#F26B5B]">
              <IconBolt className="h-5 w-5" />
            </span>
          </div>
          <Sticker name="penalties" className="mt-2 h-10 w-14" />
        </DoubleBezel>
      </section>

      <div className="space-y-5 sm:space-y-6">
        <DoubleBezel delay={0.12} innerClassName="space-y-4 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <SectionTitle title="Today's time-locked" accent="habits." />
              {todayStats.isHoliday && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 text-[11px] font-bold">
                  <IconSun className="w-3.5 h-3.5" />
                  Holiday
                </span>
              )}
            </div>
            {enrichedHabits.length > 0 && (
              <PillButton type="button" variant="outline" onClick={onOpenCreateHabit}>
                <IconPlus className="h-3.5 w-3.5" />
                Add habit
              </PillButton>
            )}
          </div>

          {enrichedHabits.length === 0 ? (
            <EmptyState
              title="Start with one small habit"
              message="Choose a daily time window, then check in after your session."
              actionLabel="Create a habit"
              onAction={onOpenCreateHabit}
            />
          ) : (
            <div className="space-y-3">
              {enrichedHabits.map(({ habit: h, status }) => {
                const start12 = formatMinsTo12H(timeToMins(h.startTime));
                const end12 = formatMinsTo12H(timeToMins(h.endTime));

                const isWindowActive = status.state === 'ACTIVE_WINDOW';
                const canCheckIn = isWindowActive;
                const isCompleted = status.state === 'COMPLETED';
                const isNotComplete = status.state === 'NOT_COMPLETE';
                const isHoliday = status.state === 'HOLIDAY';
                const hasMissedBefore = missedHabitPenalties.some((penalty) =>
                  penalty.key.endsWith(`-${h.id}`)
                );

                let cardStyle = 'bg-appleBg/65 border-black/[0.06]';
                if (canCheckIn) {
                  cardStyle = 'bg-emerald-50/80 border-emerald-400 active-window-beacon';
                } else if (isCompleted) {
                  cardStyle = 'bg-emerald-50/45 border-emerald-200/80';
                } else if (isNotComplete) {
                  cardStyle = 'bg-rose-50/55 border-rose-200/80';
                } else if (isHoliday) {
                  cardStyle = 'bg-sky-50/60 border-sky-200/80';
                }

                return (
                  <motion.div
                    layout
                    key={h.id}
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    className={`p-4 rounded-2xl border transition-colors ${cardStyle}`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="font-display font-extrabold text-base sm:text-lg text-appleInk break-words">
                          {h.name}
                        </div>
                        {h.requiresRevision === true && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 text-[10px] font-bold">
                            Revision enabled
                          </span>
                        )}
                        <div className="inline-flex items-center gap-1.5 text-xs text-appleSub font-medium tabular-nums">
                          <IconClock className="w-3.5 h-3.5 text-appleSub" />
                          <strong className="text-appleInk">
                            {start12} – {end12}
                          </strong>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                        {canCheckIn && (
                          <button
                            onClick={() => onOpenCheckin(h)}
                            className="pill-button pill-button--primary min-h-11 flex-1 text-xs sm:flex-initial sm:text-sm"
                          >
                            <span>Complete</span>
                            {status.remainingFormatted && (
                              <span className="px-2 py-0.5 rounded-full bg-black/20 font-mono text-xs tabular-nums">
                                {status.remainingFormatted}
                              </span>
                            )}
                          </button>
                        )}

                        {isCompleted && (
                          <span className="px-3.5 py-2 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold inline-flex items-center gap-1.5">
                            <IconCheck className="w-3.5 h-3.5" />
                            <span>Complete</span>
                          </span>
                        )}

                        {isNotComplete && (
                          <span className="px-3.5 py-2 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
                            Not Complete
                          </span>
                        )}

                        {isHoliday && (
                          <span className="px-3.5 py-2 rounded-full bg-sky-100 text-sky-800 text-xs font-bold">
                            Holiday
                          </span>
                        )}

                        {!canCheckIn && !isCompleted && !isNotComplete && !isHoliday && (
                          <span className="px-3 py-2 rounded-full bg-black/[0.05] text-appleSub text-xs font-bold">
                            {status.label}
                          </span>
                        )}

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => onOpenEditHabit(h, isNotComplete || hasMissedBefore)}
                            className="tactile-press flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-appleSub ring-1 ring-black/[0.06] hover:bg-black/[0.06] hover:text-appleInk"
                            title="Edit Habit"
                            aria-label={`Edit ${h.name}`}
                          >
                            <IconEdit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onDeleteHabit(h.id)}
                            className="tactile-press flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-appleSub ring-1 ring-black/[0.06] hover:bg-rose-100 hover:text-rose-600"
                            title="Delete Habit"
                            aria-label={`Delete ${h.name}`}
                          >
                            <IconTrash className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>

                  </motion.div>
                );
              })}
            </div>
          )}
        </DoubleBezel>

        <DoubleBezel delay={0.16} innerClassName="space-y-4 p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-extrabold tracking-tight text-appleInk sm:text-xl">
                  Consistency <em className="font-medium text-[#B07808]">Calendar</em>
                </h2>
                <Sticker name="calendar" className="h-8 w-8" />
              </div>
              <p className="text-xs font-semibold text-appleSub mt-0.5">
                {baseMonth.toLocaleDateString([], { month: 'long', year: 'numeric' })}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onChangeCalMonth(-1)}
                className="tactile-press flex h-11 w-11 items-center justify-center rounded-full bg-appleBg text-appleInk hover:bg-black/10"
                title="Previous Month"
                aria-label="Previous Month"
              >
                <IconChevronLeft />
              </button>
              <button
                onClick={() => onChangeCalMonth(1)}
                className="tactile-press flex h-11 w-11 items-center justify-center rounded-full bg-appleBg text-appleInk hover:bg-black/10"
                title="Next Month"
                aria-label="Next Month"
              >
                <IconChevronRight />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-appleSub tracking-wider">
            {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((wd) => (
              <div key={wd}>{wd}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDayWeekday }).map((_, idx) => (
              <div key={`pad-${idx}`} className="aspect-square sm:h-11 sm:aspect-auto" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const dStr = toDateStr(new Date(calYear, calMonth, day));
              const stats = getDayCompletionStats(state, dStr);
              const isSelected = selectedCalDate === dStr;
              const isToday = dStr === todayStr;

              let bgClass = 'bg-black/[0.045] text-appleSub';
              let subLabel = '—';

              if (dStr > todayStr && !stats.isHoliday) {
                bgClass = 'bg-black/[0.035] text-appleSub/60';
                subLabel = '—';
              } else if (stats.isHoliday) {
                bgClass = 'bg-sky-500 text-white';
                subLabel = 'HOL';
              } else if (stats.total === 0) {
                bgClass = 'bg-black/[0.045] text-appleSub';
                subLabel = '0%';
              } else if (stats.pct >= 80) {
                bgClass = 'bg-emerald-500 text-white';
                subLabel = `${stats.pct}%`;
              } else if (stats.pct >= 50) {
                bgClass = 'bg-amber-400 text-amber-950';
                subLabel = `${stats.pct}%`;
              } else {
                bgClass = 'bg-rose-500 text-white';
                subLabel = `${stats.pct}%`;
              }

              const ringClass = isSelected
                ? 'ring-2 ring-offset-2 ring-amber-400 ring-offset-white scale-[1.04]'
                : isToday
                ? 'ring-2 ring-amber-400'
                : '';

              return (
                <button
                  key={dStr}
                  onClick={() => onSelectCalDate(dStr)}
                  className={`tactile-press aspect-square min-h-11 min-w-0 sm:aspect-auto rounded-xl flex flex-col items-center justify-center p-1 tabular-nums ${bgClass} ${ringClass}`}
                >
                  <span className="text-[11px] sm:text-xs font-extrabold leading-none">{day}</span>
                  <span className="text-[8.5px] sm:text-[9px] font-bold opacity-90 mt-0.5 leading-none">
                    {subLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Date Inspector Drawer */}
          <div className="calendar-inspector space-y-2.5 rounded-2xl bg-appleInk p-4 text-white">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display font-bold text-sm tabular-nums">
                {formatDate(selectedCalDate)} {selectedCalDate === todayStr ? '(Today)' : ''}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-emerald-300 text-xs font-bold tabular-nums">
                {selectedHoliday
                  ? 'HOLIDAY'
                  : selectedCalDate > todayStr
                  ? '—'
                  : `${selectedStats.pct}%`}
              </span>
            </div>

            {selectedHoliday ? (
              <div className="text-xs text-sky-200 font-medium">{selectedHoliday.reason}</div>
            ) : selectedCalDate > todayStr ? (
              <div className="text-xs text-white/70">Scheduled date.</div>
            ) : selectedHabits.length === 0 ? (
              <EmptyState
                title="Nothing scheduled here"
                message="Add a habit to see its schedule and check-in status on your calendar."
                actionLabel="Add a habit"
                onAction={onOpenCreateHabit}
                className="py-2"
              />
            ) : (
              <div className="space-y-1.5">
                {selectedHabits.map((habit) => {
                  const isCompleted = state.checkins.some(
                    (checkin) =>
                      checkin.habitId === habit.id &&
                      checkin.dateStr === selectedCalDate
                  );
                  return (
                    <div
                      key={habit.id}
                      className={`p-2.5 rounded-xl bg-white/10 flex items-center gap-1.5 ${
                        isCompleted ? 'text-emerald-300' : 'text-white/80'
                      }`}
                    >
                      {isCompleted && <IconCheck className="w-3.5 h-3.5 shrink-0" />}
                      <span className="text-xs font-bold">{habit.name}</span>
                  </div>
                  );
                })}
              </div>
            )}
          </div>
        </DoubleBezel>
      </div>
    </div>
  );
}
