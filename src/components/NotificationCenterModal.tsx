import React from 'react';
import { NotificationItem } from '../types';
import { formatJalaliTime } from '../utils/dateUtils';
import { Bell, CheckCircle2, XCircle, AlertCircle, Trash2, Check, ExternalLink, ShieldAlert } from 'lucide-react';

interface NotificationCenterModalProps {
  notifications: NotificationItem[];
  hasBrowserPermission: boolean;
  onRequestPermission: () => void;
  onMarkAllAsRead: () => void;
  onClearNotifications: () => void;
  onClose: () => void;
  onSelectPermit: (permitId: string) => void;
}

export default function NotificationCenterModal({
  notifications,
  hasBrowserPermission,
  onRequestPermission,
  onMarkAllAsRead,
  onClearNotifications,
  onClose,
  onSelectPermit
}: NotificationCenterModalProps) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 dir-rtl">
      <div className="bg-[var(--surface)] border border-[var(--border)] w-full max-w-xl rounded-sm shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between bg-[var(--surface-light)]">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-[var(--accent)]/15 text-[var(--accent)] rounded-xs">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--ink)] font-vazir">مرکز اعلانات و هشدارهای پرمیت</h3>
              <p className="text-[0.65rem] text-[var(--ink-muted)] font-mono">REAL-TIME PERMIT EVENT NOTIFICATIONS</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {notifications.length > 0 && (
              <>
                <button
                  onClick={onMarkAllAsRead}
                  className="px-2 py-1 text-[0.65rem] font-bold text-[var(--accent)] hover:bg-[var(--accent)]/10 rounded-xs flex items-center gap-1 cursor-pointer"
                  title="علامت‌گذاری همه به‌عنوان خوانده شده"
                >
                  <Check className="w-3.5 h-3.5" /> خوانده شد
                </button>
                <button
                  onClick={onClearNotifications}
                  className="px-2 py-1 text-[0.65rem] font-bold text-[var(--danger)] hover:bg-[var(--danger)]/10 rounded-xs flex items-center gap-1 cursor-pointer"
                  title="پاک کردن سابقه اعلانات"
                >
                  <Trash2 className="w-3.5 h-3.5" /> پاکسازی
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="text-[var(--ink-muted)] hover:text-[var(--ink)] text-xs font-bold px-2 py-1 border border-[var(--border)] rounded-xs"
            >
              بستن (ESC)
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-grow">
          {/* Browser Desktop Notification Status */}
          <div className="p-3 bg-[var(--bg)] border border-[var(--border)] rounded-xs flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <ShieldAlert className={`w-4 h-4 ${hasBrowserPermission ? 'text-[var(--success)]' : 'text-[var(--accent)]'}`} />
              <div>
                <span className="font-bold text-[var(--ink)]">اعلان ویندوز / مرورگر: </span>
                <span className="text-[var(--ink-muted)] font-mono">
                  {hasBrowserPermission ? 'فعال (ACTIVE)' : 'غیرفعال (STANDBY)'}
                </span>
              </div>
            </div>
            {!hasBrowserPermission && (
              <button
                onClick={onRequestPermission}
                className="btn-accent px-3 py-1 text-[0.65rem] font-bold rounded-xs cursor-pointer"
              >
                فعال‌سازی اعلان دسکتاپ
              </button>
            )}
          </div>

          {/* Notifications List */}
          {notifications.length === 0 ? (
            <div className="py-12 text-center text-[var(--ink-muted)] space-y-2">
              <Bell className="w-10 h-10 mx-auto text-[var(--border)]" />
              <p className="text-xs font-bold font-vazir">هیچ اعلانی در سیستم ثبت نشده است.</p>
              <p className="text-[0.65rem] font-mono text-[var(--ink-muted)]">
                تغییر وضعیت پرمیت‌ها به تایید شده یا رد شده به صورت لحظه‌ای اینجا نمایش داده می‌شود.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => onSelectPermit(n.permitId)}
                  className={`p-3.5 border rounded-xs transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                    !n.isRead
                      ? 'bg-[var(--surface-light)] border-[var(--accent)]/40 shadow-xs'
                      : 'bg-[var(--bg)] border-[var(--border)] opacity-85'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-1.5 rounded-xs shrink-0 mt-0.5 ${
                      n.type === 'APPROVED'
                        ? 'bg-[var(--success)]/15 text-[var(--success)]'
                        : n.type === 'REJECTED'
                        ? 'bg-[var(--danger)]/15 text-[var(--danger)]'
                        : 'bg-[var(--accent)]/15 text-[var(--accent)]'
                    }`}>
                      {n.type === 'APPROVED' && <CheckCircle2 className="w-4 h-4" />}
                      {n.type === 'REJECTED' && <XCircle className="w-4 h-4" />}
                      {n.type === 'PENDING' && <AlertCircle className="w-4 h-4" />}
                      {n.type === 'INFO' && <Bell className="w-4 h-4" />}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[0.7rem] font-bold text-[var(--accent)]">
                          {n.permitId}
                        </span>
                        <span className="text-[0.65rem] font-mono text-[var(--ink-muted)]">
                          {formatJalaliTime(n.timestamp, true)}
                        </span>
                        {n.forSignatoriesOnly && (
                          <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[0.55rem] font-bold px-1.5 py-0.2 rounded-xs flex items-center gap-1">
                            <span>🖋️ ویژه صاحبان امضا</span>
                          </span>
                        )}
                        {!n.isRead && (
                          <span className="bg-[var(--accent)] text-black text-[0.55rem] font-bold px-1.5 py-0.2 rounded-xs">
                            جدید
                          </span>
                        )}
                      </div>
                      <h4 className="text-xs font-bold text-[var(--ink)] font-vazir mt-1">
                        {n.permitTitle}
                      </h4>
                      <p className="text-[0.7rem] text-[var(--ink-muted)] font-vazir mt-0.5">
                        {n.message}
                      </p>
                      {n.targetRoles && n.targetRoles.length > 0 && (
                        <div className="text-[0.6rem] font-mono text-emerald-400/80 mt-1 flex items-center gap-1">
                          <span>صاحبان امضای گیرنده:</span>
                          <span className="bg-black/30 px-1 py-0.2 rounded border border-white/5">{n.targetRoles.join(' ، ')}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 pt-1 text-[var(--ink-muted)] hover:text-[var(--accent)]">
                    <ExternalLink className="w-4 h-4" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[var(--border)] bg-[var(--surface-light)] flex justify-between items-center text-[0.65rem] font-mono text-[var(--ink-muted)]">
          <div>TOTAL NOTIFICATIONS: {notifications.length}</div>
          <div>DANIAL STEEL PTW REAL-TIME NOTIFIER</div>
        </div>
      </div>
    </div>
  );
}
