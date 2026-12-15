import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpCircle,
  CheckCircle2,
  Coins,
  Compass,
  Heart,
  Magnet,
  Pause,
  Shield,
  Sparkles,
  Volume2,
  VolumeX,
  XCircle,
  Zap,
} from 'lucide-react';
import { PowerUpType, RunnerHudState } from '../../game/types';
import { WORLD_MAP } from '../../game/worlds';

interface GameHudProps {
  hud: RunnerHudState;
  isMuted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onAnswerMath: (lane: 0 | 1 | 2) => void;
  onDismissMathFeedback: () => void;
}

const POWER_UI: Record<
  PowerUpType,
  { label: string; colorClass: string; icon: typeof Magnet }
> = {
  magnet: {
    label: 'Magnet',
    colorClass: 'bg-pink-500/85 border-pink-300 text-white',
    icon: Magnet,
  },
  shield: {
    label: 'Perisai',
    colorClass: 'bg-cyan-500/85 border-cyan-200 text-slate-950',
    icon: Shield,
  },
  'double-coin': {
    label: '2× Koin',
    colorClass: 'bg-amber-400/90 border-amber-200 text-slate-950',
    icon: Sparkles,
  },
  'speed-boost': {
    label: 'Speed',
    colorClass: 'bg-orange-500/90 border-orange-200 text-white',
    icon: Zap,
  },
  'jump-boost': {
    label: 'Lompat+',
    colorClass: 'bg-emerald-400/90 border-emerald-200 text-slate-950',
    icon: ArrowUpCircle,
  },
};

/**
 * HUD minimalis & modern selama bermain 3D Endless Runner:
 * skor, koin, 3 nyawa hati, progress jarak, level/area, misi matematika, dan power-up.
 */
