/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePermits } from './hooks/usePermits';
import { useTheme } from './hooks/useTheme';
import { useNotifications } from './hooks/useNotifications';
import { useAuth } from './hooks/useAuth';
import Dashboard from './components/Dashboard';
import PermitForm from './components/PermitForm';
import PermitDetails from './components/PermitDetails';
import ThemeSelector from './components/ThemeSelector';
import DatabaseConfigModal from './components/DatabaseConfigModal';
import NotificationToast from './components/NotificationToast';
import NotificationCenterModal from './components/NotificationCenterModal';
import LoginModal from './components/LoginModal';
import { formatJalali, formatJalaliTime } from './utils/dateUtils';
import { ShieldCheck, LayoutDashboard, Database, UserCheck, HardDrive, Server, Bell, Lock, User } from 'lucide-react';
import { UserRole } from './types';

type ViewState = 
  | { type: 'DASHBOARD' }
  | { type: 'CREATE' }
  | { type: 'EDIT'; id: string }
  | { type: 'VIEW'; id: string };

export default function App() {
  const { session, currentUser, userRole, loginAs, logout } = useAuth();

  const { 
    permits, 
    setUserRole, 
    dbConfig, 
    setDbConfig, 
    forceNetworkSync, 
    addPermit, 
    updatePermit, 
    approvePermitWorkflow,
    rejectPermitWorkflow,
    exportToSharedDriveJson,
    importFromSharedDriveJson,
    generateId, 
    isLoaded 
  } = usePermits();

  React.useEffect(() => {
    if (userRole) {
      setUserRole(userRole);
    }
  }, [userRole, setUserRole]);

  const {
    notifications,
    activeToast,
    unreadCount,
    hasBrowserPermission,
    requestBrowserPermission,
    notify,
    markAllAsRead,
    clearNotifications,
    dismissToast
  } = useNotifications();

  const { theme, setTheme } = useTheme();
  const [view, setView] = useState<ViewState>({ type: 'DASHBOARD' });
  const [showDbModal, setShowDbModal] = useState(false);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [now, setNow] = useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!isLoaded) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3 bg-[#0c0c0e] text-[#e2e2e6] font-mono text-sm">
        <div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin"></div>
        <span>در حال بارگذاری سامانه PTW & LOTO...</span>
      </div>
    );
  }

  const handleCreate = (data: any) => {
    const newId = generateId();
    addPermit({
      ...data,
      id: newId,
      status: 'DRAFT',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    notify(newId, data.title || 'پرمیت جدید', 'INFO', 'درخواست پیش‌نویس جدید پرمیت کاری در سامانه ایجاد شد.');
    setView({ type: 'VIEW', id: newId });
  };

  const handleUpdate = (id: string, data: any) => {
    const existingPermit = permits.find(p => p.id === id);
    if (existingPermit) {
      if (data.status && data.status !== existingPermit.status) {
        if (data.status === 'ACTIVE') {
          notify(id, existingPermit.title, 'APPROVED', 'پرمیت با موفقیت توسط واحد ایمنی (HSE) / مدیریت تایید و فعال گردید.');
        } else if (data.status === 'CANCELLED') {
          notify(id, existingPermit.title, 'REJECTED', `پرمیت ابطال / رد شد.${data.cancellationReason ? ' دلیل: ' + data.cancellationReason : ''}`);
        } else if (data.status === 'CLOSED') {
          notify(id, existingPermit.title, 'CLOSED', 'عملیات پایان یافت و پرمیت مسدود / بسته شد.');
        } else if (data.status === 'PENDING') {
          notify(id, existingPermit.title, 'PENDING', 'درخواست پرمیت جهت بررسی و صادر شدن به واحد ایمنی ارسال شد.');
        }
      } else if (data.hseSignature && !existingPermit.hseSignature) {
        notify(id, existingPermit.title, 'APPROVED', 'امضای الکترونیکی مسئول ایمنی (HSE) با موفقیت ثبت شد.');
      }
    }
    updatePermit(id, data);
  };

  const currentPermit = view.type === 'VIEW' || view.type === 'EDIT' 
    ? permits.find(p => p.id === view.id) 
    : undefined;

  return (
    <div dir="rtl" className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col font-sans selection:bg-[var(--accent)] selection:text-black transition-colors duration-200">
      {/* Toast Notification */}
      <NotificationToast
        toast={activeToast}
        onDismiss={dismissToast}
        onViewPermit={(permitId) => setView({ type: 'VIEW', id: permitId })}
      />

      {/* Header */}
      <header className="px-4 md:px-8 py-3 bg-[var(--surface)] border-b border-[var(--border)] flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="font-syne text-lg bg-[var(--accent)] text-[var(--btn-accent-text)] px-3 py-1 font-extrabold tracking-tight rounded-xs cursor-pointer" onClick={() => setView({ type: 'DASHBOARD' })}>
              PTW
            </div>
            <div className="font-mono text-[0.65rem] flex items-center gap-1.5 text-[var(--ink-muted)] font-bold">
              <span className="w-2 h-2 bg-[var(--success)] rounded-full animate-pulse shadow-[0_0_8px_var(--success)]"></span>
              STATUS: {dbConfig.syncMode} ({dbConfig.isConnected ? 'CONNECTED' : 'STANDBY'})
            </div>
          </div>
          <div className="hidden lg:block h-6 w-[1px] bg-[var(--border)]" />
          <div className="header-main-title hidden sm:block">
            <h1 className="text-sm md:text-base font-bold text-[var(--ink)] font-vazir">
              سامانه هوشمند مدیریت پرمیت کاری و قفلهای ایمنی (LOTO)
            </h1>
            <p className="font-mono text-[0.6rem] text-[var(--ink-muted)] uppercase tracking-wider">
              Danial Steel Industrial Group • Technical Operation Terminal
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-between md:justify-end">
          {/* Notification Bell Button */}
          <button
            onClick={() => setShowNotifModal(true)}
            className="relative p-1.5 border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--surface-light)] rounded-sm cursor-pointer flex items-center justify-center text-[var(--ink)] transition-colors"
            title="اعلان‌ها و هشدارهای تغییر وضعیت پرمیت"
          >
            <Bell className="w-4 h-4 text-[var(--accent)]" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[var(--danger)] text-white text-[0.55rem] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-bounce shadow-xs">
                {unreadCount}
              </span>
            )}
          </button>

          {/* User Account & Security Auth Header Badge */}
          <button
            onClick={() => setShowLoginModal(true)}
            className="flex items-center gap-1.5 bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--accent)] px-2.5 py-1 rounded-sm cursor-pointer transition-colors"
            title="تغییر حساب کاربری و احراز هویت دسکتاپ ویندوز"
          >
            <UserCheck className="w-3.5 h-3.5 text-[var(--accent)]" />
            <div className="text-right">
              <div className="text-[0.65rem] font-bold text-[var(--ink)] font-vazir flex items-center gap-1">
                <span>{currentUser?.fullName || 'کاربر سیستم'}</span>
                <span className="text-[0.55rem] font-mono bg-[var(--accent)]/20 text-[var(--accent)] px-1 rounded">
                  {userRole}
                </span>
              </div>
              <div className="text-[0.55rem] font-mono text-[var(--ink-muted)]">
                {session?.windowsDomainUser || 'DANIAL-STEEL\\GUEST'}
              </div>
            </div>
          </button>

          {/* Database / Network Sync Settings Button */}
          <button
            onClick={() => setShowDbModal(true)}
            className="btn-outline px-2.5 py-1 text-[0.7rem] font-bold flex items-center gap-1.5 cursor-pointer rounded-sm"
            title="تنظیمات اتصال به پایگاه داده SQL Server و درایو مشترک واحد ایمنی"
          >
            <Database className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span className="hidden sm:inline">تنظیمات شبکه/SQL</span>
          </button>

          {view.type !== 'DASHBOARD' && (
            <button
              onClick={() => setView({ type: 'DASHBOARD' })}
              className="btn-outline px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer rounded-sm"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>داشبورد</span>
            </button>
          )}

          <ThemeSelector currentTheme={theme} onSelectTheme={setTheme} />

          <div className="time-widget text-left border-r border-[var(--border)] pr-4 dir-rtl">
            <div className="time text-lg font-bold text-[var(--accent)] leading-none font-mono tracking-wide">
              {formatJalaliTime(now, true)}
            </div>
            <div className="date text-[0.65rem] text-[var(--ink-muted)] mt-0.5 font-bold font-vazir">
              {formatJalali(now, { formatStyle: 'full' })}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow p-4 md:p-6 w-full max-w-[1700px] mx-auto">
        {view.type === 'DASHBOARD' && (
          <Dashboard 
            permits={permits} 
            dbConfig={dbConfig}
            onCreateNew={() => setView({ type: 'CREATE' })}
            onViewPermit={(id) => setView({ type: 'VIEW', id })}
            onExportSharedDrive={exportToSharedDriveJson}
            onImportSharedDrive={importFromSharedDriveJson}
          />
        )}

        {view.type === 'CREATE' && (
          <PermitForm 
            onSave={handleCreate} 
            onCancel={() => setView({ type: 'DASHBOARD' })} 
          />
        )}

        {view.type === 'VIEW' && currentPermit && (
          <PermitDetails 
            permit={currentPermit} 
            userRole={userRole}
            onUpdate={handleUpdate} 
            onApproveWorkflow={approvePermitWorkflow}
            onRejectWorkflow={rejectPermitWorkflow}
            onBack={() => setView({ type: 'DASHBOARD' })}
          />
        )}
      </main>

      {/* Database Config Modal */}
      {showDbModal && (
        <DatabaseConfigModal
          config={dbConfig}
          onSaveConfig={setDbConfig}
          onClose={() => setShowDbModal(false)}
          onForceSync={forceNetworkSync}
        />
      )}

      {/* Notification Center Modal */}
      {showNotifModal && (
        <NotificationCenterModal
          notifications={notifications}
          hasBrowserPermission={hasBrowserPermission}
          onRequestPermission={requestBrowserPermission}
          onMarkAllAsRead={markAllAsRead}
          onClearNotifications={clearNotifications}
          onClose={() => setShowNotifModal(false)}
          onSelectPermit={(permitId) => {
            setShowNotifModal(false);
            setView({ type: 'VIEW', id: permitId });
          }}
        />
      )}

      {/* Windows Domain & Role Auth Modal */}
      {showLoginModal && (
        <LoginModal
          currentUser={currentUser}
          onLogin={loginAs}
          onClose={() => setShowLoginModal(false)}
        />
      )}

      {/* Terminal Footer */}
      <footer className="px-6 py-2 bg-[var(--surface)] border-t border-[var(--border)] flex flex-wrap justify-between items-center font-mono text-[0.6rem] text-[var(--ink-muted)] print:hidden">
        <div>PTW_TERMINAL_V2.0_SECURE_AUTH // DB_STABLE // MODE: {dbConfig.syncMode}</div>
        <div>SERVER: {dbConfig.sqlServerHost || dbConfig.sharedDrivePath || 'LOCAL_STANDALONE'}</div>
      </footer>
    </div>
  );
}


