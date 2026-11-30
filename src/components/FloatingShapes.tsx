import { motion } from 'framer-motion';

interface FloatingShapesProps {
  variant?: 'splash' | 'arena';
}

/**
 * Dekorasi bentuk kotak rounded transparan melayang untuk latar Splash dan Arena.
 */
export function FloatingShapes({ variant = 'splash' }: FloatingShapesProps) {
  const boxClass =
    variant === 'splash'
      ? 'bg-white/10 border border-white/10'
      : 'bg-blue-400/5 border border-cyan-400/10';

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <motion.div
        animate={{ y: [0, -10, 0], rotate: [12, 16, 12] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute -top-6 -right-4 w-24 h-24 rounded-3xl ${boxClass}`}
      />
      <motion.div
        animate={{ y: [0, 8, 0], rotate: [-10, -15, -10] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute top-14 right-12 w-14 h-14 rounded-2xl ${boxClass}`}
      />
      <motion.div
        animate={{ y: [0, 12, 0], rotate: [8, 4, 8] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute bottom-24 -left-6 w-20 h-20 rounded-3xl ${boxClass}`}
      />
      <motion.div
        animate={{ y: [0, -8, 0], rotate: [-14, -10, -14] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute bottom-10 left-10 w-12 h-12 rounded-2xl ${boxClass}`}
      />
    </div>
  );
}