export function GameHud({
  hud,
  isMuted,
  onToggleMute,
  onPause,
  onAnswerMath,
  onDismissMathFeedback,
}: GameHudProps) {
  const world = WORLD_MAP[hud.worldId];
  const progressPct = Math.min(
    100,
    Math.round((hud.distanceMeters / Math.max(1, hud.targetDistance)) * 100)
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-2.5">
      {/* Bagian Atas HUD */}
      <div className="space-y-1.5">
        {/* Baris 1: Nyawa Hati, Skor & Koin, Kontrol */}
        <div className="flex items-center justify-between gap-1.5">
          {/* 3 Nyawa Hati + Level */}
          <div className="flex items-center gap-1.5">
            <div
              className="inline-flex items-center gap-0.5 px-2 py-1 rounded-full bg-slate-950/60 backdrop-blur-md border border-white/15"
              aria-label={`Sisa nyawa ${hud.lives} dari ${hud.maxLives}`}
            >
              {Array.from({ length: hud.maxLives }).map((_, idx) => {
                const alive = idx < hud.lives;
                return (
                  <Heart
                    key={idx}
                    className={`w-3.5 h-3.5 transition-all ${
                      alive
                        ? 'text-[#FB7185] fill-[#FB7185] scale-100'
                        : 'text-slate-600 fill-slate-800 scale-90'
                    }`}
                  />
                );
              })}
            </div>
            <span className="px-2 py-0.5 rounded-full bg-slate-950/55 text-[10px] font-bold text-slate-200 whitespace-nowrap">
              Lv {hud.level}
            </span>
          </div>

          {/* Skor & Koin */}
          <div className="flex items-center gap-1">
            <div className="px-2.5 py-0.5 rounded-full bg-slate-950/65 backdrop-blur-md border border-white/15 flex items-center gap-1">
              <span className="text-[9px] font-semibold text-slate-300">SKOR</span>
              <span className="font-display font-extrabold text-xs text-white">
                {hud.score}
              </span>
            </div>

            <div className="px-2 py-0.5 rounded-full bg-slate-950/65 backdrop-blur-md border border-amber-400/35 flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-[#FBBF24]" />
              <span className="font-display font-extrabold text-xs text-[#FBBF24]">
                {hud.coins}
              </span>
            </div>
          </div>

          {/* Tombol Audio & Pause */}
          <div className="pointer-events-auto flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Nyalakan suara' : 'Bisukan suara'}
              className="w-9 h-9 rounded-xl bg-slate-950/65 hover:bg-slate-900 backdrop-blur-md border border-white/15 text-white flex items-center justify-center active:scale-95 transition-all"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-300" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={onPause}
              aria-label="Jeda permainan"
              className="w-9 h-9 rounded-xl bg-slate-950/65 hover:bg-slate-900 backdrop-blur-md border border-white/15 text-white flex items-center justify-center active:scale-95 transition-all"
            >
              <Pause className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Baris 2: Progress Jarak + Misi Matematika */}
        <div className="rounded-xl bg-slate-950/55 backdrop-blur-md border border-white/15 px-2.5 py-1.5 space-y-1">
          <div className="flex items-center justify-between text-[10px] font-semibold text-slate-200 gap-2">
            <span className="inline-flex items-center gap-1 truncate">
              <Compass className="w-3 h-3 text-[#22D3EE] shrink-0" />
              {hud.distanceMeters}m/{hud.targetDistance}m · {world.name}
              {hud.areaName && (
                <span className="px-1.5 py-0.2 rounded bg-cyan-400/20 text-[#22D3EE] text-[9px]">
                  {hud.areaName}
                </span>
              )}
            </span>
            <span
              className={`shrink-0 ${
                hud.missionCompleted ? 'text-[#34D399] font-bold' : 'text-amber-300 font-bold'
              }`}
            >
              Misi {hud.mathCorrect}/{hud.missionTarget}
              {hud.missionCompleted ? ' ✓' : ''}
            </span>
          </div>
          <div className="h-1 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#22D3EE] to-[#3B82F6] transition-all duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Power-up aktif */}
        {hud.activePowerUps.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {hud.activePowerUps.map((p) => {
              const cfg = POWER_UI[p.type];
              const Icon = cfg.icon;
              return (
                <div
                  key={p.type}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-extrabold shadow-sm ${cfg.colorClass}`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{cfg.label}</span>
                  <span className="font-mono">{Math.ceil(p.remainingSec)}s</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Panel Pertanyaan Matematika Compact & Transparan tepat di bawah HUD atas */}
        <AnimatePresence>
          {hud.activeMath && (
            <motion.div
              key={hud.activeMath.question.id}
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto w-full max-w-[285px] sm:max-w-[320px] mx-auto rounded-2xl bg-slate-950/55 backdrop-blur-md border border-cyan-400/45 shadow-lg px-2.5 py-1.5 text-white space-y-1"
            >
              <div className="flex items-center justify-between gap-2 text-[9px] font-bold">
                <span className="text-[#22D3EE] uppercase tracking-wider truncate">
                  {hud.activeMath.question.topic}
                </span>
                <span className="text-amber-300 shrink-0">Pilih jawaban</span>
              </div>

              <p className="font-display font-bold text-[11px] leading-snug text-white line-clamp-2">
                {hud.activeMath.question.prompt}
              </p>

              <div className="grid grid-cols-3 gap-1.5">
                {([0, 1, 2] as const).map((laneIdx) => (
                  <button
                    key={laneIdx}
                    type="button"
                    onClick={() => onAnswerMath(laneIdx)}
                    className="min-h-[28px] px-1.5 py-0.5 rounded-lg bg-white/15 hover:bg-cyan-400/30 active:scale-95 border border-white/20 text-[11px] font-extrabold text-white truncate transition-all"
                  >
                    {hud.activeMath!.question.options[laneIdx]}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pop-up Tengah Layar: Deskripsi Benar/Salah + Penjelasan Lengkap */}
      </div>

      <AnimatePresence>
        {hud.mathFeedback && (
          <motion.div
            key={hud.mathFeedback.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-auto absolute inset-0 z-30 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 10 }}
              transition={{ duration: 0.22 }}
              className={`w-full max-w-[330px] rounded-3xl p-4 shadow-2xl border space-y-3 ${
                hud.mathFeedback.isCorrect
                  ? 'bg-emerald-950/95 border-[#34D399] text-white'
                  : 'bg-rose-950/95 border-[#FB7185] text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                    hud.mathFeedback.isCorrect
                      ? 'bg-[#34D399] text-slate-950'
                      : 'bg-[#FB7185] text-slate-950'
                  }`}
                >
                  {hud.mathFeedback.isCorrect ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : (
                    <XCircle className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-sm leading-tight">
                    {hud.mathFeedback.title}
                  </h3>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    Jawabanmu: <strong className="text-white">{hud.mathFeedback.chosenAnswer}</strong>
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-black/25 border border-white/15 p-3 space-y-1">
                <div className="text-[11px] font-bold text-[#22D3EE]">
                  Jawaban Benar: {hud.mathFeedback.correctAnswer}
                </div>
                <p className="text-xs text-slate-100 leading-relaxed">
                  {hud.mathFeedback.description}
                </p>
              </div>

              <button
                type="button"
                onClick={onDismissMathFeedback}
                className="w-full min-h-[44px] rounded-2xl bg-[#F97316] hover:bg-orange-500 text-white font-display font-extrabold text-xs shadow-orange-glow active:scale-[0.98] transition-all"
              >
                Lanjut Lari
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bagian Tengah & Bawah: Banner Transisi Dunia/Area & Toast Umpan Balik */}
      <div className="flex flex-col items-center gap-2 pb-2">
        <AnimatePresence>
          {hud.transitionBanner && (
            <motion.div
              key={hud.transitionBanner.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="rounded-2xl bg-slate-950/80 backdrop-blur-md border border-white/20 px-4 py-2 text-center text-white shadow-xl"
            >
              <div className="font-display font-extrabold text-sm text-[#22D3EE]">
                {hud.transitionBanner.title}
              </div>
              <div className="text-[11px] text-slate-200">{hud.transitionBanner.subtitle}</div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {hud.feedbackBanner && (
            <motion.div
              key={hud.feedbackBanner.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold shadow-lg border ${
                hud.feedbackBanner.tone === 'good'
                  ? 'bg-emerald-500/90 border-emerald-200 text-slate-950'
                  : hud.feedbackBanner.tone === 'bad'
                  ? 'bg-rose-500/90 border-rose-200 text-white'
                  : hud.feedbackBanner.tone === 'warn'
                  ? 'bg-amber-400/95 border-amber-200 text-slate-950'
                  : 'bg-cyan-400/95 border-cyan-100 text-slate-950'
              }`}
            >
              {hud.feedbackBanner.text}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="rounded-full bg-slate-950/45 backdrop-blur-xs px-3 py-1 text-[10px] font-medium text-slate-200">
          Geser / Panah: Jalur · Atas/Spasi: Lompat · Bawah: Slide
        </div>
      </div>
    </div>
  );
}
