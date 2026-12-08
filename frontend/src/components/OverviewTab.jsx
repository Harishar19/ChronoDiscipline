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
      {/* ==================== HERO KPI BENTO STRIP (2x2 on Mobile, 4-col on Desktop) ==================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Yesterday's Score */}
        <DoubleBezel
          hoverLift
          delay={0.02}
          innerClassName="p-3.5 sm:p-5 h-full flex items-center justify-between gap-2"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-appleSub">
                Yesterday
              </span>
            </div>
            <div className="font-display font-extrabold text-2xl sm:text-3xl text-appleInk tabular-nums tracking-tight">
              {yestStats.pct}%
            </div>
            <p className="text-[11px] sm:text-xs text-appleSub mt-1 font-medium leading-snug break-words">
              {yestStats.isHoliday
                ? 'Declared Holiday'
                : `${yestStats.completed} of ${yestStats.total} habits completed`}
            </p>
          </div>
          <ProgressRing
            pct={yestStats.pct}
            label="YEST"
            strokeClass="text-appleInk/75"
            labelClass="text-appleInk"
          />
        </DoubleBezel>

        {/* Card 2: Today's Live Execution */}
        <DoubleBezel
          hoverLift
          delay={0.06}
          innerClassName="p-3.5 sm:p-5 h-full flex items-center justify-between gap-2"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-appleSub">
                Today
              </span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                  delta >= 0
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                {delta >= 0 ? `+${delta}%` : `${delta}%`}
              </span>
            </div>
            <div className="font-display font-extrabold text-2xl sm:text-3xl text-appleInk tabular-nums tracking-tight">
              {todayStats.pct}%
            </div>
            <p className="text-[11px] sm:text-xs text-appleSub mt-1 font-medium leading-snug break-words">
              {todayStats.isHoliday
                ? 'Declared Holiday'
                : `${todayStats.completed} of ${todayStats.total} completed`}
            </p>
          </div>
          <ProgressRing
            pct={todayStats.pct}
            label="LIVE"
            strokeClass="text-emerald-600"
            labelClass="text-emerald-700"
          />
        </DoubleBezel>

        {/* Card 3: Discipline Streak */}
        <DoubleBezel
          hoverLift
          delay={0.1}
          outerTint="bg-emerald-900/[0.04] ring-1 ring-emerald-900/[0.06]"
          innerBg="bg-gradient-to-br from-emerald-50/90 via-white to-white"
          innerClassName="p-3.5 sm:p-5 h-full flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
              Discipline Streak
            </span>
            <span className="w-7 h-7 rounded-full bg-emerald-100/80 text-emerald-700 flex items-center justify-center">
              <IconFlame className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-1">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display font-extrabold text-2xl sm:text-3xl text-emerald-800 tabular-nums">
                {disciplineStreak}
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-emerald-700/80">
                Completed
              </span>
            </div>
            <p className="text-[11px] text-emerald-800/75 mt-1 font-medium leading-snug break-words">
              Consistent daily execution
            </p>
          </div>
        </DoubleBezel>

        {/* Card 4: Punishment Streak */}
        <DoubleBezel
          hoverLift
          delay={0.14}
          outerTint="bg-rose-900/[0.04] ring-1 ring-rose-900/[0.06]"
          innerBg="bg-gradient-to-br from-rose-50/90 via-white to-white"
          innerClassName="p-3.5 sm:p-5 h-full flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-800">
              Punishment Streak
            </span>
            <span className="w-7 h-7 rounded-full bg-rose-100/80 text-rose-700 flex items-center justify-center">
              <IconBolt className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-1">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display font-extrabold text-2xl sm:text-3xl text-rose-700 tabular-nums">
                {punishmentCount}
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-rose-700/80">
                Penalties
              </span>
            </div>
            <p
              className="text-[11px] text-rose-800/75 mt-1 font-medium leading-snug break-words"
              title={todayMissedHabitNames.join(', ')}
            >
              {todayMissedHabitNames.length > 0
                ? todayMissedHabitNames.join(', ')
                : 'No incomplete habits today'}
            </p>
          </div>
        </DoubleBezel>
      </div>

      {/* ==================== MAIN 2-COLUMN WORKSPACE ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Left 7 Cols: Today's Time-Locked Habits */}
        <DoubleBezel delay={0.12} className="lg:col-span-7" innerClassName="p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-appleInk">
                Today’s Time-Locked Habits
              </h2>
              {todayStats.isHoliday && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 text-[11px] font-bold">
                  <IconSun className="w-3.5 h-3.5" />
                  Holiday
                </span>
              )}
            </div>
            <button
              onClick={onOpenCreateHabit}
              className="tactile-press px-3.5 py-2 rounded-full bg-appleAccent hover:bg-appleAccentHover text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
            >
              <IconPlus className="w-3.5 h-3.5" />
              <span>Add Habit</span>
            </button>
          </div>

          {enrichedHabits.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-black/15 bg-appleBg/50 text-center space-y-2.5">
              <p className="font-display font-bold text-base text-appleInk">
                No habits added yet
              </p>
              <p className="text-xs text-appleSub max-w-xs mx-auto">
                Click &ldquo;+ Add Habit&rdquo; to schedule your first daily time-boxed session.
              </p>
            </div>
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
                            className="tactile-press flex-1 sm:flex-initial min-h-[40px] px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-[0_8px_20px_-6px_rgba(5,150,105,0.5)] flex items-center justify-center gap-2"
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
                            className="tactile-press w-9 h-9 rounded-full bg-white/90 ring-1 ring-black/[0.06] hover:bg-black/[0.06] text-appleSub hover:text-appleInk flex items-center justify-center"
                            title="Edit Habit"
                            aria-label={`Edit ${h.name}`}
                          >
                            <IconEdit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onDeleteHabit(h.id)}
                            className="tactile-press w-9 h-9 rounded-full bg-white/90 ring-1 ring-black/[0.06] hover:bg-rose-100 text-appleSub hover:text-rose-600 flex items-center justify-center"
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

        {/* Right 5 Cols: Consistency Calendar Heatmap & Day Inspector */}
        <DoubleBezel delay={0.16} className="lg:col-span-5" innerClassName="p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-appleInk">
                Consistency Calendar
              </h2>
              <p className="text-xs font-semibold text-appleSub mt-0.5">
                {baseMonth.toLocaleDateString([], { month: 'long', year: 'numeric' })}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onChangeCalMonth(-1)}
                className="tactile-press w-9 h-9 rounded-full bg-appleBg hover:bg-black/10 text-appleInk flex items-center justify-center"
                title="Previous Month"
                aria-label="Previous Month"
              >
                <IconChevronLeft />
              </button>
              <button
                onClick={() => onChangeCalMonth(1)}
                className="tactile-press w-9 h-9 rounded-full bg-appleBg hover:bg-black/10 text-appleInk flex items-center justify-center"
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
                ? 'ring-2 ring-offset-2 ring-appleInk scale-[1.04]'
                : isToday
                ? 'ring-2 ring-appleAccent'
                : '';

              return (
                <button
                  key={dStr}
                  onClick={() => onSelectCalDate(dStr)}
                  className={`tactile-press aspect-square sm:h-11 sm:aspect-auto rounded-xl flex flex-col items-center justify-center p-1 tabular-nums ${bgClass} ${ringClass}`}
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
          <div className="p-4 rounded-2xl bg-appleInk text-white space-y-2.5">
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
              <div className="text-xs text-white/70 font-medium">
                No habits scheduled on this date.
              </div>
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
