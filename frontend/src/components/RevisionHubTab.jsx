import { useState } from 'react';
import { motion } from 'framer-motion';
import { formatDate, toDateStr } from '../utils/chronoEngine';
import { DoubleBezel } from './DoubleBezel';
import { IconCheck, IconFilter, IconPlus, IconSearch } from './Icons';
import { CountUp, EmptyState, PillButton, ProgressBar, ScreenHero } from './Ui';

function RevisionCard({ rev, todayStr, onCompleteRevision }) {
  const isCompleted = rev.status === 'completed';
  const isIncomplete = !isCompleted && rev.dueDateStr < todayStr;
  const isDueToday = !isCompleted && rev.dueDateStr === todayStr;

  let badge = (
    <span className="px-2.5 py-0.5 rounded-full bg-black/[0.05] text-appleSub text-[11px] font-bold tabular-nums">
      Upcoming · {formatDate(rev.dueDateStr)}
    </span>
  );
  let innerBg = 'bg-white/95';
  let outerTint = 'bg-black/[0.03] ring-1 ring-black/[0.045]';

  if (isCompleted) {
    badge = (
      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
        Completed
      </span>
    );
    innerBg = 'bg-emerald-50/45';
    outerTint = 'bg-emerald-900/[0.03] ring-1 ring-emerald-900/[0.06]';
  } else if (isIncomplete) {
    badge = (
      <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[11px] font-bold tabular-nums">
        Incomplete ({formatDate(rev.dueDateStr)})
      </span>
    );
    innerBg = 'bg-rose-50/50';
    outerTint = 'bg-rose-900/[0.04] ring-1 ring-rose-900/[0.08]';
  } else if (isDueToday) {
    badge = (
      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold animate-pulse">
        Due Today
      </span>
    );
    innerBg = 'bg-amber-50/50';
    outerTint = 'bg-amber-900/[0.04] ring-1 ring-amber-900/[0.08]';
  }

  return (
    <DoubleBezel
      hoverLift
      outerTint={outerTint}
      innerBg={innerBg}
      innerClassName="p-5 h-full flex flex-col justify-between gap-4"
    >
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-appleBg text-appleInk text-[11px] font-bold">
            +{rev.intervalDays} Day · {rev.habitName}
          </span>
          {badge}
        </div>

        <h4 className="font-display font-bold text-base text-appleInk leading-snug">
          {rev.topic}
        </h4>

        {(rev.detailsList || []).length > 0 && (
          <div className="text-xs text-appleSub space-y-0.5">
            {rev.detailsList.map((d, idx) => (
              <div key={idx}>
                <strong className="text-appleInk tabular-nums">{idx + 1}.</strong> {d}
              </div>
            ))}
          </div>
        )}
      </div>

      {isCompleted ? (
        <button
          disabled
          className="w-full min-h-[44px] py-2.5 rounded-full bg-emerald-100/80 text-emerald-800 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-default"
        >
          <IconCheck className="w-3.5 h-3.5" />
          <span>Completed</span>
        </button>
      ) : isIncomplete ? (
        <button
          disabled
          className="w-full min-h-[44px] py-2.5 rounded-full bg-rose-100 text-rose-700 text-xs font-bold cursor-not-allowed"
        >
          Incomplete
        </button>
      ) : isDueToday ? (
        <button
          onClick={() => onCompleteRevision(rev.id)}
          className="tactile-press w-full min-h-[44px] py-2.5 rounded-full bg-appleInk text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-emerald-600"
        >
          <IconCheck className="w-3.5 h-3.5" />
          <span>Complete</span>
        </button>
      ) : (
        <button
          disabled
          className="w-full min-h-[44px] py-2.5 rounded-full bg-appleBg text-appleSub text-xs font-bold cursor-not-allowed tabular-nums"
        >
          Scheduled ({formatDate(rev.dueDateStr)})
        </button>
      )}
    </DoubleBezel>
  );
}

