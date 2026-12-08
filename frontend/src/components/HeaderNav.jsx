import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  IconClock,
  IconCalendar,
  IconBook,
  IconRepeat,
  IconChart,
  IconSun,
  IconPlus,
  IconFlame,
  IconBolt,
} from './Icons';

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
  backendConnected,
  onOpenCreateHabit,
}) {
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const navItems = [
    {
      id: 'overview',
      label: 'Dashboard',
      subtitle: 'Today’s time-locked execution & calendar',
      icon: IconCalendar,
    },
    {
      id: 'learn',
      label: 'Learn Log',
      subtitle: 'Active recall concepts & numbered notes',
      icon: IconBook,
      badge: learnCount,
      badgeTone: 'bg-sky-100 text-sky-800',
    },
    {
      id: 'revision',
      label: 'Revision Hub',
      subtitle: '1 · 4 · 7 spaced-repetition schedule',
      icon: IconRepeat,
      badge: dueTodayRevCount,
      badgeTone: 'bg-amber-100 text-amber-800',
    },
    {
      id: 'progress',
      label: 'Progress',
      subtitle: 'Day, week, month deltas & topics',
      icon: IconChart,
    },
    {
      id: 'holidays',
      label: 'Holidays',
      subtitle: '24h advance leave & 4/month quota',
      icon: IconSun,
      badge: `${holidayMonthCount}/4`,
      badgeTone: 'bg-sky-100 text-sky-800',
    },
  ];

  const handleSelectTab = (tabId) => {
    onTabChange(tabId);
    onCloseMenu();
  };

  return (
    <>
      {/* ==================== FIXED NON-SCROLLING APPLE NAVBAR ==================== */}
      <header className="fixed inset-x-0 top-0 z-40 glass-chrome border-b border-black/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[74px] flex items-center justify-between gap-3">
          {/* Brand Logo + Title */}
          <button
            type="button"
            onClick={() => handleSelectTab('overview')}
            className="flex items-center gap-3 text-left group focus:outline-none"
          >
            <div className="w-10 h-10 rounded-2xl bg-appleInk text-white flex items-center justify-center shrink-0 shadow-[0_8px_18px_-5px_rgba(29,29,31,0.38)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105">
              <IconClock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-appleInk">
                  ChronoDiscipline
                </span>
                <span
                  className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    backendConnected
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-black/[0.05] text-appleSub'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      backendConnected ? 'bg-emerald-500' : 'bg-appleSub/60'
                    }`}
                  />
                  {backendConnected ? 'Synced' : 'Local'}
                </span>
              </div>
            </div>
          </button>

          {/* Desktop Centered Fluid Island Navigation (Zero horizontal scrolling) */}
          <nav
            className="hidden lg:flex items-center gap-1 p-1.5 rounded-full bg-black/[0.045] ring-1 ring-black/[0.04]"
            aria-label="Primary Navigation"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectTab(item.id)}
                  className={`relative px-3.5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                    isActive ? 'text-appleInk' : 'text-appleSub hover:text-appleInk'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-white shadow-[0_2px_10px_rgba(0,0,0,0.08)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`relative z-10 px-1.5 py-0.2 rounded-full text-[11px] font-bold tabular-nums ${item.badgeTone}`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Desktop Right Streak Pills + New Habit CTA */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50/90 ring-1 ring-emerald-200/80 text-xs font-bold text-emerald-800 tabular-nums"
              title="Discipline Streak"
            >
              <IconFlame className="w-3.5 h-3.5 text-emerald-600" />
              <span>{disciplineStreak}</span>
            </div>
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50/90 ring-1 ring-rose-200/80 text-xs font-bold text-rose-700 tabular-nums"
              title="Punishment Streak"
            >
              <IconBolt className="w-3.5 h-3.5 text-rose-600" />
              <span>{punishmentStreak}</span>
            </div>
            <button
              onClick={onOpenCreateHabit}
              className="group tactile-press h-10 pl-4 pr-1.5 rounded-full bg-appleInk hover:bg-black text-white text-sm font-semibold shadow-sm flex items-center gap-2"
            >
              <span>New Habit</span>
              <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center transition-transform duration-200 group-hover:scale-105 group-hover:rotate-90">
                <IconPlus className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>

          {/* Mobile & Tablet Controls: Quick +Habit + Morphing Hamburger Button */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <button
              onClick={onOpenCreateHabit}
              className="tactile-press h-10 px-3.5 rounded-full bg-appleInk text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
            >
              <IconPlus className="w-3.5 h-3.5" />
              <span>Habit</span>
            </button>

            <button
              type="button"
              onClick={onToggleMenu}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="tactile-press relative w-10 h-10 rounded-full bg-white/90 ring-1 ring-black/[0.08] shadow-sm flex items-center justify-center text-appleInk"
            >
              <div className="w-4 h-3 relative flex flex-col justify-between">
                <span
                  className={`block h-[1.75px] w-4 rounded-full bg-appleInk transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] origin-center ${
                    menuOpen ? 'translate-y-[5px] rotate-45' : ''
                  }`}
                />
                <span
                  className={`block h-[1.75px] w-4 rounded-full bg-appleInk transition-all duration-200 ${
                    menuOpen ? 'opacity-0 scale-x-0' : 'opacity-100'
                  }`}
                />
                <span
                  className={`block h-[1.75px] w-4 rounded-full bg-appleInk transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] origin-center ${
                    menuOpen ? '-translate-y-[5px] -rotate-45' : ''
                  }`}
                />
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* ==================== FULL-SCREEN GLASS HAMBURGER OVERLAY (< lg) ==================== */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
            className="lg:hidden fixed inset-0 top-16 z-30 bg-white/90 backdrop-blur-3xl overflow-y-auto"
          >
            <div className="max-w-lg mx-auto px-5 py-6 space-y-6">
              {/* Streak Summary Strip inside Drawer */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-2 gap-3"
              >
                <div className="p-3.5 rounded-2xl bg-emerald-50/90 ring-1 ring-emerald-200/70 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                      Discipline
                    </div>
                    <div className="font-display font-extrabold text-xl text-emerald-800 tabular-nums">
                      {disciplineStreak}
                    </div>
                  </div>
                  <IconFlame className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="p-3.5 rounded-2xl bg-rose-50/90 ring-1 ring-rose-200/70 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-rose-800">
                      Penalties
                    </div>
                    <div className="font-display font-extrabold text-xl text-rose-700 tabular-nums">
                      {punishmentStreak}
                    </div>
                  </div>
                  <IconBolt className="w-5 h-5 text-rose-600" />
                </div>
              </motion.div>

              {/* Staggered Mask Reveal Navigation Links */}
              <nav className="space-y-2" aria-label="Mobile Navigation Menu">
                {navItems.map((item, idx) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{
                        duration: 0.38,
                        delay: 0.06 + idx * 0.045,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      onClick={() => handleSelectTab(item.id)}
                      className={`tactile-press w-full p-4 rounded-2xl flex items-center justify-between gap-3 text-left transition-colors ${
                        isActive
                          ? 'bg-appleInk text-white shadow-md'
                          : 'bg-appleBg/80 hover:bg-black/[0.06] text-appleInk'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            isActive ? 'bg-white/15 text-white' : 'bg-white text-appleInk shadow-sm'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-display font-bold text-base leading-tight">
                            {item.label}
                          </div>
                          <div
                            className={`text-xs mt-0.5 truncate ${
                              isActive ? 'text-white/70' : 'text-appleSub'
                            }`}
                          >
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                      {item.badge !== undefined && (
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold tabular-nums shrink-0 ${
                            isActive ? 'bg-white/20 text-white' : item.badgeTone
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </nav>

              {/* Drawer CTA */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                <button
                  onClick={() => {
                    onCloseMenu();
                    onOpenCreateHabit();
                  }}
                  className="tactile-press w-full min-h-[50px] py-3.5 rounded-full bg-appleAccent hover:bg-appleAccentHover text-white font-display font-bold text-sm flex items-center justify-center gap-2 shadow-[0_10px_24px_-8px_rgba(0,113,227,0.5)]"
                >
                  <IconPlus className="w-4 h-4" />
                  <span>Create New Habit</span>
                </button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
