import { Fragment, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { springTransition } from './motion';
import { Sticker } from './Sticker';

export function GlassCard({ children, className = '', as: Component = 'div', ...props }) {
  const canTilt = props['data-hover'] === 'true';
  const reduceMotion = useReducedMotion();

  const handlePointerMove = (event) => {
    props.onPointerMove?.(event);
    if (!canTilt || reduceMotion || event.pointerType !== 'mouse') return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const rotateX = (0.5 - y) * 8;
    const rotateY = (x - 0.5) * 8;
    event.currentTarget.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    event.currentTarget.style.backgroundImage = `radial-gradient(360px circle at ${x * 100}% ${y * 100}%, rgba(99, 102, 241, 0.07), transparent 70%)`;
  };

  const handlePointerLeave = (event) => {
    props.onPointerLeave?.(event);
    event.currentTarget.style.transform = '';
    event.currentTarget.style.backgroundImage = '';
  };

  return (
    <Component
      className={`glass-card ${className}`}
      {...props}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}
    </Component>
  );
}

export function PillButton({
  children,
  variant = 'primary',
  className = '',
  ...props
}) {
  const reduceMotion = useReducedMotion();
  const x = useSpring(useMotionValue(0), springTransition);
  const y = useSpring(useMotionValue(0), springTransition);

  const handlePointerMove = (event) => {
    props.onPointerMove?.(event);
    if (reduceMotion || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set(Math.max(-8, Math.min(8, (event.clientX - rect.left - rect.width / 2) * 0.08)));
    y.set(Math.max(-6, Math.min(6, (event.clientY - rect.top - rect.height / 2) * 0.08)));
  };

  const handlePointerLeave = (event) => {
    props.onPointerLeave?.(event);
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      style={{ x, y }}
      whileTap={{ scale: 0.97 }}
      transition={springTransition}
      className={`pill-button pill-button--${variant} ${className}`}
      {...props}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}
    </motion.button>
  );
}

export function Badge({ children, tone = 'neutral', className = '' }) {
  return <span className={`status-badge status-badge--${tone} ${className}`}>{children}</span>;
}

export function ProgressBar({ value = 0, className = '', fillClassName = '' }) {
  const percent = Math.max(0, Math.min(100, value));
  return (
    <div
      className={`progress-track ${className}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <motion.div
        className={`progress-fill ${fillClassName}`}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: percent / 100 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'left' }}
      />
    </div>
  );
}

export function SectionTitle({ eyebrow, title, accent, description, className = '' }) {
  return (
    <div className={className}>
      {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
      <h2 className="section-title">
        {title}{' '}
        {accent && <em>{accent}</em>}
      </h2>
      {description && <p className="section-description">{description}</p>}
    </div>
  );
}

export function ScreenHero({
  eyebrow,
  title,
  accent,
  description,
  action,
  sticker,
  artClassName = '',
}) {
  const words = [
    ...title.trim().split(/\s+/).map((text) => ({ text, accent: false })),
    ...accent.trim().split(/\s+/).map((text) => ({ text, accent: true })),
  ];

  return (
    <section className="story-hero">
      {eyebrow && (
        <p className="mb-3 font-navigation text-xs font-semibold uppercase tracking-[0.12em] text-appleSub sm:text-sm">
          {eyebrow}
        </p>
      )}
      <h1 className="story-hero__title font-display">
        {words.map((word, index) => (
          <Fragment key={`${word.text}-${index}`}>
          <span className="inline-block overflow-hidden align-bottom pb-[0.06em]">
            <motion.span
              className={`inline-block ${word.accent ? 'text-[#B07808] italic' : ''}`}
              initial={{ opacity: 0, y: '110%' }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: index * 0.055,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {word.text}
            </motion.span>
          </span>
          {index < words.length - 1 ? ' ' : ''}
          </Fragment>
        ))}
      </h1>
      {description && <p className="story-hero__subtitle mt-4">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
      {sticker && <Sticker name={sticker} className={`hero-art ${artClassName}`} />}
    </section>
  );
}

export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
  sticker = 'empty-state',
  className = '',
}) {
  return (
    <div className={`empty-state ${className}`}>
      <Sticker name={sticker} className="empty-state__art" />
      <h3 className="empty-state__title">{title}</h3>
      <p className="empty-state__message">{message}</p>
      {actionLabel && onAction && (
        <PillButton type="button" variant="outline" className="mt-1" onClick={onAction}>
          {actionLabel}
        </PillButton>
      )}
    </div>
  );
}

export function CountUp({ value = 0, suffix = '' }) {
  const [displayValue, setDisplayValue] = useState(0);
  const reduceMotion = useReducedMotion();
  const count = useSpring(0, { stiffness: 120, damping: 24 });

  useEffect(() => {
    count.set(value);
  }, [count, reduceMotion, value]);

  useMotionValueEvent(count, 'change', (latest) => {
    setDisplayValue(Math.round(latest));
  });

  return <>{reduceMotion ? value : displayValue}{suffix}</>;
}

export function Sheet({ open, onClose, children, className = '', ariaLabel = 'Dialog' }) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onCloseRef.current();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="sheet-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            className={`sheet-panel ${className}`}
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            transition={springTransition}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sheet-grabber" aria-hidden="true" />
            {children}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
