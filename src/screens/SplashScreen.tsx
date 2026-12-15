import { useState } from 'react';
import { motion } from 'framer-motion';
import { LogIn, Sparkles } from 'lucide-react';
import { DolanLogo, UnuhaBadge } from '../components/DolanLogo';
import { FloatingShapes } from '../components/FloatingShapes';
import { loginSiswa } from '../services/api';
import { tokens } from '../theme/tokens';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [kodeKelas, setKodeKelas] = useState('KLS-7Q2');
  const [nis, setNis] = useState('20261040');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      await loginSiswa(kodeKelas.trim(), nis.trim());
      onComplete();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal masuk ke server API'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative flex flex-col items-center justify-between h-full w-full px-6 py-8 text-white overflow-y-auto"
      style={{ background: tokens.gradients.splash }}
    >
      <FloatingShapes variant="splash" />

      <div className="h-2" />

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 flex flex-col items-center text-center w-full max-w-[300px]"
      >
        <DolanLogo size="lg" />
        <h1 className="font-display font-extrabold text-3xl tracking-tight mt-4">
          DOLAN
        </h1>
        <p className="text-xs text-blue-50/95 font-medium mt-1">
          Digital Olah Logika Ajar Nusantara
        </p>

        <form
          onSubmit={handleLogin}
          className="mt-5 w-full bg-white/15 backdrop-blur-md border border-white/25 rounded-2xl p-4 text-left space-y-3"
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-200">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Masuk Ruang Belajar</span>
          </div>

          <div>
            <label className="block text-[11px] text-blue-100 mb-1">
              Kode Kelas
            </label>
            <input
              type="text"
              value={kodeKelas}
              onChange={(e) => setKodeKelas(e.target.value)}
              placeholder="Contoh: KLS-7Q2"
              required
              className="w-full px-3 py-2 rounded-xl bg-white text-slate-900 text-sm font-semibold focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] text-blue-100 mb-1">
              NIS Siswa
            </label>
            <input
              type="text"
              value={nis}
              onChange={(e) => setNis(e.target.value)}
              placeholder="Contoh: 20261040"
              required
              className="w-full px-3 py-2 rounded-xl bg-white text-slate-900 text-sm font-semibold focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p className="text-[11px] bg-red-500/80 text-white px-2.5 py-1.5 rounded-lg">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-60"
          >
            <LogIn className="w-4 h-4" />
            {loading ? 'Menghubungkan...' : 'Masuk & Mulai'}
          </button>
        </form>
      </motion.div>

      <footer className="relative z-10 flex flex-col items-center text-center gap-1.5 mt-4">
        <UnuhaBadge />
        <p className="text-[10px] text-blue-100/90">
          Pendidikan Teknologi Informasi Universitas Nurul Huda
        </p>
      </footer>
    </div>
  );
}