import { Award, CheckCircle2, Flame, GraduationCap, ShieldCheck } from 'lucide-react';
import { DolanLogo } from '../components/DolanLogo';
import { StudentProfile } from '../types/dolan';

interface ProfileScreenProps {
  profile: StudentProfile;
  onReplaySplash: () => void;
}

/**
 * Layar tab Profil: identitas siswa, pencapaian belajar, dan kredit UNUHA.
 */
export function ProfileScreen({ profile, onReplaySplash }: ProfileScreenProps) {
  return (
    <div className="h-full overflow-y-auto no-scrollbar bg-[#F4F7FF] px-5 pt-5 pb-6 space-y-4">
      <header className="bg-white rounded-3xl p-5 border border-slate-100 shadow-blue-soft flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-[#5EEAD4] text-[#0F1A3D] font-display font-extrabold text-xl flex items-center justify-center shrink-0">
          {profile.initials}
        </div>
        <div>
          <h1 className="font-display font-extrabold text-lg text-[#0F1A3D]">
            {profile.name}
          </h1>
          <p className="text-xs text-slate-500">
            {profile.className} · {profile.school}
          </p>
          <span className="inline-flex items-center gap-1 mt-2 px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-[11px] font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            Akun Siswa Terverifikasi
          </span>
        </div>
      </header>

      {/* Ringkasan capaian */}
      <section className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-blue-soft">
          <div className="flex items-center gap-2 text-orange-500">
            <Flame className="w-4 h-4 fill-orange-500" />
            <span className="text-xs font-bold text-slate-600">Rekor Harian</span>
          </div>
          <p className="font-display font-extrabold text-2xl text-[#0F1A3D] mt-2">
            {profile.streakDays} Hari
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-blue-soft">
          <div className="flex items-center gap-2 text-emerald-600">
            <CheckCircle2 className="w-4 h-4" />
            <span className="text-xs font-bold text-slate-600">Akurasi Total</span>
          </div>
          <p className="font-display font-extrabold text-2xl text-[#0F1A3D] mt-2">
            {profile.accuracy}%
          </p>
        </div>
      </section>

      {/* Lencana */}
      <section className="bg-white rounded-3xl p-4 border border-slate-100 shadow-blue-soft space-y-3">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-[#FBBF24]" />
          <h2 className="font-display font-bold text-sm text-[#0F1A3D]">Lencana Belajar</h2>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-100">
            <p className="font-display font-bold text-xs text-[#0F1A3D]">Juara Kecepatan</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Jawab benar di bawah 6 detik
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-100">
            <p className="font-display font-bold text-xs text-[#0F1A3D]">Api Beruntun</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              3+ jawaban benar berturut-turut
            </p>
          </div>
        </div>
      </section>

      {/* Tentang DOLAN & UNUHA */}
      <section className="bg-white rounded-3xl p-4 border border-slate-100 shadow-blue-soft space-y-3">
        <div className="flex items-center gap-3">
          <DolanLogo size="sm" />
          <div>
            <h2 className="font-display font-extrabold text-sm text-[#0F1A3D]">
              DOLAN v1.0
            </h2>
            <p className="text-xs text-slate-500">Digital Olah Logika Ajar Nusantara</p>
          </div>
        </div>
        <div className="p-3 rounded-2xl bg-[#F4F7FF] flex items-start gap-2.5">
          <GraduationCap className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
          <p className="text-xs text-slate-600 leading-relaxed">
            Dikembangkan oleh Program Studi{' '}
            <strong className="text-[#0F1A3D]">
              Pendidikan Teknologi Informasi Universitas Nurul Huda (UNUHA)
            </strong>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={onReplaySplash}
          className="w-full min-h-[44px] rounded-2xl border border-slate-200 text-xs font-bold text-[#2563EB] hover:bg-blue-50 transition-colors"
        >
          Putar ulang layar pembuka (Splash)
        </button>
      </section>
    </div>
  );
}
