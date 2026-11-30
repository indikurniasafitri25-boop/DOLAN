import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Crown, Flame, Home, RotateCcw, Trophy } from 'lucide-react';
import { FloatingShapes } from '../components/FloatingShapes';
import { useConfetti } from '../hooks/useConfetti';
import { tokens } from '../theme/tokens';
import { QuizMode, StudentParticipant } from '../types/dolan';

interface QuizSummaryScreenProps {
  mode: QuizMode;
  title: string;
  leaderboard: StudentParticipant[];
  totalPoints: number;
  correctCount: number;
  totalQuestions: number;
  bestStreak: number;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

/**
 * Layar 6: Akhir kuis dengan podium top 3, daftar peringkat siswa lainnya, dan konfeti.
 */
export function QuizSummaryScreen({
  mode,
  title,
  leaderboard,
  totalPoints,
  correctCount,
  totalQuestions,
  bestStreak,
  onPlayAgain,
  onGoHome,
}: QuizSummaryScreenProps) {
  const { firePodiumConfetti } = useConfetti();

  useEffect(() => {
    firePodiumConfetti();
  }, [firePodiumConfetti]);

  const topThree = leaderboard.slice(0, 3);
  const restStudents = leaderboard.slice(3);
  const first = topThree[0];
  const second = topThree[1];
  const third = topThree[2];
  const accuracyPct =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return (
    <div
      className="relative h-full w-full flex flex-col justify-between px-5 pt-5 pb-5 text-white overflow-y-auto no-scrollbar"
      style={{ background: tokens.gradients.arenaBg }}
    >
      <FloatingShapes variant="arena" />

      <div className="relative z-10 space-y-5">
        {/* Header Selesai */}
        <header className="text-center space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/35 text-xs font-bold text-[#FBBF24]">
            <Trophy className="w-3.5 h-3.5" />
            <span>{mode === 'arena' ? 'ASALink Arena Selesai' : 'Latihan Selesai'}</span>
          </div>
          <h1 className="font-display font-extrabold text-xl mt-1">{title}</h1>
          <p className="text-xs text-slate-300">
            Papan peringkat akhir siswa yang bergabung
          </p>
        </header>

        {/* Podium Top 3 */}
        <section aria-label="Podium 3 besar" className="grid grid-cols-3 items-end gap-2 pt-3">
          {/* Juara 2 */}
          {second && (
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.15 }}
              className="flex flex-col items-center text-center"
            >
              <div
                className="w-11 h-11 rounded-full border-2 border-slate-300 flex items-center justify-center font-display font-bold text-xs text-white shadow-md"
                style={{ backgroundColor: second.avatarColor }}
              >
                {second.initials}
              </div>
              <p className="text-xs font-bold mt-1.5 truncate max-w-full">
                {second.name.split(' ')[0]}
              </p>
              <p className="text-[11px] text-[#22D3EE] font-bold">{second.points}</p>
              <div className="w-full h-20 mt-1.5 rounded-t-2xl bg-slate-700/70 border border-slate-500/40 flex flex-col items-center justify-center">
                <span className="font-display font-extrabold text-lg text-slate-200">#2</span>
              </div>
            </motion.div>
          )}

          {/* Juara 1 */}
          {first && (
            <motion.div
              initial={{ y: 28, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.05 }}
              className="flex flex-col items-center text-center"
            >
              <Crown className="w-5 h-5 text-[#FBBF24] fill-[#FBBF24] mb-1" />
              <div
                className="w-13 h-13 w-12 h-12 rounded-full border-2 border-[#FBBF24] flex items-center justify-center font-display font-extrabold text-sm text-[#0F1A3D] shadow-[0_0_20px_rgba(251,191,36,0.45)]"
                style={{ backgroundColor: first.isUser ? '#FBBF24' : first.avatarColor }}
              >
                {first.initials}
              </div>
              <p className="text-xs font-extrabold mt-1.5 truncate max-w-full text-[#FBBF24]">
                {first.name.split(' ')[0]}
              </p>
              <p className="text-xs text-white font-extrabold">{first.points}</p>
              <div className="w-full h-28 mt-1.5 rounded-t-2xl bg-gradient-to-b from-amber-400/35 to-amber-500/15 border border-amber-400/50 flex flex-col items-center justify-center">
                <span className="font-display font-extrabold text-2xl text-[#FBBF24]">#1</span>
              </div>
            </motion.div>
          )}

          {/* Juara 3 */}
          {third && (
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.25 }}
              className="flex flex-col items-center text-center"
            >
              <div
                className="w-11 h-11 rounded-full border-2 border-amber-600 flex items-center justify-center font-display font-bold text-xs text-white shadow-md"
                style={{ backgroundColor: third.avatarColor }}
              >
                {third.initials}
              </div>
              <p className="text-xs font-bold mt-1.5 truncate max-w-full">
                {third.name.split(' ')[0]}
              </p>
              <p className="text-[11px] text-amber-300 font-bold">{third.points}</p>
              <div className="w-full h-16 mt-1.5 rounded-t-2xl bg-amber-900/40 border border-amber-600/40 flex flex-col items-center justify-center">
                <span className="font-display font-extrabold text-lg text-amber-300">#3</span>
              </div>
            </motion.div>
          )}
        </section>

        {/* Statistik pribadi ringkas */}
        <section className="arena-card rounded-2xl p-3.5 grid grid-cols-3 text-center divide-x divide-slate-700/70">
          <div>
            <p className="text-[11px] text-slate-300">Poin Kamu</p>
            <p className="font-display font-extrabold text-base text-[#FBBF24] mt-0.5">
              {totalPoints}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-300">Benar</p>
            <p className="font-display font-extrabold text-base text-[#34D399] mt-0.5">
              {correctCount}/{totalQuestions} ({accuracyPct}%)
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-300">Streak Terbaik</p>
            <p className="font-display font-extrabold text-base text-orange-400 mt-0.5 inline-flex items-center justify-center gap-1">
              <Flame className="w-3.5 h-3.5 fill-orange-400" />
              {bestStreak}x
            </p>
          </div>
        </section>

        {/* Daftar peringkat lainnya */}
        <section aria-label="Peringkat peserta lainnya" className="space-y-2">
          <h2 className="font-display font-bold text-xs uppercase tracking-wider text-slate-300">
            Daftar Peringkat Lainnya
          </h2>
          {restStudents.map((student, idx) => {
            const rank = idx + 4;
            return (
              <div
                key={student.id}
                className={`rounded-2xl px-3.5 py-2.5 flex items-center justify-between border ${
                  student.isUser
                    ? 'bg-cyan-400/15 border-[#22D3EE]/60'
                    : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 text-center font-display font-bold text-xs text-slate-300">
                    #{rank}
                  </span>
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-[11px] text-white"
                    style={{ backgroundColor: student.avatarColor }}
                  >
                    {student.initials}
                  </div>
                  <span className="text-xs font-bold">
                    {student.name} {student.isUser ? '(Kamu)' : ''}
                  </span>
                </div>

                <span className="font-display font-extrabold text-xs text-[#FBBF24]">
                  {student.points} poin
                </span>
              </div>
            );
          })}
        </section>
      </div>

      {/* Tombol Aksi Akhir */}
      <div className="relative z-10 pt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onPlayAgain}
          className="min-h-[48px] rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Main lagi
        </button>

        <button
          type="button"
          onClick={onGoHome}
          className="min-h-[48px] rounded-2xl bg-[#F97316] hover:bg-orange-500 text-xs font-extrabold text-white shadow-orange-glow inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <Home className="w-4 h-4" />
          Ke Beranda
        </button>
      </div>
    </div>
  );
}
