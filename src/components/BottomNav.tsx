import { Home, ListChecks, Trophy, User } from 'lucide-react';
import { ScreenName } from '../types/dolan';

interface BottomNavProps {
  activeScreen: ScreenName;
  onNavigate: (screen: ScreenName) => void;
}

const navItems: { id: ScreenName; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Beranda', icon: Home },
  { id: 'practice', label: 'Latihan', icon: ListChecks },
  { id: 'leaderboardTab', label: 'Peringkat', icon: Trophy },
  { id: 'profile', label: 'Profil', icon: User },
];

/**
 * Navigasi bawah 4 tab dengan area sentuh minimal 44px.
 */
export function BottomNav({ activeScreen, onNavigate }: BottomNavProps) {
  return (
    <nav
      aria-label="Navigasi utama"
      className="shrink-0 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-3 py-1.5 flex items-center justify-around"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeScreen === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`min-h-[44px] min-w-[64px] px-2.5 py-1 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-colors ${
              isActive
                ? 'text-[#2563EB] bg-blue-50/80'
                : 'text-slate-500 hover:text-[#0F1A3D] hover:bg-slate-50'
            }`}
          >
            <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.9} />
            <span className={`text-[11px] leading-tight ${isActive ? 'font-bold' : 'font-medium'}`}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
