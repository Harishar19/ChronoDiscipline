export const revealVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

export const staggerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

export const springTransition = { type: 'spring', stiffness: 400, damping: 25 };
