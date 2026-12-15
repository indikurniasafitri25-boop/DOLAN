import { AnimatePresence, motion } from 'framer-motion';
import { QrCode, ScanLine, Sparkles, X } from 'lucide-react';
import { arenaRooms } from '../data';
import { ArenaRoom } from '../types/dolan';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDetected: (room: ArenaRoom) => void;
}

/**
 * Modal simulasi pemindai QR smartboard kelas untuk mengisi kode room otomatis.
 */
export function QrScannerModal({ isOpen, onClose, onDetected }: QrScannerModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Pemindai QR Smartboard"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full arena-card rounded-3xl p-5 text-white space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-[#22D3EE]" />
                <h3 className="font-display font-bold text-base">Pindai QR Smartboard</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup pemindai QR"
                className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Frame kamera simulasi */}
            <div className="relative h-44 rounded-2xl bg-[#071130] border border-cyan-400/30 flex flex-col items-center justify-center overflow-hidden">
              <motion.div
                animate={{ y: [-58, 58, -58] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                className="w-44 h-0.5 bg-[#22D3EE] shadow-[0_0_12px_#22D3EE]"
              />
              <ScanLine className="w-16 h-16 text-cyan-300/60 absolute" strokeWidth={1.4} />
              <span className="mt-24 text-xs text-slate-300">
                Arahkan ke kode QR di smartboard guru
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-slate-300 font-medium">
                Simulasi QR terdeteksi di kelas:
              </p>
              {arenaRooms.map((room) => (
                <button
                  key={room.code}
                  type="button"
                  onClick={() => onDetected(room)}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl bg-blue-600/20 hover:bg-blue-600/35 border border-cyan-400/30 flex items-center justify-between text-left transition-colors"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">{room.title}</div>
                    <div className="text-xs text-cyan-300">
                      {room.teacherName} · Kode {room.code.slice(0, 3)} {room.code.slice(3)}
                    </div>
                  </div>
                  <Sparkles className="w-4 h-4 text-[#FBBF24] shrink-0" />
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
