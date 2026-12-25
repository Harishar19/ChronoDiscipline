import { useState } from 'react';
import { motion } from 'framer-motion';
import { DoubleBezel } from './DoubleBezel';
import { IconFilter, IconPlus, IconSearch } from './Icons';
import { formatDate, toDateStr } from '../utils/chronoEngine';
import { CountUp, EmptyState, PillButton, ProgressBar, ScreenHero } from './Ui';

export function LearnLogTab({ state, now, onOpenCreateHabit }) {
  const [query, setQuery] = useState('');
  const [selectedHabit, setSelectedHabit] = useState('ALL');
  const [filterOpen, setFilterOpen] = useState(false);
  const todayStr = toDateStr(now);

  const activeHabitIds = new Set(state.habits.map((habit) => habit.id));
  const activeCheckins = state.checkins.filter((checkin) =>
    activeHabitIds.has(checkin.habitId) && checkin.dateStr === todayStr
  );
  const activeMissedPenalties = state.penalties.filter((penalty) => {
    if (!penalty.key.startsWith('miss-habit-')) return false;
    if (penalty.dateStr !== todayStr) return false;
    const habitId = penalty.key.slice(`miss-habit-${penalty.dateStr}-`.length);
    return activeHabitIds.has(habitId);
  });
  const totalCheckins = activeCheckins.length;
  const totalMissedHabits = activeMissedPenalties.length;
  const totalOpportunities = totalCheckins + totalMissedHabits;
  const capturePct =
    totalOpportunities > 0 ? Math.round((totalCheckins / totalOpportunities) * 100) : 100;

  const filtered = activeCheckins.filter((c) => {
    const matchesHabit = selectedHabit === 'ALL' || c.habitId === selectedHabit;
    const q = query.trim().toLowerCase();
    const detailsJoined = (c.detailsList || []).join(' ').toLowerCase();
    const matchesText =
      !q ||
      c.whatLearned.toLowerCase().includes(q) ||
      detailsJoined.includes(q) ||
      c.habitName.toLowerCase().includes(q);
    return matchesHabit && matchesText;
  });
  const hasActiveFilters = Boolean(query.trim()) || selectedHabit !== 'ALL';

  return (
    <div className="space-y-5 sm:space-y-6">
      <ScreenHero
        eyebrow="Active recall"
        title="Keep what you learn,"
        accent="close."
        description="Today’s concepts and completed sessions."
        action={
          <PillButton type="button" onClick={onOpenCreateHabit}>
            <IconPlus className="h-4 w-4" />
            New habit
          </PillButton>
        }
        sticker="learn-log"
        artClassName="overview-hero-art"
      />

      <div className="space-y-3">
        <DoubleBezel innerClassName="p-4 sm:p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-appleSub">Capture rate</div>
          <div className="mt-1 font-display text-3xl font-extrabold text-appleInk tabular-nums">
            <CountUp value={capturePct} suffix="%" />
          </div>
          <p className="mt-1 text-sm text-appleSub">Sessions completed today</p>
        </DoubleBezel>
        <DoubleBezel innerClassName="p-4 sm:p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-appleSub">Topics logged</div>
          <div className="mt-1 font-display text-3xl font-extrabold text-appleInk tabular-nums">
            <CountUp value={totalCheckins} />
          </div>
          <p className="mt-1 text-sm text-appleSub">Saved from today’s check-ins</p>
        </DoubleBezel>
      </div>

      <DoubleBezel innerClassName="space-y-4 p-5 sm:p-6">
        <h2 className="section-title text-2xl">Today, <em>by habit.</em></h2>
        {state.habits.length === 0 ? (
          <EmptyState
            title="No habits to summarize"
            message="Create a habit to start tracking its completed sessions."
            actionLabel="Create a habit"
            onAction={onOpenCreateHabit}
          />
        ) : (
          <div className="space-y-3">
            {state.habits.map((h, i) => {
              const hDone = activeCheckins.filter((c) => c.habitId === h.id).length;
              const hMissed = activeMissedPenalties.filter((p) =>
                p.key.endsWith(`-${h.id}`)
              ).length;
              const hPct =
                hDone + hMissed > 0 ? Math.round((hDone / (hDone + hMissed)) * 100) : 100;

              return (
                <DoubleBezel
                  key={h.id}
                  hoverLift
                  delay={i * 0.04}
                  innerClassName="space-y-2.5 p-4"
                >
                  <div className="font-display text-lg font-bold text-appleInk">{h.name}</div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-2xl font-extrabold text-appleAccent tabular-nums">{hPct}%</span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-appleSub">Completion</span>
                  </div>
                  <ProgressBar value={hPct} className="h-2" />
                </DoubleBezel>
              );
            })}
          </div>
        )}
      </DoubleBezel>

      {/* Search & Filter Controls */}
      <div className="flex items-center gap-2 w-full sm:max-w-xl">
        <div className="relative flex-1 min-w-0">
          <IconSearch className="w-4 h-4 text-appleSub absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search concepts, questions, subtopics..."
            className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white ring-1 ring-black/[0.08] text-sm text-appleInk placeholder:text-appleSub/70 focus:outline-none focus:ring-2 focus:ring-appleAccent"
          />
        </div>
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setFilterOpen((open) => !open)}
            aria-label="Filter learning logs"
            aria-expanded={filterOpen}
            className={`tactile-press w-11 h-11 rounded-2xl ring-1 flex items-center justify-center ${
              selectedHabit === 'ALL'
                ? 'bg-white ring-black/[0.08] text-appleSub'
                : 'bg-sky-50 ring-sky-200 text-sky-800'
            }`}
          >
            <IconFilter />
          </button>
          {filterOpen && (
            <div className="absolute right-0 top-[calc(100%+0.5rem)] z-20 w-56 p-3 rounded-2xl bg-white shadow-xl ring-1 ring-black/10">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-appleSub">
                Filter by habit
                <select
                  autoFocus
                  value={selectedHabit}
                  onChange={(e) => {
                    setSelectedHabit(e.target.value);
                    setFilterOpen(false);
                  }}
                  className="mt-1.5 w-full h-10 px-3 rounded-xl bg-appleBg text-sm font-semibold text-appleInk focus:outline-none focus:ring-2 focus:ring-appleAccent"
                >
                  <option value="ALL">All Habits ({totalCheckins})</option>
                  {state.habits.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Learn Cards Feed with Serial-Numbered Details */}
      {filtered.length === 0 ? (
        <DoubleBezel innerClassName="p-4 sm:p-6">
          <EmptyState
            title={hasActiveFilters ? 'No matching concepts' : 'Your learning log is empty'}
            message={
              hasActiveFilters
                ? 'Try another search or clear the selected habit filter.'
                : 'Complete a habit check-in to save a concept and its session details.'
            }
            actionLabel={hasActiveFilters ? 'Clear filters' : 'Create a habit'}
            onAction={
              hasActiveFilters
                ? () => {
                    setQuery('');
                    setSelectedHabit('ALL');
                  }
                : onOpenCreateHabit
            }
          />
        </DoubleBezel>
      ) : (
        <div className="space-y-4">
          {filtered.map((c, idx) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: Math.min(idx * 0.03, 0.25),
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <DoubleBezel
                hoverLift
                innerClassName="p-5 space-y-3 h-full flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 text-xs font-bold">
                      {c.habitName}
                    </span>
                    <span className="text-xs font-medium text-appleSub tabular-nums">
                      {formatDate(c.dateStr)}
                    </span>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-appleAccent">
                      Concept
                    </div>
                    <h4 className="font-display font-bold text-base text-appleInk mt-0.5 leading-snug">
                      {c.whatLearned}
                    </h4>
                  </div>
                </div>

                {(c.detailsList || []).length > 0 && (
                  <div className="p-3.5 rounded-xl bg-appleBg space-y-1">
                    {c.detailsList.map((pt, ptIdx) => (
                      <div key={ptIdx} className="text-xs text-appleSub leading-relaxed">
                        <strong className="text-appleInk tabular-nums">{ptIdx + 1}.</strong> {pt}
                      </div>
                    ))}
                  </div>
                )}
              </DoubleBezel>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
