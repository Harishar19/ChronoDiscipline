import { motion } from 'framer-motion';
import { GlassCard } from './Ui';
import { revealVariants } from './motion';

export function DoubleBezel({
  children,
  className = '',
  innerClassName = '',
  outerTint,
  innerBg,
  hoverLift = false,
  delay = 0,
}) {
  return (
    <motion.div
      variants={revealVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.06 }}
      transition={{ delay }}
      className={className}
    >
      <GlassCard
        data-hover={hoverLift ? 'true' : undefined}
        className="h-full overflow-hidden p-1.5"
      >
        <div className={`relative z-10 h-full rounded-[18px] ${innerBg || 'bg-white/95'} ${innerClassName}`}>
          {children}
        </div>
      </GlassCard>
    </motion.div>
  );
}

export function ProgressRing({
  pct = 0,
  label = '',
  trackClass = 'text-white/15',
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
          whileInView={{ strokeDasharray: `${clamped}, 100` }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
        />
      </svg>
      <span className={`absolute text-[10px] sm:text-xs font-bold tracking-tight ${labelClass}`}>
        {label}
      </span>
    </div>
  );
}
