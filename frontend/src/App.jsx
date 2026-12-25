import { useState, useEffect, useCallback, useRef } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  getNow,
  toDateStr,
  formatDate,
  computeDisciplineStreak,
  getHabitStatusForDate,
  getMissedHabitPenalties,
} from './utils/chronoEngine';
import {
  fetchInitialState,
  createHabit,
  updateHabit,
  deleteHabitById,
  submitCheckin,
  completeRevision,
  declareHoliday,
  syncAudit,
} from './services/api';
import { HeaderNav } from './components/HeaderNav';
import { OverviewTab } from './components/OverviewTab';
import { LearnLogTab } from './components/LearnLogTab';
import { RevisionHubTab } from './components/RevisionHubTab';
import { ProgressTab } from './components/ProgressTab';
import { HolidaysTab } from './components/HolidaysTab';
import { CheckinModal, HabitModal } from './components/Modals';
import { VfxCanvas, triggerConfettiBurst } from './components/VfxCanvas';

const TAB_ORDER = ['overview', 'learn', 'revision', 'progress', 'holidays'];

function AmbientGlowLayer() {
  const { scrollY } = useScroll();
  const reduceMotion = useReducedMotion();
  const peachY = useTransform(scrollY, [0, 1200], [0, -70], { clamp: false });
  const blushY = useTransform(scrollY, [0, 1200], [0, 56], { clamp: false });

  return (
    <div className="app-ambient" aria-hidden="true">
      <motion.span
        className="ambient-orb ambient-orb--peach"
        style={reduceMotion ? undefined : { y: peachY }}
      />
      <motion.span
        className="ambient-orb ambient-orb--blush"
        style={reduceMotion ? undefined : { y: blushY }}
      />
    </div>
  );
}

