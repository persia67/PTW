import { useState, useEffect, useCallback } from 'react';
import { NotificationItem } from '../types';

const NOTIF_STORAGE_KEY = 'ptw_notifications_list_v2';
const NOTIF_BROADCAST_CHANNEL = 'danial_steel_ptw_notif_broadcast';

export function useNotifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activeToast, setActiveToast] = useState<NotificationItem | null>(null);
  const [hasBrowserPermission, setHasBrowserPermission] = useState<boolean>(false);

  useEffect(() => {
    // Check Web Notification Permission
    if ('Notification' in window) {
      setHasBrowserPermission(Notification.permission === 'granted');
    }

    // Load saved notifications
    const stored = localStorage.getItem(NOTIF_STORAGE_KEY);
    if (stored) {
      try {
        setNotifications(JSON.parse(stored));
      } catch (e) {
        setNotifications([]);
      }
    }

    // Real-time broadcast channel for concurrent user sessions
    let bc: BroadcastChannel | null = null;
    if ('BroadcastChannel' in window) {
      bc = new BroadcastChannel(NOTIF_BROADCAST_CHANNEL);
      bc.onmessage = (event) => {
        if (event.data && event.data.type === 'NEW_NOTIFICATION' && event.data.item) {
          const item: NotificationItem = event.data.item;
          setNotifications(prev => {
            if (prev.some(n => n.id === item.id)) return prev;
            const updated = [item, ...prev].slice(0, 60);
            localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(updated));
            return updated;
          });
          setActiveToast(item);
          playChime(item.type);

          if ('Notification' in window && Notification.permission === 'granted') {
            const title = item.forSignatoriesOnly 
              ? `🖋️ اقدام موردنیاز صاحب امضا: ${item.permitId}`
              : `🔔 ${item.permitId}`;
            new Notification(title, {
              body: `${item.permitTitle}\n${item.message}`,
              tag: item.permitId
            });
          }
        }
      };
    }

    return () => {
      if (bc) bc.close();
    };
  }, []);

  const saveNotifications = useCallback((items: NotificationItem[]) => {
    setNotifications(items);
    localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(items));
  }, []);

  const requestBrowserPermission = async () => {
    if (!('Notification' in window)) {
      alert('مرورگر شما از اعلانات دسکتاپ پشتیبانی نمی‌کند.');
      return;
    }
    const permission = await Notification.requestPermission();
    setHasBrowserPermission(permission === 'granted');
    if (permission === 'granted') {
      new Notification('سامانه پرمیت دانیال استیل', {
        body: 'اعلا‌ن‌های لحظه‌ای تغییر وضعیت پرمیت برای صاحبان امضا با موفقیت فعال شدند.',
        icon: '/favicon.ico'
      });
    }
  };

  const playChime = (type: NotificationItem['type']) => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'APPROVED') {
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
        osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2); // G5
      } else if (type === 'REJECTED') {
        osc.frequency.setValueAtTime(440, ctx.currentTime); // A4
        osc.frequency.setValueAtTime(311.13, ctx.currentTime + 0.15); // Eb4
      } else {
        osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      }

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch (e) {
      // Audio autoplay policy fallback
    }
  };

  const notify = useCallback((
    permitId: string,
    permitTitle: string,
    type: NotificationItem['type'],
    message: string,
    options?: {
      targetRoles?: string[];
      targetDepartment?: string;
      forSignatoriesOnly?: boolean;
    }
  ) => {
    const newItem: NotificationItem = {
      id: crypto.randomUUID(),
      permitId,
      permitTitle,
      type,
      message,
      timestamp: new Date().toISOString(),
      isRead: false,
      targetRoles: options?.targetRoles || ['FOREMAN', 'HSE', 'MANAGER'],
      targetDepartment: options?.targetDepartment,
      forSignatoriesOnly: options?.forSignatoriesOnly ?? (type === 'PENDING' || type === 'APPROVED')
    };

    setNotifications(prev => {
      const updated = [newItem, ...prev].slice(0, 60); // Keep last 60
      localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });

    // Broadcast to other sessions/tabs running on the local network or browser
    if ('BroadcastChannel' in window) {
      try {
        const bc = new BroadcastChannel(NOTIF_BROADCAST_CHANNEL);
        bc.postMessage({ type: 'NEW_NOTIFICATION', item: newItem });
        bc.close();
      } catch (err) {
        console.warn('Notification broadcast error:', err);
      }
    }

    setActiveToast(newItem);
    playChime(type);

    // Desktop notification trigger if permitted
    if ('Notification' in window && Notification.permission === 'granted') {
      const title = newItem.forSignatoriesOnly
        ? `🖋️ اقدام صاحب امضا (${permitId}): ${type === 'APPROVED' ? 'تایید شد' : type === 'REJECTED' ? 'رد شد' : 'در انتظار امضا'}`
        : type === 'APPROVED' 
        ? `✅ پرمیت تایید شد (${permitId})` 
        : type === 'REJECTED' 
        ? `❌ پرمیت رد / ابطال شد (${permitId})`
        : `🔔 بروزرسانی پرمیت (${permitId})`;
      
      new Notification(title, {
        body: `${permitTitle}\n${message}`,
        tag: permitId
      });
    }

    // Auto dismiss active toast after 6s
    setTimeout(() => {
      setActiveToast(current => current?.id === newItem.id ? null : current);
    }, 6000);
  }, []);

  const markAllAsRead = () => {
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, isRead: true }));
      localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const clearNotifications = () => {
    setNotifications([]);
    localStorage.removeItem(NOTIF_STORAGE_KEY);
  };

  const dismissToast = () => setActiveToast(null);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return {
    notifications,
    activeToast,
    unreadCount,
    hasBrowserPermission,
    requestBrowserPermission,
    notify,
    markAllAsRead,
    clearNotifications,
    dismissToast
  };
}
