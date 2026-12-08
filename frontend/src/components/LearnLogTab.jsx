import { useState } from 'react';
import { motion } from 'framer-motion';
import { DoubleBezel } from './DoubleBezel';
import { IconFilter, IconSearch } from './Icons';
import { formatDate, toDateStr } from '../utils/chronoEngine';

export function LearnLogTab({ state, now }) {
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

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header Summary */}
      <DoubleBezel innerClassName="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 text-[11px] font-bold mb-2">
            Active Recall Log
          </span>
          <h2 className="font-display font-extrabold text-xl sm:text-2xl tracking-tight text-appleInk">
            Knowledge &amp; Learn Vault
          </h2>
          <p className="text-xs sm:text-sm text-appleSub mt-1 max-w-[60ch]">
            Every completed session captures your key concept and numbered details.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 shrink-0">
          <div className="px-4 py-3 rounded-2xl bg-sky-50/80 border border-sky-200/60">
            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-800">
              Capture Rate
            </div>
            <div className="font-display font-extrabold text-2xl text-appleInk tabular-nums mt-0.5">
              {capturePct}%
            </div>
          </div>
          <div className="px-4 py-3 rounded-2xl bg-emerald-50/80 border border-emerald-200/60">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
              Topics Logged
            </div>
            <div className="font-display font-extrabold text-2xl text-appleInk tabular-nums mt-0.5">
              {totalCheckins}
            </div>
          </div>
        </div>
      </DoubleBezel>

      {/* Habit-wise Learning Percentage Breakdown */}
      {state.habits.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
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
                innerClassName="p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-display font-bold text-base text-appleInk">{h.name}</div>
                </div>
                <div className="text-right">
                  <div className="font-display font-extrabold text-xl text-appleAccent tabular-nums">
                    {hPct}%
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-appleSub">
                    Completion
                  </div>
                </div>
              </DoubleBezel>
            );
          })}
        </div>
      )}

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
        <DoubleBezel innerClassName="p-10 text-center text-sm text-appleSub">
          No learning logs recorded yet.
        </DoubleBezel>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
