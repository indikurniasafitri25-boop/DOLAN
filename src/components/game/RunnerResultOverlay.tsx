import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Coins,
  Compass,
  Home,
  RotateCcw,
  Sparkles,
  Star,
  Timer,
} from 'lucide-react';
import { RunnerSessionResult } from '../../game/types';
import { WORLD_MAP } from '../../game/worlds';
import { useConfetti } from '../../hooks/useConfetti';
import { useCountUp } from '../../hooks/useCountUp';
import { CharacterAvatarIcon } from './CharacterAvatarIcon';
import { MathReviewModal } from './MathReviewModal';

interface RunnerResultOverlayProps {
  result: RunnerSessionResult;
  highestLevelReached: number;
  hasNextLevel: boolean;
  nextLevelLabel: string;
  onReplay: () => void;
  onNextLevel: () => void;
  onBackToMenu: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Halaman hasil permainan: Game Over (nyawa habis) atau Kemenangan Level.
 * Menampilkan skor akhir count-up, rincian rumus skor, bintang, XP, dan pembahasan.
 */
export function RunnerResultOverlay({
  result,
  highestLevelReached,
  hasNextLevel,
  nextLevelLabel,
  onReplay,
  onNextLevel,
  onBackToMenu,
}: RunnerResultOverlayProps) {
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const isVictory = result.outcome === 'victory';
  const animatedScore = useCountUp(result.scoreBreakdown.totalScore, 950);
  const { firePodiumConfetti } = useConfetti();
  const world = WORLD_MAP[result.worldId];

  useEffect(() => {
    if (isVictory) {
      firePodiumConfetti();
    }
  }, [firePodiumConfetti, isVictory]);

  const b = result.scoreBreakdown;

  return (
    <div className="absolute inset-0 z-30 bg-slate-950/88 backdrop-blur-md flex flex-col justify-between p-5 text-white overflow-y-auto no-scrollbar">
      <div className="space-y-4">
        {/* Header Status */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center space-y-2 pt-2"
        >
          <CharacterAvatarIcon characterId={result.characterId} isVictory={isVictory} />

          <h1 className="font-display font-extrabold text-2xl tracking-tight">
            {isVictory ? 'SELAMAT! LEVEL SELESAI' : 'GAME OVER'}
          </h1>
          <p className="text-xs text-slate-300">
            {world.name} · Level {result.level}
          </p>

          {/* Bintang kemenangan */}
          {isVictory && (
            <div className="flex items-center justify-center gap-2 pt-1" aria-label={`Meraih ${result.stars} bintang`}>
              {[1, 2, 3].map((idx) => (
                <motion.div
                  key={idx}
                  initial={{ scale: 0, rotate: -25 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.15 * idx, type: 'spring' }}
                >
                  <Star
                    className={`w-8 h-8 ${
                      idx <= result.stars
                        ? 'text-[#FBBF24] fill-[#FBBF24] drop-shadow-[0_0_10px_rgba(251,191,36,0.65)]'
                        : 'text-slate-600 fill-slate-800'
                    }`}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Kartu Skor Akhir Besar + Rincian Nyata */}
        <motion.section
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="arena-card rounded-3xl p-4 space-y-3"
        >
          <div className="text-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
              Skor Akhir
            </span>
            <div className="font-display font-extrabold text-4xl text-[#FBBF24] mt-0.5">
              {animatedScore}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] border-t border-slate-700/70 pt-3">
            <div className="flex justify-between text-slate-300">
              <span>Jarak ({result.distanceMeters}m)</span>
              <span className="font-bold text-white">+{b.distanceScore}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Koin ({result.coinsCollected})</span>
              <span className="font-bold text-white">+{b.coinScore}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Matematika ({result.mathCorrect}×)</span>
              <span className="font-bold text-white">+{b.mathScore}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Bonus Misi</span>
              <span className="font-bold text-emerald-300">+{b.missionBonus}</span>
            </div>
            <div className="flex justify-between text-slate-300 col-span-2">
              <span>Bonus Penyelesaian Level</span>
              <span className="font-bold text-amber-300">+{b.levelBonus}</span>
            </div>
          </div>
        </motion.section>

        {/* Grid Statistik Sesi */}
        <section className="grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-slate-900/80 border border-slate-700/70 p-2.5 text-center">
            <Coins className="w-4 h-4 text-[#FBBF24] mx-auto" />
            <div className="font-display font-extrabold text-sm mt-1">
              +{result.coinsCollected}
            </div>
            <div className="text-[10px] text-slate-300">Koin</div>
          </div>
          <div className="rounded-2xl bg-slate-900/80 border border-slate-700/70 p-2.5 text-center">
            <Compass className="w-4 h-4 text-[#22D3EE] mx-auto" />
            <div className="font-display font-extrabold text-sm mt-1">
              {result.distanceMeters}m
            </div>
            <div className="text-[10px] text-slate-300">Jarak</div>
          </div>
          <div className="rounded-2xl bg-slate-900/80 border border-slate-700/70 p-2.5 text-center">
            <Sparkles className="w-4 h-4 text-[#34D399] mx-auto" />
            <div className="font-display font-extrabold text-sm mt-1">
              +{result.xpEarned} XP
            </div>
            <div className="text-[10px] text-slate-300">XP Diperoleh</div>
          </div>
        </section>

        <div className="rounded-2xl bg-slate-900/75 border border-slate-800 px-3.5 py-2.5 flex items-center justify-between text-xs text-slate-200">
          <span>
            Soal: <strong className="text-[#34D399]">{result.mathCorrect} benar</strong> ·{' '}
            <strong className="text-[#FB7185]">{result.mathWrong} salah</strong>
          </span>
          <span className="inline-flex items-center gap-1 text-slate-300">
            <Timer className="w-3.5 h-3.5" />
            {formatDuration(result.durationSec)} · Lv Maks {highestLevelReached}
          </span>
        </div>
      </div>

      {/* Tombol Aksi */}
      <div className="space-y-2.5 pt-4">
        {isVictory && hasNextLevel && (
          <button
            type="button"
            onClick={onNextLevel}
            className="w-full min-h-[48px] rounded-2xl bg-[#34D399] hover:bg-emerald-400 text-[#0F1A3D] font-display font-extrabold text-sm inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
          >
            <span>{nextLevelLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={onReplay}
          className="w-full min-h-[48px] rounded-2xl bg-[#F97316] hover:bg-orange-500 text-white font-display font-extrabold text-sm shadow-orange-glow inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
        >
          <RotateCcw className="w-4 h-4" />
          {isVictory ? 'Main Lagi' : 'ULANGI PERMAINAN'}
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setIsReviewOpen(true)}
            className="min-h-[44px] rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white inline-flex items-center justify-center gap-1.5"
          >
            <BookOpen className="w-4 h-4 text-[#22D3EE]" />
            Lihat Pembahasan
          </button>

          <button
            type="button"
            onClick={onBackToMenu}
            className="min-h-[44px] rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white inline-flex items-center justify-center gap-1.5"
          >
            <Home className="w-4 h-4" />
            KEMBALI KE MENU LATIHAN
          </button>
        </div>
      </div>

      <MathReviewModal
        isOpen={isReviewOpen}
        records={result.answeredQuestions}
        onClose={() => setIsReviewOpen(false)}
      />
    </div>
  );
}
