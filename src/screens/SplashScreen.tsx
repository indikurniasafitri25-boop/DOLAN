import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { DolanLogo, UnuhaBadge } from '../components/DolanLogo';
import { FloatingShapes } from '../components/FloatingShapes';
import { tokens } from '../theme/tokens';

interface SplashScreenProps {
  onComplete: () => void;
}

/**
 * Layar 1: Splash screen dengan animasi logo, progress bar halus, dan footer UNUHA.
 */
export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 2200;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    const navTimeout = window.setTimeout(() => {
      onComplete();
    }, duration + 180);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(navTimeout);
    };
  }, [onComplete]);

  return (
    <div
      className="relative flex flex-col items-center justify-between h-full w-full px-6 py-10 text-white overflow-hidden"
      style={{ background: tokens.gradients.splash }}
    >
      <FloatingShapes variant="splash" />

      {/* Spacer atas */}
      <div className="h-6" />

      {/* Konten utama tengah */}
      <motion.div
        initial={{ scale: 0.78, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center text-center"
      >
        <DolanLogo size="lg" />

        <h1 className="font-display font-extrabold text-4xl tracking-tight mt-6">DOLAN</h1>
        <p className="text-sm text-blue-50/95 font-medium mt-2 max-w-[230px] leading-snug">
          Digital Olah Logika Ajar Nusantara
        </p>

        <button
          type="button"
          onClick={onComplete}
          className="mt-5 min-h-[44px] px-5 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 backdrop-blur-sm text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-all active:scale-95"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#FBBF24]" />
          Main sambil mikir
        </button>

        {/* Progress bar tipis */}
        <div className="mt-8 w-44" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-1.5 w-full rounded-full bg-white/25 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-[11px] text-blue-100/85 mt-2 font-medium">
            Menyiapkan ruang belajar...
          </p>
        </div>
      </motion.div>

      {/* Footer UNUHA */}
      <motion.footer
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.45 }}
        className="relative z-10 flex flex-col items-center text-center gap-2"
      >
        <UnuhaBadge />
        <div className="space-y-0.5">
          <p className="text-[11px] text-blue-100/90">Dikembangkan oleh</p>
          <p className="font-display text-xs font-bold text-white leading-snug max-w-[260px]">
            Pendidikan Teknologi Informasi Universitas Nurul Huda
          </p>
        </div>
      </motion.footer>
    </div>
  );
}
