import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const COLORS = ['#F5B731', '#6366F1', '#9B5DE5', '#F26B5B', '#10B981'];

export function VfxCanvas() {
  const [bursts, setBursts] = useState([]);
  const nextId = useRef(0);
  const timers = useRef(new Set());
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const spawnBurst = () => {
      if (reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const id = nextId.current++;
      setBursts((current) => [...current.slice(-1), id]);
      const timer = window.setTimeout(() => {
        setBursts((current) => current.filter((burstId) => burstId !== id));
        timers.current.delete(timer);
      }, 1200);
      timers.current.add(timer);
    };

    window.addEventListener('chrono:confetti', spawnBurst);
    return () => {
      window.removeEventListener('chrono:confetti', spawnBurst);
      timers.current.forEach((timer) => window.clearTimeout(timer));
      timers.current.clear();
    };
  }, [reduceMotion]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[70]" aria-hidden="true">
      {bursts.map((id) => (
        <motion.svg
          key={id}
          className="h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 1.15, ease: 'easeOut' }}
        >
          {Array.from({ length: 28 }, (_, index) => {
            const angle = (Math.PI * 2 * index) / 28;
            const distance = 20 + (index % 4) * 4;
            const x = 50 + Math.cos(angle) * distance;
            const y = 42 + Math.sin(angle) * distance;
            const color = COLORS[index % COLORS.length];
            const delay = (index % 7) * 0.012;

            if (index % 3 === 0) {
              return (
                <motion.path
                  key={index}
                  d="M0 -2.8 L0.8 -0.8 L2.8 0 L0.8 0.8 L0 2.8 L-0.8 0.8 L-2.8 0 L-0.8 -0.8 Z"
                  fill={color}
                  initial={{ x: 50, y: 42, scale: 0, rotate: 0 }}
                  animate={{ x, y, scale: 1, rotate: 120 + index * 8 }}
                  transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
                />
              );
            }

            return (
              <motion.rect
                key={index}
                x={48}
                y={41}
                width={index % 2 === 0 ? 2 : 1.4}
                height={index % 2 === 0 ? 3.2 : 2}
                rx="0.6"
                fill={color}
                initial={{ x: 48, y: 41, scale: 0, rotate: 0 }}
                animate={{ x, y, scale: 1, rotate: 90 + index * 11 }}
                transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
              />
            );
          })}
        </motion.svg>
      ))}
    </div>
  );
}

export function triggerConfettiBurst() {
  window.dispatchEvent(new CustomEvent('chrono:confetti'));
}
