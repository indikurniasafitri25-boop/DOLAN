import { Crown, Flame, Trophy } from 'lucide-react';
import { StudentParticipant, StudentProfile } from '../types/dolan';

interface LeaderboardTabScreenProps {
  profile: StudentProfile;
  classmates: StudentParticipant[];
}

/**
 * Layar tab Peringkat: papan peringkat mingguan kelas XI IPA 2.
 */
export function LeaderboardTabScreen({ profile, classmates }: LeaderboardTabScreenProps) {
  const userEntry: StudentParticipant = {
    id: 'user-weekly',
    name: `${profile.name} (Kamu)`,
    initials: profile.initials,
    className: profile.className,
    points: profile.weeklyPoints,
    streak: profile.streakDays,
    accuracy: profile.accuracy,
    isUser: true,
    avatarColor: '#2563EB',
  };

  const sorted = [...classmates, userEntry].sort((a, b) => b.points - a.points);

  return (
    <div className="h-full overflow-y-auto no-scrollbar bg-[#F4F7FF] px-5 pt-5 pb-6 space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-[#2563EB] uppercase tracking-wider">
            {profile.className} · {profile.school}
          </span>
          <h1 className="font-display font-extrabold text-xl text-[#0F1A3D] mt-0.5">
            Peringkat Kelas
          </h1>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
          <Trophy className="w-5 h-5" />
        </div>
      </header>

      {/* Kartu posisi user */}
      <div className="rounded-3xl p-4 bg-gradient-to-r from-[#1D4ED8] to-[#3B82F6] text-white shadow-blue-soft flex items-center justify-between">
        <div>
          <p className="text-xs text-blue-100">Peringkat mingguanmu</p>
          <p className="font-display font-extrabold text-2xl mt-0.5">
            #{sorted.findIndex((s) => s.isUser) + 1}{' '}
            <span className="text-sm font-medium text-blue-100">dari {profile.classTotalStudents} siswa</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-blue-100">Total Poin</p>
          <p className="font-display font-extrabold text-xl text-[#FBBF24]">
            {profile.weeklyPoints}
          </p>
        </div>
      </div>

      {/* Daftar peringkat */}
      <div className="space-y-2">
        {sorted.map((student, index) => {
          const rank = index + 1;
          return (
            <div
              key={student.id}
              className={`rounded-2xl p-3 flex items-center justify-between border ${
                student.isUser
                  ? 'bg-blue-50 border-[#2563EB] shadow-blue-soft'
                  : 'bg-white border-slate-100'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-xl font-display font-extrabold text-xs flex items-center justify-center ${
                    rank === 1
                      ? 'bg-[#FBBF24] text-[#0F1A3D]'
                      : rank === 2
                      ? 'bg-slate-200 text-[#0F1A3D]'
                      : rank === 3
                      ? 'bg-amber-200 text-amber-900'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {rank === 1 ? <Crown className="w-4 h-4" /> : rank}
                </div>

                <div
                  className="w-10 h-10 rounded-full text-white font-display font-bold text-xs flex items-center justify-center"
                  style={{ backgroundColor: student.avatarColor }}
                >
                  {student.initials}
                </div>

                <div>
                  <div className="font-display font-bold text-sm text-[#0F1A3D]">
                    {student.name}
                  </div>
                  <div className="text-[11px] text-slate-500 flex items-center gap-2">
                    <span>Akurasi {student.accuracy}%</span>
                    {student.streak > 0 && (
                      <span className="inline-flex items-center gap-0.5 text-orange-600 font-semibold">
                        <Flame className="w-3 h-3 fill-orange-500 text-orange-500" />
                        {student.streak}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="font-display font-extrabold text-sm text-[#0F1A3D]">
                {student.points}
                <span className="text-[10px] font-medium text-slate-500 ml-1">poin</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
