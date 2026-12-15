import { tokens } from '../theme/tokens';

interface CircularTimerProps {
  timeLeft: number;
  totalTime: number;
  variant?: 'arena' | 'light';
}

/**
 * Timer hitung mundur berbentuk lingkaran yang berubah merah di 5 detik terakhir.
 */
export function CircularTimer({ timeLeft, totalTime, variant = 'arena' }: CircularTimerProps) {
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const ratio = totalTime > 0 ? Math.max(0, Math.min(1, timeLeft / totalTime)) : 0;
  const strokeDashoffset = circumference * (1 - ratio);
  const isUrgent = timeLeft <= 5;

  const strokeColor = isUrgent
    ? variant === 'arena'
      ? tokens.colors.wrong
      : '#E11D48'
    : variant === 'arena'
    ? tokens.colors.cyan
    : tokens.colors.primary;
  const trackColor =
    variant === 'arena' ? 'rgba(148, 163, 184, 0.2)' : 'rgba(37, 99, 235, 0.14)';

  return (
    <div
      className={`relative inline-flex items-center justify-center w-12 h-12 ${
        isUrgent ? 'animate-pulse' : ''
      }`}
      aria-label={`Sisa waktu ${timeLeft} detik`}
    >
      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 44 44">
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth="4"
        />
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: 'stroke-dashoffset 0.35s linear, stroke 0.2s ease' }}
        />
      </svg>
      <span
        className={`absolute font-mono text-xs font-extrabold ${
          isUrgent
            ? variant === 'arena'
              ? 'text-[#FB7185]'
              : 'text-rose-600'
            : variant === 'arena'
            ? 'text-white'
            : 'text-[#0F1A3D]'
        }`}
      >
        {timeLeft}
      </span>
    </div>
  );
}
