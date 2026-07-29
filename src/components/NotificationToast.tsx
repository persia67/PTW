import React from 'react';
import { NotificationItem } from '../types';
import { formatJalaliTime } from '../utils/dateUtils';
import { CheckCircle2, XCircle, AlertCircle, Bell, X, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NotificationToastProps {
  toast: NotificationItem | null;
  onDismiss: () => void;
  onViewPermit?: (permitId: string) => void;
}

export default function NotificationToast({ toast, onDismiss, onViewPermit }: NotificationToastProps) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          className="fixed top-20 left-4 sm:left-6 z-50 max-w-md w-full dir-rtl pointer-events-auto"
        >
          <div className={`p-4 rounded-md border shadow-2xl backdrop-blur-md flex items-start gap-3.5 ${
            toast.type === 'APPROVED'
              ? 'bg-[var(--surface)] border-[var(--success)]/60 text-[var(--ink)] shadow-[0_4px_20px_rgba(0,229,143,0.15)]'
              : toast.type === 'REJECTED'
              ? 'bg-[var(--surface)] border-[var(--danger)]/60 text-[var(--ink)] shadow-[0_4px_20px_rgba(255,42,42,0.15)]'
              : 'bg-[var(--surface)] border-[var(--accent)]/60 text-[var(--ink)]'
          }`}>
            
            {/* Icon */}
            <div className={`p-2 rounded-xs shrink-0 mt-0.5 ${
              toast.type === 'APPROVED' 
                ? 'bg-[var(--success)]/15 text-[var(--success)]'
                : toast.type === 'REJECTED'
                ? 'bg-[var(--danger)]/15 text-[var(--danger)]'
                : 'bg-[var(--accent)]/15 text-[var(--accent)]'
            }`}>
              {toast.type === 'APPROVED' && <CheckCircle2 className="w-5 h-5" />}
              {toast.type === 'REJECTED' && <XCircle className="w-5 h-5" />}
              {toast.type === 'PENDING' && <AlertCircle className="w-5 h-5" />}
              {toast.type === 'INFO' && <Bell className="w-5 h-5" />}
            </div>

            {/* Content */}
            <div className="flex-grow pr-1">
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[0.65rem] font-bold px-2 py-0.5 rounded-xs font-mono border ${
                  toast.type === 'APPROVED'
                    ? 'bg-[var(--success)]/10 text-[var(--success)] border-[var(--success)]/30'
                    : toast.type === 'REJECTED'
                    ? 'bg-[var(--danger)]/10 text-[var(--danger)] border-[var(--danger)]/30'
                    : 'bg-[var(--accent)]/10 text-[var(--accent)] border-[var(--accent)]/30'
                }`}>
                  {toast.type === 'APPROVED' ? 'تایید شد (ACTIVE)' : toast.type === 'REJECTED' ? 'رد / ابطال شد' : 'اعلان سیستم'}
                </span>
                <span className="text-[0.65rem] text-[var(--ink-muted)] font-mono">
                  {formatJalaliTime(toast.timestamp, true)}
                </span>
              </div>

              <h4 className="text-xs font-bold text-[var(--ink)] font-vazir mt-1.5 leading-snug">
                {toast.permitId}: {toast.permitTitle}
              </h4>
              <p className="text-[0.7rem] text-[var(--ink-muted)] leading-relaxed mt-1 font-vazir">
                {toast.message}
              </p>

              {onViewPermit && (
                <button
                  onClick={() => {
                    onViewPermit(toast.permitId);
                    onDismiss();
                  }}
                  className="mt-2 text-[0.65rem] font-bold text-[var(--accent)] hover:underline flex items-center gap-1 cursor-pointer font-vazir"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  مشاهده جزئیات پرمیت
                </button>
              )}
            </div>

            {/* Close Button */}
            <button
              onClick={onDismiss}
              className="text-[var(--ink-muted)] hover:text-[var(--ink)] p-1 rounded-sm shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