export default function App() {
  const [appState, setAppState] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [pageDirection, setPageDirection] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const [now, setNow] = useState(() => getNow());
  const [checkinHabit, setCheckinHabit] = useState(null);
  const [habitModalState, setHabitModalState] = useState({
    open: false,
    habit: null,
    timeLocked: false,
  });
  const [toasts, setToasts] = useState([]);
  const touchStartRef = useRef(null);
  const lastTodayStrRef = useRef(null);
  const todayStr = toDateStr(now);

  const handleTabChange = useCallback((nextTab) => {
    const currentIndex = TAB_ORDER.indexOf(activeTab);
    const nextIndex = TAB_ORDER.indexOf(nextTab);
    if (nextIndex < 0 || currentIndex === nextIndex) return;
    setPageDirection(nextIndex > currentIndex ? 1 : -1);
    setActiveTab(nextTab);
  }, [activeTab]);

  const handleTouchStart = (event) => {
    const target = event.target;
    if (
      menuOpen ||
      (target instanceof Element &&
        target.closest('input, textarea, select, button, a, [contenteditable="true"]'))
    ) {
      touchStartRef.current = null;
      return;
    }

    const touch = event.changedTouches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || menuOpen) return;

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (Math.abs(deltaX) < 70 || Math.abs(deltaX) <= Math.abs(deltaY) * 1.25) return;

    const currentIndex = TAB_ORDER.indexOf(activeTab);
    const nextIndex = currentIndex + (deltaX < 0 ? 1 : -1);
    if (nextIndex >= 0 && nextIndex < TAB_ORDER.length) {
      handleTabChange(TAB_ORDER[nextIndex]);
    }
  };

  const showToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  // Load state from Express backend (with localStorage fallback)
  useEffect(() => {
    let mounted = true;
    fetchInitialState().then(({ state }) => {
      if (!mounted) return;
      const currentDate = toDateStr(getNow());
      lastTodayStrRef.current = currentDate;
      setAppState({ ...state, selectedCalDate: currentDate, calMonthOffset: 0 });
      setNow(getNow());
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!appState) return;
    const previousDate = lastTodayStrRef.current;
    if (previousDate && previousDate !== todayStr) {
      setAppState((prev) =>
        prev?.selectedCalDate === previousDate
          ? { ...prev, selectedCalDate: todayStr, calMonthOffset: 0 }
          : prev
      );
    }
    lastTodayStrRef.current = todayStr;
  }, [appState, todayStr]);

  // Real-time 1-second tick & 5-second strict 15-minute expiration audit loop
  useEffect(() => {
    if (!appState) return;
    const interval = setInterval(() => {
      const currentNow = getNow();
      setNow(currentNow);

      if (currentNow.getSeconds() % 5 === 0) {
        syncAudit(appState).then(({ changed, state }) => {
          if (changed) {
            setAppState((prev) => {
              if (!prev) return state;

              const newAuditPenalties = state.penalties.filter(
                (penalty) => {
                  if (prev.penalties.some((existing) => existing.key === penalty.key)) {
                    return false;
                  }

                  if (penalty.key.startsWith('miss-habit-')) {
                    const habitId = penalty.key.slice(
                      `miss-habit-${penalty.dateStr}-`.length
                    );
                    return (
                      prev.habits.some((habit) => habit.id === habitId) &&
                      !prev.checkins.some(
                        (checkin) =>
                          checkin.habitId === habitId &&
                          checkin.dateStr === penalty.dateStr
                      )
                    );
                  }

                  if (penalty.key.startsWith('miss-rev-')) {
                    const revisionId = penalty.key.slice('miss-rev-'.length);
                    return prev.revisions.some((revision) => revision.id === revisionId);
                  }

                  return true;
                }
              );
              const auditedRevisions = new Map(
                state.revisions.map((revision) => [revision.id, revision])
              );

              return {
                ...prev,
                penalties: [...prev.penalties, ...newAuditPenalties],
                revisions: prev.revisions.map((revision) => {
                  const auditedRevision = auditedRevisions.get(revision.id);
                  return revision.status === 'pending' &&
                    auditedRevision?.status === 'missed'
                    ? { ...revision, status: 'missed' }
                    : revision;
                }),
              };
            });
          }
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [appState]);

  const handleSaveHabit = async (payload, editId) => {
    try {
      if (editId) {
        const { state } = await updateHabit(editId, payload, appState);
        setAppState((prev) => ({
          ...state,
          selectedCalDate: prev?.selectedCalDate || state.selectedCalDate,
          calMonthOffset: prev?.calMonthOffset ?? state.calMonthOffset,
        }));
        showToast(`Updated "${payload.name}"`, 'success');
      } else {
        const { state } = await createHabit(payload, appState);
        setAppState((prev) => ({
          ...state,
          selectedCalDate: prev?.selectedCalDate || state.selectedCalDate,
          calMonthOffset: prev?.calMonthOffset ?? state.calMonthOffset,
        }));
        showToast(`Added "${payload.name}"`, 'success');
      }
      return true;
    } catch (err) {
      showToast(err.message, 'error');
      return false;
    }
  };

  const handleDeleteHabit = async (habitId) => {
    const habit = appState.habits.find((h) => h.id === habitId);
    const { state } = await deleteHabitById(habitId, appState);
    setAppState((prev) => ({
      ...state,
      selectedCalDate: prev?.selectedCalDate || state.selectedCalDate,
      calMonthOffset: prev?.calMonthOffset ?? state.calMonthOffset,
    }));
    if (habit) showToast(`Deleted "${habit.name}"`, 'info');
  };

  const handleSubmitCheckin = async (payload) => {
    try {
      const { state } = await submitCheckin(payload, appState);
      setAppState((prev) => ({
        ...state,
        selectedCalDate: prev?.selectedCalDate || state.selectedCalDate,
        calMonthOffset: prev?.calMonthOffset ?? state.calMonthOffset,
      }));
      setCheckinHabit(null);
      triggerConfettiBurst();
      showToast(`Saved "${payload.whatLearned}"`, 'success');
    } catch (err) {
      if (err.state) setAppState(err.state);
      setCheckinHabit(null);
      showToast(err.message, 'error');
    }
  };

  const handleCompleteRevision = async (revId) => {
    try {
      const rev = appState.revisions.find((r) => r.id === revId);
      const { state } = await completeRevision(revId, appState);
      setAppState((prev) => ({
        ...state,
        selectedCalDate: prev?.selectedCalDate || state.selectedCalDate,
        calMonthOffset: prev?.calMonthOffset ?? state.calMonthOffset,
      }));
      triggerConfettiBurst();
      if (rev) {
        showToast(`Completed Day +${rev.intervalDays} revision: "${rev.topic}"`, 'success');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeclareHoliday = async (payload) => {
    try {
      const { state, holiday } = await declareHoliday(payload, appState);
      setAppState((prev) => ({
        ...state,
        selectedCalDate: prev?.selectedCalDate || state.selectedCalDate,
        calMonthOffset: prev?.calMonthOffset ?? state.calMonthOffset,
      }));
      if (holiday.exceededCap) {
        showToast('Holiday scheduled (+1 Penalty added for exceeding 4/month).', 'error');
      } else {
        triggerConfettiBurst();
        showToast(`Holiday scheduled for ${formatDate(holiday.dateStr)}`, 'success');
      }
      return true;
    } catch (err) {
      showToast(err.message, 'error');
      return false;
    }
  };

  if (!appState) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-3 animate-pulse">
          <div className="h-8 w-48 rounded-full bg-black/[0.06] mx-auto" />
          <div className="h-32 rounded-[2rem] bg-black/[0.05]" />
          <div className="h-56 rounded-[2rem] bg-black/[0.04]" />
        </div>
      </div>
    );
  }

  const activeHabitIds = new Set(appState.habits.map((habit) => habit.id));
  const dueTodayRevCount = appState.revisions.filter(
    (r) =>
      activeHabitIds.has(r.habitId) &&
      r.dueDateStr === todayStr &&
      r.status !== 'completed'
  ).length;
  const holidayMonthCount = appState.holidays.filter((h) =>
    h.dateStr.startsWith(todayStr.slice(0, 7))
  ).length;
  const disciplineStreak = computeDisciplineStreak(appState);
  const punishmentStreak = getMissedHabitPenalties(appState).length;

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-[100dvh] flex flex-col">
      <AmbientGlowLayer />
      <VfxCanvas />

      {/* Toast Notification Stack */}
      <div className="fixed bottom-5 right-4 left-4 sm:left-auto z-50 flex flex-col gap-2 sm:max-w-sm pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className={`pointer-events-auto px-4 py-3 rounded-2xl border text-xs font-semibold ${
                t.type === 'error'
                  ? 'bg-rose-950 text-white border-rose-400/40'
                  : t.type === 'success'
                  ? 'bg-appleInk text-white border-emerald-400/40'
                  : 'bg-appleInk text-white border-white/15'
              }`}
            >
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <HeaderNav
        activeTab={activeTab}
        onTabChange={handleTabChange}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((o) => !o)}
        onCloseMenu={() => setMenuOpen(false)}
        learnCount={
          appState.checkins.filter(
            (checkin) =>
              activeHabitIds.has(checkin.habitId) && checkin.dateStr === todayStr
          ).length
        }
        dueTodayRevCount={dueTodayRevCount}
        holidayMonthCount={holidayMonthCount}
        disciplineStreak={disciplineStreak}
        punishmentStreak={punishmentStreak}
        onOpenCreateHabit={() =>
          setHabitModalState({ open: true, habit: null, timeLocked: false })
        }
      />
      <div className="h-[calc(5.25rem+env(safe-area-inset-top))] shrink-0" aria-hidden="true" />

      {/* Main Content Area */}
      <main
        className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-4 sm:px-8 sm:py-6"
        style={{ touchAction: 'pan-y' }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          touchStartRef.current = null;
        }}
      >
        <AnimatePresence mode="wait" custom={pageDirection}>
          <motion.div
            key={activeTab}
            custom={pageDirection}
            variants={{
              enter: (direction) => ({ opacity: 0, x: direction * 32 }),
              center: { opacity: 1, x: 0 },
              exit: (direction) => ({ opacity: 0, x: direction * -32 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeTab === 'overview' && (
              <OverviewTab
                state={appState}
                now={now}
                onOpenCheckin={(habit) => setCheckinHabit(habit)}
                onOpenCreateHabit={() =>
                  setHabitModalState({ open: true, habit: null, timeLocked: false })
                }
                onOpenEditHabit={(habit, timeLocked) =>
                  setHabitModalState({ open: true, habit, timeLocked })
                }
                onDeleteHabit={handleDeleteHabit}
                onSelectCalDate={(dateStr) =>
                  setAppState((prev) => ({ ...prev, selectedCalDate: dateStr }))
                }
                onChangeCalMonth={(delta) =>
                  setAppState((prev) => ({
                    ...prev,
                    calMonthOffset: (prev.calMonthOffset || 0) + delta,
                  }))
                }
              />
            )}

            {activeTab === 'learn' && (
              <LearnLogTab
                state={appState}
                now={now}
                onOpenCreateHabit={() =>
                  setHabitModalState({ open: true, habit: null, timeLocked: false })
                }
              />
            )}

            {activeTab === 'revision' && (
              <RevisionHubTab
                state={appState}
                now={now}
                onCompleteRevision={handleCompleteRevision}
                onOpenCreateHabit={() =>
                  setHabitModalState({ open: true, habit: null, timeLocked: false })
                }
              />
            )}

            {activeTab === 'progress' && (
              <ProgressTab
                state={appState}
                now={now}
                onOpenCreateHabit={() =>
                  setHabitModalState({ open: true, habit: null, timeLocked: false })
                }
              />
            )}

            {activeTab === 'holidays' && (
              <HolidaysTab
                state={appState}
                now={now}
                onDeclareHoliday={handleDeclareHoliday}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Modals */}
      <CheckinModal
        habit={checkinHabit}
        onClose={() => setCheckinHabit(null)}
        onSubmit={handleSubmitCheckin}
      />
      <HabitModal
        open={habitModalState.open}
        habitToEdit={habitModalState.habit}
        timeLocked={
          habitModalState.timeLocked ||
          (habitModalState.habit &&
            (getHabitStatusForDate(
              appState,
              habitModalState.habit,
              todayStr,
              now
            ).state === 'NOT_COMPLETE' ||
              getMissedHabitPenalties(appState).some((penalty) =>
                penalty.key.endsWith(`-${habitModalState.habit.id}`)
              )))
        }
        onClose={() =>
          setHabitModalState({ open: false, habit: null, timeLocked: false })
        }
        onSave={handleSaveHabit}
      />
    </div>
    </MotionConfig>
  );
}
