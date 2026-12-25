import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from 'framer-motion';
import {
  IconCalendar,
  IconBook,
  IconRepeat,
  IconChart,
  IconSun,
  IconPlus,
  IconFlame,
  IconBolt,
  IconClock,
} from './Icons';
import { PillButton } from './Ui';
import { springTransition } from './motion';

const navItems = [
  { id: 'overview', label: 'Overview', icon: IconCalendar },
  { id: 'learn', label: 'Learn Log', icon: IconBook },
  { id: 'revision', label: 'Revision', icon: IconRepeat },
  { id: 'progress', label: 'Progress', icon: IconChart },
  { id: 'holidays', label: 'Holidays', icon: IconSun },
];

export function HeaderNav({
  activeTab,
  onTabChange,
  menuOpen,
  onToggleMenu,
  onCloseMenu,
  learnCount,
  dueTodayRevCount,
  holidayMonthCount,
  disciplineStreak,
  punishmentStreak,
  onOpenCreateHabit,
}) {
  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);
  const onCloseMenuRef = useRef(onCloseMenu);
  const [compact, setCompact] = useState(false);
  const { scrollY, scrollYProgress } = useScroll();
  const scrollProgress = useSpring(scrollYProgress, springTransition);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const shouldCompact = latest > 28;
    setCompact((current) => current === shouldCompact ? current : shouldCompact);
  });

  useEffect(() => {
    onCloseMenuRef.current = onCloseMenu;
  }, [onCloseMenu]);

  const badges = {
    learn: learnCount,
    revision: dueTodayRevCount,
    holidays: `${holidayMonthCount}/4`,
  };

  useEffect(() => {
    if (!menuOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const frame = requestAnimationFrame(() => {
      menuRef.current?.querySelector('button')?.focus();
    });

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseMenuRef.current();
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key !== 'Tab') return;
      const focusable = menuRef.current?.querySelectorAll(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  const selectTab = (tabId) => {
    onTabChange(tabId);
    onCloseMenu();
  };

  const createHabitVariant = activeTab === 'overview' ? 'primary' : 'outline';

  return (
    <>
      <header className={`site-nav ${compact ? 'site-nav--compact' : ''}`}>
        <div className="site-nav__inner relative flex items-center">
          <div className="site-nav__content mx-auto flex w-full max-w-[1120px] items-center justify-between gap-3 px-3 sm:px-5">
          <button
            type="button"
            onClick={() => selectTab('overview')}
            className="flex min-h-11 shrink-0 items-center gap-2.5 text-left"
            aria-label="ChronoDiscipline overview"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1C1538] text-white sm:h-9 sm:w-9">
              <IconClock className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <span className="font-navigation text-xs font-bold tracking-tight text-appleInk sm:text-base">
              Chrono<span className="text-[#B07808]">Discipline</span>
            </span>
          </button>

          <nav
            className="hidden items-center gap-0.5 nav:flex"
            aria-label="Primary navigation"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`nav-link flex items-center gap-1.5 ${
                    isActive ? 'nav-link--active' : ''
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-active"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      className="nav-active-pill"
                    />
                  )}
                  <span>{item.label}</span>
                  {badges[item.id] !== undefined && (
                    <span className="rounded-full bg-black/[0.05] px-1.5 py-0.5 text-[10px] tabular-nums text-appleSub">
                      {badges[item.id]}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="hidden shrink-0 nav:flex">
            <PillButton
              type="button"
              variant={createHabitVariant}
              onClick={onOpenCreateHabit}
              className="min-h-10 px-4 text-xs"
            >
              <IconPlus className="h-3.5 w-3.5" />
              New habit
            </PillButton>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 nav:hidden">
            <PillButton
              type="button"
              variant={createHabitVariant}
              onClick={onOpenCreateHabit}
              className="min-h-11 px-2.5 text-[11px] sm:px-3.5 sm:text-xs"
            >
              <IconPlus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              New habit
            </PillButton>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={onToggleMenu}
              aria-expanded={menuOpen}
              aria-controls="mobile-primary-navigation"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white/70 text-appleInk"
            >
              <span className="relative flex h-3.5 w-4 flex-col justify-center gap-[5px]">
                <span className={`h-0.5 w-4 rounded-full bg-current transition-transform ${menuOpen ? 'translate-y-[3.5px] rotate-45' : ''}`} />
                <span className={`h-0.5 w-4 rounded-full bg-current transition-transform ${menuOpen ? '-translate-y-[3.5px] -rotate-45' : ''}`} />
              </span>
            </button>
          </div>

          </div>
          <div className="nav-progress" aria-hidden="true">
            <motion.div className="nav-progress__fill" style={{ scaleX: scrollProgress }} />
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            ref={menuRef}
            id="mobile-primary-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="mobile-menu-panel nav:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="mx-auto flex min-h-full max-w-xl flex-col">
              <div className="mb-8 flex min-h-11 items-center justify-between">
                <span className="font-navigation text-sm font-bold text-appleInk">
                  Chrono<span className="text-[#B07808]">Discipline</span>
                </span>
                <button
                  type="button"
                  onClick={onCloseMenu}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white/70 text-appleInk"
                  aria-label="Close navigation menu"
                >
                  <span aria-hidden="true" className="text-2xl leading-none">×</span>
                </button>
              </div>

              <nav className="space-y-0" aria-label="Mobile navigation">
                {navItems.map((item, index) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      onClick={() => selectTab(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.055, duration: 0.3 }}
                      className={`mobile-menu-link w-full ${
                        isActive ? 'text-appleInk' : ''
                      }`}
                    >
                      <span className="flex items-center gap-4">
                        <Icon className={`h-5 w-5 ${isActive ? 'text-[#B07808]' : 'text-appleSub'}`} />
                        <span>{item.label}</span>
                      </span>
                      {badges[item.id] !== undefined && (
                        <span className="font-navigation text-sm font-medium tabular-nums text-appleSub">
                          {badges[item.id]}
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </nav>

              <div className="mt-auto space-y-3 pt-10">
                <div className="glass-card flex min-h-14 items-center justify-between rounded-2xl px-4">
                  <span className="text-sm text-appleSub">Discipline streak</span>
                  <span className="flex items-center gap-1.5 font-semibold tabular-nums text-emerald-800">
                    <IconFlame className="h-4 w-4" /> {disciplineStreak}
                  </span>
                </div>
                <div className="glass-card flex min-h-14 items-center justify-between rounded-2xl px-4">
                  <span className="text-sm text-appleSub">Punishment streak</span>
                  <span className="flex items-center gap-1.5 font-semibold tabular-nums text-rose-700">
                    <IconBolt className="h-4 w-4" /> {punishmentStreak}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
