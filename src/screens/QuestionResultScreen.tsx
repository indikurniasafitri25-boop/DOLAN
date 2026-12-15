import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Flame, RotateCcw, Sparkles, X } from 'lucide-react';
import { FloatingShapes } from '../components/FloatingShapes';
import { useConfetti } from '../hooks/useConfetti';
import { useCountUp } from '../hooks/useCountUp';
import { tokens } from '../theme/tokens';
import { AnswerOutcome, Question, QuizMode } from '../types/dolan';

interface QuestionResultScreenProps {
  mode: QuizMode;
  questionIndex: number;
  totalQuestions: number;
  question: Question;
  outcome: AnswerOutcome;
  totalPoints: number;
  userRank: number;
  onNextQuestion: () => void;
  onReplayQuestion: () => void;
}

/**
 * Layar 5: Hasil per soal dengan poin, peringkat, pembahasan langkah demi langkah,
 * serta tombol simulasi guru dan kembali ke soal.
 */
export function QuestionResultScreen({
  mode,
  questionIndex,
  totalQuestions,
  question,
  outcome,
  totalPoints,
  userRank,
  onNextQuestion,
  onReplayQuestion,
}: QuestionResultScreenProps) {
  const isArena = mode === 'arena';
  const isLastQuestion = questionIndex + 1 >= totalQuestions;
  const animatedTotal = useCountUp(totalPoints, 600);
  const { fireAnswerConfetti } = useConfetti();

  useEffect(() => {
    if (outcome.isCorrect) {
      fireAnswerConfetti();
    }
  }, [fireAnswerConfetti, outcome.isCorrect]);

  return (
    <div
      className={`relative h-full w-full flex flex-col justify-between px-5 pt-5 pb-5 overflow-y-auto no-scrollbar ${
        isArena ? 'text-white' : 'bg-[#F4F7FF] text-[#0F1A3D]'
      }`}
      style={isArena ? { background: tokens.gradients.arenaBg } : undefined}
    >
      {isArena && <FloatingShapes variant="arena" />}

      <div className="relative z-10 space-y-4">
        {/* Header nomor soal */}
        <div className="flex items-center justify-between">
          <span className="font-display font-bold text-sm">
            Soal {questionIndex + 1} / {totalQuestions}
          </span>
          {outcome.currentStreak >= 2 && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-bold ${
                isArena
                  ? 'bg-orange-500/20 border-orange-400/40 text-[#FBBF24]'
                  : 'bg-orange-100 border-orange-300 text-orange-800'
              }`}
            >
              <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
              Streak {outcome.currentStreak}x
            </span>
          )}
        </div>

        {/* Kartu Besar Benar / Salah */}
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          style={{
            backgroundColor: outcome.isCorrect
              ? tokens.colors.correct
              : tokens.colors.wrong,
          }}
          className="rounded-3xl p-6 text-center text-[#0F1A3D] shadow-lg"
        >
          <div className="w-11 h-11 rounded-full bg-white/60 mx-auto flex items-center justify-center">
            {outcome.isCorrect ? (
              <Check className="w-6 h-6 text-[#0F1A3D]" strokeWidth={3} />
            ) : (
              <X className="w-6 h-6 text-[#0F1A3D]" strokeWidth={3} />
            )}
          </div>

          <h1 className="font-display font-extrabold text-2xl mt-2.5">
            {outcome.isCorrect
              ? 'Benar!'
              : outcome.isTimeout
              ? 'Waktu habis!'
              : 'Yah, belum tepat'}
          </h1>

          <p className="text-xs font-semibold mt-1.5">
            +{outcome.earnedPoints} poin · menjawab dalam {outcome.timeSpentSec} detik
          </p>

          {outcome.isCorrect && (
            <div className="mt-3 inline-flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-bold">
              <span className="px-2 py-0.5 rounded-full bg-white/50">
                Dasar +{outcome.basePoints}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/50">
                Kecepatan +{outcome.speedBonus}
              </span>
              {outcome.streakBonus > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-amber-300/80 inline-flex items-center gap-0.5">
                  <Flame className="w-3 h-3 fill-orange-600 text-orange-600" />
                  Streak +{outcome.streakBonus}
                </span>
              )}
            </div>
          )}

          {!outcome.isCorrect && (
            <p className="mt-2 text-xs font-bold bg-white/45 inline-block px-3 py-1 rounded-full">
              Jawaban benar: {question.correctKey} (
              {question.options.find((o) => o.key === question.correctKey)?.label})
            </p>
          )}
        </motion.div>

        {/* Peringkat & Total Poin */}
        <div className="grid grid-cols-2 gap-3">
          <div
            className={`rounded-2xl p-4 ${
              isArena
                ? 'arena-card'
                : 'bg-white border border-blue-100 shadow-blue-soft'
            }`}
          >
            <span
              className={`text-xs font-medium ${
                isArena ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              Peringkat
            </span>
            <div className="font-display font-extrabold text-2xl mt-1">
              #{userRank}
            </div>
          </div>

          <div
            className={`rounded-2xl p-4 ${
              isArena
                ? 'arena-card'
                : 'bg-white border border-blue-100 shadow-blue-soft'
            }`}
          >
            <span
              className={`text-xs font-medium ${
                isArena ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              Total poin
            </span>
            <div
              className={`font-display font-extrabold text-2xl mt-1 ${
                isArena ? 'text-[#FBBF24]' : 'text-amber-700'
              }`}
            >
              {animatedTotal}
            </div>
          </div>
        </div>

        {/* Kartu Pembahasan Langkah demi Langkah */}
        <div
          className={`rounded-2xl p-4 space-y-1.5 ${
            isArena
              ? 'arena-card'
              : 'bg-white border border-blue-100 shadow-blue-soft'
          }`}
        >
          <div
            className={`flex items-center gap-1.5 text-xs font-bold ${
              isArena ? 'text-cyan-300' : 'text-[#2563EB]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Pembahasan langkah demi langkah</span>
          </div>
          <p
            className={`text-xs leading-relaxed ${
              isArena ? 'text-slate-100' : 'text-[#0F1A3D]'
            }`}
          >
            {question.explanation}
          </p>
        </div>
      </div>

      {/* Footer Kontrol Simulasi */}
      <div className="relative z-10 pt-4 space-y-2.5">
        <p
          className={`text-center text-[11px] ${
            isArena ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          {isArena
            ? 'Soal berikutnya muncul saat guru melanjutkan di smartboard.'
            : 'Siap melanjutkan ke soal berikutnya?'}
        </p>

        <button
          type="button"
          onClick={onNextQuestion}
          className="w-full min-h-[48px] rounded-2xl bg-[#F97316] hover:bg-orange-500 text-white font-display font-bold text-sm shadow-orange-glow inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
        >
          <span>
            {isLastQuestion
              ? 'Lihat Papan Peringkat Akhir'
              : isArena
              ? 'Simulasi guru: Lanjutkan soal'
              : 'Soal berikutnya'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onReplayQuestion}
          className={`w-full min-h-[44px] rounded-2xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
            isArena
              ? 'border-slate-700 bg-slate-900/50 hover:bg-slate-800 text-slate-200'
              : 'border-slate-200 bg-white hover:bg-slate-50 text-[#0F1A3D]'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Kembali ke soal (simulasi)
        </button>
      </div>
    </div>
  );
}
