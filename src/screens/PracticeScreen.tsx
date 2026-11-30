import { useState } from 'react';
import { BookOpen, Play } from 'lucide-react';
import { Chapter } from '../types/dolan';

interface PracticeScreenProps {
  chapters: Chapter[];
  onStartPractice: (chapter: Chapter) => void;
}

/**
 * Layar tab Latihan: semua bab Matematika dan Biologi dengan filter mata pelajaran.
 */
export function PracticeScreen({ chapters, onStartPractice }: PracticeScreenProps) {
  const [filter, setFilter] = useState<'Semua' | 'Matematika' | 'Biologi'>('Semua');

  const filtered =
    filter === 'Semua' ? chapters : chapters.filter((c) => c.subject === filter);

  return (
    <div className="h-full overflow-y-auto no-scrollbar bg-[#F4F7FF] px-5 pt-5 pb-6 space-y-4">
      <header>
        <div className="flex items-center gap-2 text-[#2563EB]">
          <BookOpen className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wider">Bank Soal SMA</span>
        </div>
        <h1 className="font-display font-extrabold text-xl text-[#0F1A3D] mt-1">
          Latihan Mandiri
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Pilih bab untuk melatih logika dan kecepatan berpikirmu.
        </p>
      </header>

      {/* Filter chip */}
      <div className="flex items-center gap-2" role="tablist" aria-label="Filter mata pelajaran">
        {(['Semua', 'Matematika', 'Biologi'] as const).map((tab) => {
          const active = filter === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab)}
              className={`min-h-[44px] px-4 rounded-full text-xs font-bold transition-colors ${
                active
                  ? 'bg-[#2563EB] text-white shadow-blue-soft'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-blue-50'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Daftar bab */}
      <div className="space-y-3">
        {filtered.map((chapter) => {
          const pct = Math.round(
            (chapter.completedQuestions / chapter.totalQuestions) * 100
          );
          const isMath = chapter.subject === 'Matematika';

          return (
            <div
              key={chapter.id}
              className="bg-white rounded-2xl p-4 border border-slate-100 shadow-blue-soft space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl font-display font-bold text-xs flex items-center justify-center shrink-0 ${
                      isMath
                        ? 'bg-orange-100 text-orange-800'
                        : 'bg-teal-100 text-teal-800'
                    }`}
                  >
                    {chapter.chapterBadge}
                  </div>
                  <div>
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-[#2563EB]">
                      {chapter.subject} · {chapter.difficulty}
                    </span>
                    <h2 className="font-display font-bold text-sm text-[#0F1A3D] mt-1">
                      {chapter.title}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {chapter.totalQuestions} soal · {chapter.statusLabel}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#2563EB]"
                      style={{ width: `${Math.max(6, pct)}%` }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onStartPractice(chapter)}
                  className="min-h-[44px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-display font-bold text-xs inline-flex items-center gap-1.5 active:scale-95 transition-all"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Main
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
