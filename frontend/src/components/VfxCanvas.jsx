import { useEffect, useRef } from 'react';

/**
 * Celebratory Canvas Particle Burst Overlay
 * Triggered via custom window event 'chrono:confetti'
 */
export function VfxCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    let rafId = null;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const spawnBurst = () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;

      const palette = ['#0071E3', '#10B981', '#F59E0B', '#0EA5E9', '#1D1D1F'];
      const cx = window.innerWidth * 0.5;
      const cy = window.innerHeight * 0.42;
      for (let i = 0; i < 65; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 4 + Math.random() * 9;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 3,
          size: 5 + Math.random() * 5,
          color: palette[i % palette.length],
          alpha: 1,
          rotation: Math.random() * 360,
          vRot: (Math.random() - 0.5) * 12,
        });
      }
    };

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (particles.length > 0) {
        particles = particles.filter((p) => p.alpha > 0.02);
        particles.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.28;
          p.alpha *= 0.965;
          p.rotation += p.vRot;

          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        });
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('chrono:confetti', spawnBurst);
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('chrono:confetti', spawnBurst);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-50" />;
}

export function triggerConfettiBurst() {
  window.dispatchEvent(new CustomEvent('chrono:confetti'));
}
