import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

const stickers = import.meta.glob('../assets/stickers/*.{png,webp,svg}', {
  eager: true,
  import: 'default',
  query: '?url',
});

const stickerAliases = {
  hero: ['hero.webp', 'hero.png', 'hero.svg', 'overview.png'],
  'progress-hero': ['progress-hero.webp', 'progress-hero.png', 'progress-hero.svg', 'progress.png'],
};

export function Sticker({ name, className = '' }) {
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const parallaxY = useTransform(scrollY, [0, 1200], [0, -22], { clamp: false });
  const fileNames = stickerAliases[name] || [`${name}.png`, `${name}.webp`, `${name}.svg`];
  const src = fileNames
    .map((fileName) => stickers[`../assets/stickers/${fileName}`])
    .find(Boolean);

  if (!src) return null;

  return (
    <motion.div
      className={`sticker-slot ${className}`}
      aria-hidden="true"
      style={reduceMotion ? undefined : { y: parallaxY }}
    >
      <motion.div
        className="h-full w-full"
        whileInView={reduceMotion ? undefined : { y: [0, -5, 0] }}
        viewport={{ once: false, amount: 0.1 }}
        transition={reduceMotion ? undefined : { duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <img src={src} alt="" className="h-full w-full object-contain" />
      </motion.div>
    </motion.div>
  );
}
