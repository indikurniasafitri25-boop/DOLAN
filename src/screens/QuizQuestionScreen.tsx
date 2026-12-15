import { motion } from 'framer-motion';
import { ArrowRight, Check, Flame, LogOut, Radio, X } from 'lucide-react';
import { CircularTimer } from '../components/CircularTimer';
import { FloatingShapes } from '../components/FloatingShapes';
import { useCountUp } from '../hooks/useCountUp';
import { OptionKey, tokens } from '../theme/tokens';
import { AnswerOutcome, Question, QuizMode } from '../types/dolan';

interface QuizQuestionScreenProps {
  mode: QuizMode;
  subjectTitle: string;
  nickname: string;
  questionIndex: number;
  totalQuestions: number;
  question: Question;
  timeLeft: number;
  totalPoints: number;
  streak: number;
  isLocked: boolean;
  selectedKey: OptionKey | null;
  lastOutcome: AnswerOutcome | null;
  onSelectOption: (key: OptionKey) => void;
  onAdvanceToResult: () => void;
  onExitQuiz: () => void;
}

/**
 * Layar 4: Menjawab soal dengan 4 tombol warna besar, timer lingkaran,
 * efek getar saat salah, bonus streak api, dan simulasi guru ASALink Arena.
 */
export function QuizQuestionScreen({
  mode,
  subjectTitle,
  nickname,
  questionIndex,
  totalQuestions,
  question,
  timeLeft,
  totalPoints,
  streak,
  isLocked,
  selectedKey,
  lastOutcome,
  onSelectOption,
  onAdvanceToResult,
  onExitQuiz,
}: QuizQuestionScreenProps) {
  const isArena = mode === 'arena';
  const animatedPoints = useCountUp(totalPoints, 450);
  const progressPct = ((questionIndex + 1) / totalQuestions) * 100;

  return (
    <div
      className={`relative h-full w-full flex flex-col justify-between px-5 pt-4 pb-5 overflow-y-auto no-scrollbar ${
        isArena ? 'text-white' : 'bg-[#F4F7FF] text-[#0F1A3D]'
      }`}
      style={isArena ? { background: tokens.gradients.arenaBg } : undefined}
    >
      {isArena && <FloatingShapes variant="arena" />}

      {/* Header Soal & Poin */}
      <div className="relative z-10 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExitQuiz}
              aria-label="Keluar dari kuis"
              className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors ${
                isArena
                  ? 'bg-white/10 hover:bg-white/15 text-slate-200'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
              }`}
            >
              <LogOut className="w-4 h-4" />
            </button>
            <div>
              <span className="font-display font-bold text-sm">
                Soal {questionIndex + 1} / {totalQuestions}
              </span>
              {streak >= 2 && (
                <motion.div
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={`flex items-center gap-1 text-[11px] font-bold ${
                    isArena ? 'text-[#FBBF24]' : 'text-orange-700'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500 animate-bounce" />
                  <span>{streak}x Beruntun</span>
                </motion.div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="text-right">
              <div
                className={`text-[11px] font-medium ${
                  isArena ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                {nickname}
              </div>
              <div
                className={`font-display font-extrabold text-sm ${
                  isArena ? 'text-[#FBBF24]' : 'text-amber-700'
                }`}
              >
                {animatedPoints} poin
              </div>
            </div>
            <CircularTimer
              timeLeft={timeLeft}
              totalTime={question.timeLimitSec}
              variant={isArena ? 'arena' : 'light'}
            />
          </div>
        </div>

        {/* Progress Bar */}
        <div
          className={`h-2 w-full rounded-full overflow-hidden ${
            isArena ? 'bg-slate-800' : 'bg-blue-100'
          }`}
        >
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#F97316] to-[#FBBF24]"
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Kartu Soal + 4 Opsi Jawaban */}
      <div className="relative z-10 flex-1 flex flex-col justify-center gap-4 py-3">
        {/* Kartu Soal */}
        <div
          className={`rounded-3xl p-4 ${
            isArena
              ? 'arena-card'
              : 'bg-white border border-blue-100 shadow-blue-soft'
          }`}
        >
          <h2 className="font-display font-bold text-base leading-snug">
            {question.prompt}
          </h2>
          <p
            className={`mt-2 text-xs flex items-center gap-1.5 ${
              isArena ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            {isArena && <Radio className="w-3.5 h-3.5 text-[#22D3EE]" />}
            <span>
              {isArena
                ? `Lihat juga di smartboard · sisa ${timeLeft} detik`
                : `${subjectTitle} · sisa ${timeLeft} detik`}
            </span>
          </p>
        </div>

        {/* Grid 2x2 Opsi A, B, C, D */}
        <div className="grid grid-cols-2 gap-3">
          {question.options.map((opt) => {
            const palette = tokens.colors.options[opt.key];
            const isSelected = selectedKey === opt.key;
            const isCorrectOption = opt.key === question.correctKey;

            let bgColor: string = palette.bg;
            let showCheck = false;
            let showWrong = false;
            let shouldShake = false;

            if (isLocked) {
              if (isCorrectOption) {
                bgColor = tokens.colors.correct;
                showCheck = true;
              } else if (isSelected && !isCorrectOption) {
                bgColor = tokens.colors.wrong;
                showWrong = true;
                shouldShake = true;
              }
            }

            return (
              <motion.button
                key={opt.key}
                type="button"
                disabled={isLocked}
                onClick={() => onSelectOption(opt.key)}
                whileTap={!isLocked ? { scale: 0.97 } : undefined}
                animate={
                  shouldShake
                    ? { x: [0, -8, 8, -5, 5, 0] }
                    : { x: 0 }
                }
                transition={{ duration: 0.35 }}
                style={{ backgroundColor: bgColor }}
                aria-label={`Pilihan ${opt.key}: ${opt.label}`}
                className={`relative min-h-[128px] rounded-3xl p-4 flex flex-col items-center justify-center text-center text-[#0F1A3D] shadow-md transition-opacity ${
                  isLocked && !isSelected && !isCorrectOption ? 'opacity-55' : 'opacity-100'
                }`}
              >
                {(showCheck || showWrong) && (
                  <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-white/80 flex items-center justify-center">
                    {showCheck ? (
                      <Check className="w-4 h-4 text-emerald-700" strokeWidth={3} />
                    ) : (
                      <X className="w-4 h-4 text-rose-700" strokeWidth={3} />
                    )}
                  </span>
                )}

                <span className="font-display font-extrabold text-xl leading-none">
                  {opt.key}
                </span>
                <span className="font-display font-bold text-sm mt-2 leading-snug break-words max-w-full">
                  {opt.label}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Status terkunci setelah menjawab */}
        {isLocked && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl p-3.5 border flex flex-col gap-2.5 ${
              isArena
                ? 'bg-blue-950/80 border-cyan-400/35 text-white'
                : 'bg-white border-blue-200 text-[#0F1A3D] shadow-blue-soft'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold">
                {lastOutcome?.isTimeout ? 'Waktu habis! ' : ''}
                Tunggu soal berikutnya
              </span>
              <span
                className={`text-xs font-extrabold ${
                  isArena ? 'text-[#34D399]' : 'text-emerald-700'
                }`}
              >
                +{lastOutcome?.earnedPoints ?? 0} poin
              </span>
            </div>

            <button
              type="button"
              onClick={onAdvanceToResult}
              className="w-full min-h-[44px] rounded-xl bg-[#F97316] hover:bg-orange-500 text-white font-display font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>
                {isArena
                  ? 'Guru lanjutkan ke hasil & pembahasan'
                  : 'Lihat hasil & pembahasan'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </div>

      {/* Footer petunjuk */}
      <p
        className={`relative z-10 text-center text-[11px] leading-relaxed ${
          isArena ? 'text-slate-300' : 'text-slate-600'
        }`}
      >
        Ketuk satu jawaban. Jawaban tercepat yang benar dapat poin lebih besar.
      </p>
    </div>
  );
}
