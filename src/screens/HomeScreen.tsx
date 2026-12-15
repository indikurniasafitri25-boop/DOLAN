import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  ChevronRight,
  Flame,
  Gamepad2,
  Play,
  QrCode,
  TrendingUp,
} from 'lucide-react';
import { SkeletonHome } from '../components/SkeletonHome';
import { useCountUp } from '../hooks/useCountUp';
import { tokens } from '../theme/tokens';
import { ArenaRoom, Chapter, StudentProfile } from '../types/dolan';

interface HomeScreenProps {
  isLoading: boolean;
  profile: StudentProfile;
  liveRoom: ArenaRoom;
  chapters: Chapter[];
  unreadCount: number;
  onOpenNotifications: () => void;
  onJoinHeroRoom: (room: ArenaRoom) => void;
  onOpenJoinRoom: () => void;
  onStartPractice: (chapter: Chapter) => void;
  onViewAllPractice: () => void;
}

/**
 * Layar 2: Beranda siswa dengan kartu hero ASALink Arena, kode room, statistik, dan latihan mandiri.
 */
export function HomeScreen({
  isLoading,
  profile,
  liveRoom,
  chapters,
  unreadCount,
  onOpenNotifications,
  onJoinHeroRoom,
  onOpenJoinRoom,
  onStartPractice,
  onViewAllPractice,
}: HomeScreenProps) {
  const animatedPoints = useCountUp(isLoading ? 0 : profile.weeklyPoints, 650);

  if (isLoading) {
    return (
      <div className="h-full overflow-y-auto no-scrollbar bg-[#F4F7FF]">
        <SkeletonHome />
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto no-scrollbar bg-[#F4F7FF] px-5 pt-5 pb-6 space-y-4">
      {/* Header siswa */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-full bg-[#5EEAD4] text-[#0F1A3D] font-display font-extrabold text-sm flex items-center justify-center shadow-sm"
            aria-hidden="true"
          >
            {profile.initials}
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-600">
              {profile.className} · {profile.school}
            </p>
            <h1 className="font-display font-extrabold text-lg text-[#0F1A3D] leading-tight">
              Hai, {profile.name}
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label={`Buka notifikasi (${unreadCount} belum dibaca)`}
          className="relative w-11 h-11 rounded-full bg-white border border-slate-200/80 shadow-sm flex items-center justify-center text-[#0F1A3D] hover:bg-blue-50 transition-colors"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-[#F97316] ring-2 ring-white" />
          )}
        </button>
      </header>

      {/* Kartu Hero Live Room */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        aria-label="Kuis sedang berlangsung"
        className="rounded-3xl p-5 text-white shadow-blue-hero relative overflow-hidden"
        style={{ background: tokens.gradients.heroCard }}
      >
        <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-white/10 pointer-events-none" />
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-100">
          <span className="w-2 h-2 rounded-full bg-[#22D3EE] animate-ping" />
          <span>Sedang berlangsung di kelasmu</span>
        </div>

        <h2 className="font-display font-extrabold text-xl leading-snug mt-2">
          {liveRoom.title}
        </h2>
        <p className="text-xs text-blue-100 mt-1">
          {liveRoom.teacherName} · {liveRoom.joinedCount} siswa sudah bergabung
        </p>

        <button
          type="button"
          onClick={() => onJoinHeroRoom(liveRoom)}
          className="mt-4 w-full min-h-[46px] pl-4 pr-2 py-1.5 rounded-full bg-white text-[#1D4ED8] font-display font-bold text-sm flex items-center justify-between shadow-md hover:bg-blue-50 active:scale-[0.98] transition-all"
        >
          <span>Gabung sekarang</span>
          <span className="w-8 h-8 rounded-full bg-[#2563EB] text-white flex items-center justify-center">
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>
      </motion.section>

      {/* Kartu Punya Kode Room */}
      <button
        type="button"
        onClick={onOpenJoinRoom}
        className="w-full min-h-[68px] p-3.5 rounded-2xl bg-white border border-blue-100 shadow-blue-soft flex items-center justify-between gap-3 text-left hover:border-blue-300 active:scale-[0.99] transition-all"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display font-bold text-sm text-[#0F1A3D]">
              Punya kode room?
            </div>
            <div className="text-xs text-slate-600">
              Ketik kode atau pindai QR di smartboard
            </div>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" />
      </button>

      {/* Tiga Kartu Statistik */}
      <section aria-label="Statistik belajar" className="grid grid-cols-3 gap-2.5">
        <div className="glass-stat rounded-2xl p-3 shadow-blue-soft flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-600 leading-tight">
            Poin minggu ini
          </span>
          <div className="font-display font-extrabold text-xl text-[#0F1A3D] mt-1">
            {animatedPoints}
          </div>
          <div className="mt-1.5 h-1 w-full rounded-full bg-orange-100 overflow-hidden">
            <div className="h-full w-4/5 rounded-full bg-[#F97316]" />
          </div>
          <div className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-700 mt-1">
            <TrendingUp className="w-3 h-3" />
            <span>+{profile.weeklyGrowthPercent}%</span>
          </div>
        </div>

        <div className="glass-stat rounded-2xl p-3 shadow-blue-soft flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-600 leading-tight">
            Peringkat kelas
          </span>
          <div className="font-display font-extrabold text-xl text-[#0F1A3D] mt-1">
            #{profile.classRank}
          </div>
          <div className="mt-1.5 h-1 w-full rounded-full bg-emerald-100 overflow-hidden">
            <div className="h-full w-5/6 rounded-full bg-[#34D399]" />
          </div>
          <div className="text-[11px] font-medium text-slate-600 mt-1">
            dari {profile.classTotalStudents}
          </div>
        </div>

        <div className="glass-stat rounded-2xl p-3 shadow-blue-soft flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-600 leading-tight">
            Akurasi
          </span>
          <div className="font-display font-extrabold text-xl text-[#0F1A3D] mt-1">
            {profile.accuracy}%
          </div>
          <div className="mt-1.5 h-1 w-full rounded-full bg-blue-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#2563EB]"
              style={{ width: `${profile.accuracy}%` }}
            />
          </div>
          <div className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-orange-700 mt-1 leading-tight">
            <Flame className="w-3 h-3 fill-orange-600 text-orange-600 shrink-0" />
            <span>{profile.streakDays} hari beruntun</span>
          </div>
        </div>
      </section>

      {/* Daftar Latihan Mandiri */}
      <section aria-label="Latihan mandiri" className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-extrabold text-base text-[#0F1A3D]">
            Latihan mandiri
          </h2>
          <button
            type="button"
            onClick={onViewAllPractice}
            className="min-h-[44px] px-2 text-xs font-bold text-[#2563EB] hover:underline"
          >
            Semua
          </button>
        </div>

        <div className="space-y-2.5">
          {/* Kartu Shortcut Game 3D Endless Runner Adventure */}
          <button
            type="button"
            onClick={onViewAllPractice}
            className="w-full rounded-2xl p-3.5 bg-gradient-to-r from-[#0B1B4D] to-[#1D4ED8] text-white shadow-blue-soft flex items-center justify-between gap-3 text-left hover:brightness-110 active:scale-[0.99] transition-all"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-[#22D3EE]/20 border border-[#22D3EE]/50 text-[#22D3EE] flex items-center justify-center shrink-0">
                <Gamepad2 className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#22D3EE]">
                  BARU · GAME 3D INTERAKTIF
                </span>
                <h3 className="font-display font-extrabold text-sm truncate">
                  Endless Runner IPS 3D
                </h3>
                <p className="text-[11px] text-blue-100 truncate">
                  5 Level · 5 Musim IPS · Kumpulkan Koin & Karakter
                </p>
              </div>
            </div>
            <span className="min-h-[44px] px-3.5 rounded-xl bg-[#F97316] text-white font-display font-bold text-xs inline-flex items-center gap-1 shrink-0">
              <Play className="w-3.5 h-3.5 fill-current" />
              Main
            </span>
          </button>

          {chapters.slice(0, 2).map((chapter) => {
            const pct = Math.round(
              (chapter.completedQuestions / chapter.totalQuestions) * 100
            );
            const isMath = chapter.subject === 'Matematika';

            return (
              <div
                key={chapter.id}
                className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-blue-soft flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className={`w-12 h-12 rounded-2xl font-display font-bold text-xs flex items-center justify-center shrink-0 ${
                      isMath
                        ? 'bg-orange-100 text-orange-800'
                        : 'bg-teal-100 text-teal-800'
                    }`}
                  >
                    {chapter.chapterBadge}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-display font-bold text-sm text-[#0F1A3D] truncate">
                      {chapter.title}
                    </h3>
                    <p className="text-[11px] text-slate-600 truncate">
                      {chapter.subject} · {chapter.totalQuestions} soal · {chapter.statusLabel}
                    </p>
                    <div className="mt-1.5 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#2563EB]"
                        style={{ width: `${Math.max(8, pct)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onStartPractice(chapter)}
                  aria-label={`Main latihan ${chapter.title}`}
                  className="min-h-[44px] px-4 rounded-xl bg-[#34D399] hover:bg-emerald-400 text-[#0F1A3D] font-display font-bold text-xs inline-flex items-center gap-1.5 shrink-0 active:scale-95 transition-all"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Main
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
