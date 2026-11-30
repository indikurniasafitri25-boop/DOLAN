import { Star, GraduationCap } from 'lucide-react';

interface DolanLogoProps {
  size?: 'sm' | 'lg';
}

/**
 * Logo ikonik DOLAN: kotak putih rounded dengan 4 petak warna dan bintang.
 */
export function DolanLogo({ size = 'lg' }: DolanLogoProps) {
  const isLarge = size === 'lg';
  return (
    <div
      className={`relative flex items-center justify-center bg-white shadow-blue-hero ${
        isLarge ? 'w-24 h-24 rounded-[26px] p-3.5 -rotate-3' : 'w-11 h-11 rounded-2xl p-1.5'
      }`}
      aria-label="Logo DOLAN"
    >
      <div className={`grid grid-cols-2 grid-rows-2 w-full h-full ${isLarge ? 'gap-2' : 'gap-1'}`}>
        <div className="rounded-lg bg-[#FDBA74]" />
        <div className="rounded-lg bg-[#1D4ED8] flex items-center justify-center">
          <Star
            className={`${isLarge ? 'w-4 h-4' : 'w-2.5 h-2.5'} text-white fill-white`}
            strokeWidth={2.5}
          />
        </div>
        <div className="rounded-lg bg-[#5EEAD4]" />
        <div className="rounded-lg bg-[#818CF8]" />
      </div>
    </div>
  );
}

/**
 * Badge emblem Universitas Nurul Huda (UNUHA) untuk footer Splash dan Profil.
 */
export function UnuhaBadge() {
  return (
    <div className="inline-flex flex-col items-center gap-1.5">
      <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/30 backdrop-blur-sm flex flex-col items-center justify-center shadow-sm">
        <GraduationCap className="w-5 h-5 text-white" strokeWidth={2} />
        <span className="text-[8px] font-bold tracking-wider text-white/95 leading-none mt-0.5">
          UNUHA
        </span>
      </div>
    </div>
  );
}
