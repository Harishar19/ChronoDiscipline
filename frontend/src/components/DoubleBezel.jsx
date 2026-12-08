import { motion } from 'framer-motion';

/**
 * Apple-style Machined Double-Bezel (Doppelrand) Container
 * Outer shell provides subtle recess + hairline ring; inner core holds elevated surface + concentric radius.
 */
export function DoubleBezel({
  children,
  className = '',
  innerClassName = '',
  outerTint = 'bg-black/[0.03] ring-1 ring-black/[0.045]',
  innerBg = 'bg-white/95',
  hoverLift = false,
  delay = 0,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.48, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={hoverLift ? { y: -2, transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] } } : undefined}
      className={`p-1.5 rounded-[1.75rem] sm:rounded-[2rem] ${outerTint} ${className}`}
    >
      <div
        className={`rounded-[calc(1.75rem-0.375rem)] sm:rounded-[calc(2rem-0.375rem)] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_10px_28px_-12px_rgba(15,23,42,0.08)] ${innerBg} ${innerClassName}`}
      >
        {children}
      </div>
    </motion.div>
  );
}

/**
 * Animated Circular SVG Progress Ring
 */
export function ProgressRing({
  pct = 0,
  label = '',
  trackClass = 'text-black/[0.06]',
  strokeClass = 'text-appleAccent',
  labelClass = 'text-appleAccent',
  sizeClass = 'w-12 h-12 sm:w-16 sm:h-16',
}) {
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <div className={`relative ${sizeClass} flex items-center justify-center shrink-0`}>
      <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
        <path
          className={trackClass}
          strokeWidth="3.2"
          stroke="currentColor"
          fill="none"
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
        />
        <motion.path
          className={strokeClass}
          strokeWidth="3.2"
          strokeLinecap="round"
          stroke="currentColor"
          fill="none"
          initial={{ strokeDasharray: '0, 100' }}
          animate={{ strokeDasharray: `${clamped}, 100` }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
        />
      </svg>
      <span className={`absolute text-[10px] sm:text-xs font-bold tracking-tight ${labelClass}`}>
        {label}
      </span>
    </div>
  );
}
