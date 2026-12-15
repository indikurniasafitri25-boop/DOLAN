import { AnimatePresence, motion } from 'framer-motion';
import { Bell, CheckCheck, X } from 'lucide-react';
import { NotificationItem } from '../types/dolan';

interface NotificationModalProps {
  isOpen: boolean;
  notifications: NotificationItem[];
  onClose: () => void;
  onMarkAllRead: () => void;
}

/**
 * Panel notifikasi aktivitas kelas dan arena langsung.
 */
export function NotificationModal({
  isOpen,
  notifications,
  onClose,
  onMarkAllRead,
}: NotificationModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Notifikasi"
        >
          <motion.div
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-white rounded-t-3xl p-5 shadow-2xl space-y-4 max-h-[75%] flex flex-col"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#2563EB]" />
                <h3 className="font-display font-bold text-base text-[#0F1A3D]">Notifikasi</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="min-h-[44px] px-2.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-50 rounded-xl inline-flex items-center gap-1"
                >
                  <CheckCheck className="w-4 h-4" />
                  Tandai terbaca
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup notifikasi"
                  className="w-11 h-11 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="space-y-2.5 overflow-y-auto no-scrollbar pb-2">
              {notifications.map((item) => (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-2xl border transition-colors ${
                    item.unread
                      ? 'bg-blue-50/70 border-blue-200'
                      : 'bg-slate-50 border-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm text-[#0F1A3D]">
                      {item.title}
                    </span>
                    <span className="text-[11px] text-slate-500 shrink-0">{item.timeAgo}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.message}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
