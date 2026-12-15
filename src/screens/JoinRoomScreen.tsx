import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowLeft, QrCode, Radio } from 'lucide-react';
import { FloatingShapes } from '../components/FloatingShapes';
import { QrScannerModal } from '../components/QrScannerModal';
import { arenaRooms } from '../data';
import { tokens } from '../theme/tokens';
import { ArenaRoom } from '../types/dolan';

interface JoinRoomScreenProps {
  defaultNickname: string;
  initialCode?: string;
  onBack: () => void;
  onJoinSuccess: (room: ArenaRoom, nickname: string) => void;
}

function formatRoomCode(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 6);
  if (digits.length <= 3) return digits;
  return `${digits.slice(0, 3)} ${digits.slice(3)}`;
}

/**
 * Layar 3: Join room ASALink Arena bertema biru gelap dengan efek neon halus.
 */
export function JoinRoomScreen({
  defaultNickname,
  initialCode = '482913',
  onBack,
  onJoinSuccess,
}: JoinRoomScreenProps) {
  const [codeInput, setCodeInput] = useState(formatRoomCode(initialCode));
  const [nickname, setNickname] = useState(defaultNickname);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isQrOpen, setIsQrOpen] = useState(false);

  const handleCodeChange = (value: string) => {
    setCodeInput(formatRoomCode(value));
    if (errorMsg) setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = codeInput.replace(/\s/g, '');
    const cleanName = nickname.trim();

    if (cleanCode.length !== 6) {
      setErrorMsg(
        'Kode room harus terdiri dari 6 angka ya. Cek kembali angka di smartboard kelasmu.'
      );
      return;
    }

    const matchedRoom = arenaRooms.find((r) => r.code === cleanCode);
    if (!matchedRoom) {
      setErrorMsg(
        `Kode room ${formatRoomCode(cleanCode)} belum ditemukan. Coba kode aktif 482 913 atau 719 204.`
      );
      return;
    }

    if (cleanName.length < 2) {
      setErrorMsg('Isi nama panggilanmu minimal 2 huruf supaya teman sekelas mengenalimu.');
      return;
    }

    setErrorMsg(null);
    onJoinSuccess(matchedRoom, cleanName);
  };

  return (
    <div
      className="relative h-full w-full flex flex-col justify-between px-5 pt-5 pb-6 text-white overflow-y-auto no-scrollbar"
      style={{ background: tokens.gradients.arenaBg }}
    >
      <FloatingShapes variant="arena" />

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali ke Beranda"
          className="min-h-[44px] px-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Beranda
        </button>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-400/10 border border-cyan-400/30 text-[11px] font-semibold text-[#22D3EE]">
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          Smartboard Sync
        </span>
      </div>

      {/* Form utama */}
      <form
        id="join-room-form"
        onSubmit={handleSubmit}
        className="relative z-10 my-auto py-4 space-y-5"
      >
        <div className="flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 shadow-[0_0_25px_rgba(99,102,241,0.5)] flex items-center justify-center font-display font-extrabold text-2xl">
            A
          </div>
          <h1 className="font-display font-extrabold text-2xl mt-3 tracking-tight">
            ASALink Arena
          </h1>
          <p className="text-xs text-slate-300 mt-1 max-w-[240px] leading-relaxed">
            Masukkan kode yang tampil di smartboard kelas.
          </p>
        </div>

        {/* Input Kode Room 6 Digit */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="room-code" className="text-xs font-semibold text-slate-300">
              Kode room
            </label>
            <span className="text-[11px] text-cyan-300/90">Demo: 482 913 · 719 204</span>
          </div>
          <div className="arena-card arena-input-glow rounded-2xl px-4 py-3.5 transition-all">
            <input
              id="room-code"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={7}
              value={codeInput}
              onChange={(e) => handleCodeChange(e.target.value)}
              placeholder="482 913"
              aria-label="Kode room 6 digit"
              className="w-full bg-transparent text-center font-mono font-extrabold text-2xl tracking-[0.26em] text-[#FDBA74] placeholder:text-slate-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Input Nama Panggilan */}
        <div className="space-y-1.5">
          <label htmlFor="nickname-input" className="text-xs font-semibold text-slate-300">
            Nama panggilan
          </label>
          <div className="arena-card arena-input-glow rounded-2xl px-4 py-3 transition-all">
            <input
              id="nickname-input"
              type="text"
              maxLength={20}
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Contoh: Rara"
              className="w-full bg-transparent text-sm font-medium text-white placeholder:text-slate-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Pesan error ramah */}
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            role="alert"
            className="rounded-2xl bg-rose-500/15 border border-[#FB7185]/45 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-rose-200"
          >
            <AlertCircle className="w-4 h-4 text-[#FB7185] shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </motion.div>
        )}

        {/* Tombol Pindai QR */}
        <button
          type="button"
          onClick={() => setIsQrOpen(true)}
          className="w-full min-h-[48px] rounded-2xl bg-slate-900/70 hover:bg-slate-800/80 border border-slate-700/80 text-xs font-semibold text-slate-200 inline-flex items-center justify-center gap-2 transition-colors"
        >
          <QrCode className="w-4 h-4 text-[#22D3EE]" />
          Pindai QR di smartboard
        </button>
      </form>

      {/* Tombol CTA Masuk Arena */}
      <div className="relative z-10 pt-2">
        <button
          type="submit"
          form="join-room-form"
          className="w-full min-h-[52px] rounded-2xl bg-[#F97316] hover:bg-orange-500 text-white font-display font-extrabold text-sm shadow-orange-glow active:scale-[0.98] transition-all"
        >
          Masuk arena
        </button>
      </div>

      <QrScannerModal
        isOpen={isQrOpen}
        onClose={() => setIsQrOpen(false)}
        onDetected={(room) => {
          setCodeInput(formatRoomCode(room.code));
          setErrorMsg(null);
          setIsQrOpen(false);
        }}
      />
    </div>
  );
}
