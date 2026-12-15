import { AnimatePresence, motion } from 'framer-motion';
import { BookOpenCheck, Check, X } from 'lucide-react';
import { AnsweredMathRecord } from '../../game/types';

interface MathReviewModalProps {
  isOpen: boolean;
  records: AnsweredMathRecord[];
  onClose: () => void;
}

/**
 * Modal "Lihat Pembahasan" untuk meninjau soal matematika yang muncul selama sesi lari.
 */
export function MathReviewModal({ isOpen, records, onClose }: MathReviewModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Pembahasan Soal Matematika"
          className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-end justify-center"
        >
          <motion.div
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[82%] bg-white rounded-t-3xl p-5 flex flex-col gap-4 shadow-2xl text-[#0F1A3D]"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpenCheck className="w-5 h-5 text-[#2563EB]" />
                <h3 className="font-display font-extrabold text-base">
                  Pembahasan Matematika
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup pembahasan"
                className="w-11 h-11 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto no-scrollbar space-y-3 pb-2">
              {records.length === 0 ? (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-center text-xs text-slate-600">
                  Belum ada gerbang matematika yang terlewati pada sesi ini. Coba berlari lebih jauh untuk menemui gerbang soal!
                </div>
              ) : (
                records.map((rec, idx) => {
                  const correctLabel = rec.question.options[rec.question.correctLane];
                  const chosenLabel =
                    rec.chosenLane !== null ? rec.question.options[rec.chosenLane] : '-';
                  return (
                    <div
                      key={`${rec.question.id}-${idx}`}
                      className={`rounded-2xl p-3.5 border space-y-1.5 ${
                        rec.isCorrect
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-rose-50/70 border-rose-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#2563EB]">
                          Soal {idx + 1} · {rec.question.topic}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            rec.isCorrect
                              ? 'bg-emerald-200/70 text-emerald-900'
                              : 'bg-rose-200/70 text-rose-900'
                          }`}
                        >
                          {rec.isCorrect ? (
                            <>
                              <Check className="w-3 h-3" /> Benar (+100)
                            </>
                          ) : (
                            <>
                              <X className="w-3 h-3" /> Salah
                            </>
                          )}
                        </span>
                      </div>
                      <p className="font-display font-bold text-xs text-[#0F1A3D]">
                        {rec.question.prompt}
                      </p>
                      <p className="text-[11px] text-slate-700">
                        Jawabanmu: <strong>{chosenLabel}</strong> · Kunci:{' '}
                        <strong className="text-emerald-800">{correctLabel}</strong>
                      </p>
                      <p className="text-[11px] text-slate-600 leading-relaxed bg-white/80 rounded-xl p-2 border border-slate-200/70">
                        {rec.question.explanation}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