export function RevisionHubTab({ state, now, onCompleteRevision, onOpenCreateHabit }) {
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const todayStr = toDateStr(now);
  const activeHabitIds = new Set(state.habits.map((habit) => habit.id));
  const activeRevisions = state.revisions.filter((revision) =>
    activeHabitIds.has(revision.habitId)
  );

  // Percentage ONLY for today's revisions (matches v2 HTML)
  const todaysRevisions = activeRevisions.filter((r) => r.dueDateStr === todayStr);
  const todaysCompleted = todaysRevisions.filter((r) => r.status === 'completed').length;
  const todayRevPct =
    todaysRevisions.length > 0 ? Math.round((todaysCompleted / todaysRevisions.length) * 100) : 0;

  const q = search.trim().toLowerCase();
  const matchesSearch = (r) => {
    if (!q) return true;
    const detailsTxt = (r.detailsList || []).join(' ').toLowerCase();
    return (
      r.topic.toLowerCase().includes(q) ||
      r.habitName.toLowerCase().includes(q) ||
      detailsTxt.includes(q)
    );
  };

  const filters = [
    { id: 'ALL', label: 'All Revision' },
    { id: 'DUE_TODAY', label: 'Due Today' },
    { id: 'DAY_7', label: '+7 Day' },
    { id: 'DAY_4', label: '+4 Day' },
    { id: 'DAY_1', label: '+1 Day' },
    { id: 'COMPLETED', label: 'Completed' },
    { id: 'INCOMPLETE', label: 'Incomplete' },
  ];

  const clearSearch = () => setSearch('');
  const emptyState = (title, message, actionLabel, onAction) => (
    <DoubleBezel innerClassName="p-4 sm:p-6">
      <EmptyState
        title={title}
        message={message}
        actionLabel={actionLabel}
        onAction={onAction}
        sticker="empty-state"
      />
    </DoubleBezel>
  );

  // Helper: Group habit-wise in habit order, and within each habit sort +7, +4, +1
  const renderHabitWiseSections = (items) => {
    if (items.length === 0) {
      return emptyState(
        q ? 'No matching revisions' : 'Nothing due in this section',
        q
          ? 'Try another search to find a scheduled topic.'
          : 'See all revisions or create a habit with spaced revisions enabled.',
        q ? 'Clear search' : 'Show all revisions',
        q ? clearSearch : () => setFilter('ALL')
      );
    }

    const habitOrderIds = state.habits.map((h) => h.id);
    const extraHabitIds = [...new Set(items.map((r) => r.habitId))].filter(
      (id) => !habitOrderIds.includes(id)
    );
    const allHabitIds = [...habitOrderIds, ...extraHabitIds];

    return (
      <div className="space-y-6">
        {allHabitIds.map((hId) => {
          const hRevs = items
            .filter((r) => r.habitId === hId)
            .sort((a, b) => b.intervalDays - a.intervalDays); // +7 first, then +4, then +1
          if (hRevs.length === 0) return null;
          const hName = hRevs[0].habitName;
          return (
            <div key={hId} className="space-y-3">
              <div className="flex items-center gap-2">
                <h3 className="font-display font-extrabold text-lg text-appleInk">{hName}</h3>
                <span className="px-2.5 py-0.5 rounded-full bg-black/[0.06] text-appleSub text-xs font-bold tabular-nums">
                  {hRevs.length}
                </span>
              </div>
              <div className="space-y-3">
                {hRevs.map((rev) => (
                  <RevisionCard
                    key={rev.id}
                    rev={rev}
                    todayStr={todayStr}
                    onCompleteRevision={onCompleteRevision}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  let content = null;

  if (filter === 'ALL') {
    const list = activeRevisions
      .filter(matchesSearch)
      .sort((a, b) => a.dueDateStr.localeCompare(b.dueDateStr) || b.intervalDays - a.intervalDays);

    content =
      list.length === 0 ? (
        emptyState(
          q ? 'No matching revisions' : 'No revisions yet',
          q
            ? 'Try another search or clear the current query.'
            : 'Create a habit with spaced revisions enabled, then check in to schedule reviews.',
          q ? 'Clear search' : 'Create a revision habit',
          q ? clearSearch : onOpenCreateHabit
        )
      ) : (
        <div className="space-y-3">
          {list.map((rev) => (
            <RevisionCard
              key={rev.id}
              rev={rev}
              todayStr={todayStr}
              onCompleteRevision={onCompleteRevision}
            />
          ))}
        </div>
      );
  } else if (filter === 'DUE_TODAY') {
    content = renderHabitWiseSections(todaysRevisions.filter(matchesSearch));
  } else if (filter === 'DAY_7') {
    content = renderHabitWiseSections(
      todaysRevisions.filter((r) => r.intervalDays === 7 && matchesSearch(r))
    );
  } else if (filter === 'DAY_4') {
    content = renderHabitWiseSections(
      todaysRevisions.filter((r) => r.intervalDays === 4 && matchesSearch(r))
    );
  } else if (filter === 'DAY_1') {
    content = renderHabitWiseSections(
      todaysRevisions.filter((r) => r.intervalDays === 1 && matchesSearch(r))
    );
  } else if (filter === 'COMPLETED') {
    const list = activeRevisions
      .filter((r) => r.status === 'completed' && matchesSearch(r))
      .sort((a, b) => (b.completedAt || '').localeCompare(a.completedAt || ''));

    content =
      list.length === 0 ? (
        emptyState(
          q ? 'No matching revisions' : 'No completed revisions yet',
          q ? 'Clear your search to see completed topics.' : 'Completed reviews will be listed here.',
          q ? 'Clear search' : 'View all revisions',
          q ? clearSearch : () => setFilter('ALL')
        )
      ) : (
        <div className="space-y-3">
          {list.map((rev) => (
            <RevisionCard
              key={rev.id}
              rev={rev}
              todayStr={todayStr}
              onCompleteRevision={onCompleteRevision}
            />
          ))}
        </div>
      );
  } else if (filter === 'INCOMPLETE') {
    const list = activeRevisions
      .filter((r) => r.status !== 'completed' && r.dueDateStr < todayStr && matchesSearch(r))
      .sort((a, b) => b.dueDateStr.localeCompare(a.dueDateStr));

    content =
      list.length === 0 ? (
        emptyState(
          q ? 'No matching revisions' : 'No incomplete revisions',
          q ? 'Clear your search to see overdue topics.' : 'There are no overdue revisions in your current list.',
          q ? 'Clear search' : 'Show due today',
          q ? clearSearch : () => setFilter('DUE_TODAY')
        )
      ) : (
        <div className="space-y-3">
          {list.map((rev) => (
            <RevisionCard
              key={rev.id}
              rev={rev}
              todayStr={todayStr}
              onCompleteRevision={onCompleteRevision}
            />
          ))}
        </div>
      );
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <ScreenHero
        eyebrow="The 1 · 4 · 7 cycle"
        title="Review with intention,"
        accent="then keep going."
        description="Today’s due topics and completed reviews."
        action={
          <PillButton type="button" onClick={onOpenCreateHabit}>
            <IconPlus className="h-4 w-4" />
            New habit
          </PillButton>
        }
        sticker="revision"
        artClassName="overview-hero-art"
      />

      <div className="space-y-3">
        <DoubleBezel innerClassName="p-4 sm:p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-appleSub">Today’s revision rate</div>
          <div className="mt-1 font-display text-3xl font-extrabold text-appleInk tabular-nums">
            <CountUp value={todayRevPct} suffix="%" />
          </div>
          <ProgressBar value={todayRevPct} className="mt-3 h-2.5" />
        </DoubleBezel>
        <DoubleBezel innerClassName="p-4 sm:p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-appleSub">Today completed</div>
          <div className="mt-1 font-display text-3xl font-extrabold text-appleInk tabular-nums">
            <CountUp value={todaysCompleted} /> / {todaysRevisions.length}
          </div>
          <p className="mt-1 text-sm text-appleSub">Scheduled revisions due today</p>
        </DoubleBezel>
      </div>

      {/* Search and Filter Controls */}
      <div className="flex items-center gap-2 w-full lg:max-w-xl">
        <div className="relative flex-1 min-w-0">
          <IconSearch className="w-4 h-4 text-appleSub absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search revision topic or habit..."
            className="w-full h-11 pl-9 pr-4 rounded-2xl bg-white ring-1 ring-black/[0.08] text-sm font-medium text-appleInk placeholder:text-appleSub/70 focus:outline-none focus:ring-2 focus:ring-appleAccent"
          />
        </div>
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setFilterOpen((open) => !open)}
            aria-label="Filter revisions"
            aria-expanded={filterOpen}
            className={`tactile-press w-11 h-11 rounded-2xl ring-1 flex items-center justify-center ${
              filter === 'ALL'
                ? 'bg-white ring-black/[0.08] text-appleSub'
                : 'bg-amber-50 ring-amber-200 text-amber-800'
            }`}
          >
            <IconFilter />
          </button>
          {filterOpen && (
            <div className="absolute right-0 top-[calc(100%+0.5rem)] z-20 w-56 p-3 rounded-2xl bg-white shadow-xl ring-1 ring-black/10">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-appleSub">
                Filter revisions
                <select
                  autoFocus
                  value={filter}
                  onChange={(e) => {
                    setFilter(e.target.value);
                    setFilterOpen(false);
                  }}
                  className="mt-1.5 w-full h-10 px-3 rounded-xl bg-appleBg text-sm font-semibold text-appleInk focus:outline-none focus:ring-2 focus:ring-appleAccent"
                >
                  {filters.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>
      </div>

      {content}
    </div>
  );
}
