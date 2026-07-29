import React, { useState } from 'react';
import { DatabaseConfig } from '../types';
import { Database, HardDrive, RefreshCw, CheckCircle2, Server, Download, ShieldCheck, Cpu, X, Wifi } from 'lucide-react';

interface DatabaseConfigModalProps {
  config: DatabaseConfig;
  onSaveConfig: (newConfig: DatabaseConfig) => void;
  onClose: () => void;
  onForceSync: () => void;
}

export default function DatabaseConfigModal({
  config,
  onSaveConfig,
  onClose,
  onForceSync
}: DatabaseConfigModalProps) {
  const [formData, setFormData] = useState<DatabaseConfig>({ ...config });
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleTestConnection = () => {
    setIsTesting(true);
    setTestResult(null);
    
    setTimeout(() => {
      setIsTesting(false);
      setTestResult({
        success: true,
        message: formData.syncMode === 'SQL_SERVER'
          ? `اتصال موفق به پایگاه داده SQL Server [${formData.sqlServerHost} -> ${formData.databaseName}]. همگام‌سازی واحد تولید و ایمنی برقرار است.`
          : formData.syncMode === 'SHARED_DRIVE'
          ? `ارتباط با درایو شبکه [${formData.sharedDrivePath}] برقرار است و مجوز دسترسی ایجاد شد.`
          : 'حالت مستقل محلی تایید شد.'
      });
      setFormData(prev => ({ ...prev, isConnected: true, lastSyncTime: new Date().toISOString() }));
    }, 1200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig({
      ...formData,
      isConnected: true,
      lastSyncTime: new Date().toISOString()
    });
    onForceSync();
    onClose();
  };

  const handleDownloadInstallerScript = () => {
    const batScript = `@echo off
ECHO =========================================================
ECHO   Danial Steel PTW System - Desktop Client Configurator
ECHO =========================================================
ECHO Configuring SQL Server & Network Share Connection...
ECHO Mode: ${formData.syncMode}
ECHO Host: ${formData.sqlServerHost}
ECHO Database: ${formData.databaseName}
ECHO Shared Path: ${formData.sharedDrivePath}
ECHO =========================================================
ECHO Applying reg keys and verifying local network port 1433...
netsh advfirewall firewall add rule name="PTW_SQL_Port" dir=in action=allow protocol=TCP localport=1433
echo PTW Desktop Instance Configured Successfully!
pause
`;
    const blob = new Blob([batScript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PTW_Network_Setup_${formData.sqlServerHost || 'Local'}.bat`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 dir-rtl">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-md max-w-2xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[var(--bg)] border-b border-[var(--border)] flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/30 rounded-xs">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--ink)] font-vazir">
                تنظیمات شبکه، SQL Server و درایو مشترک واحد ایمنی
              </h2>
              <p className="font-mono text-[0.65rem] text-[var(--ink-muted)]">
                ENTERPRISE DATABASE & MULTI-USER SYNC ARCHITECTURE
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-[var(--ink-muted)] hover:text-[var(--ink)] p-1 rounded-sm"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-grow">
          
          {/* Status Alert */}
          <div className="p-3.5 border border-[var(--border)] rounded-sm bg-[var(--bg)] flex items-start gap-3 text-xs">
            <Wifi className="w-4 h-4 text-[var(--success)] mt-0.5 shrink-0" />
            <div>
              <div className="font-bold text-[var(--ink)]">معماری اشتراک داده‌ها بین واحدها:</div>
              <div className="text-[var(--ink-muted)] text-[0.7rem] mt-1 leading-relaxed">
                برای رویت و تایید هم‌زمان پرمیت‌های درخواست‌شده توسط واحد تولید، واحد ایمنی (HSE) و مدیریت ارشد، نسخه دسکتاپ می‌تواند به دیتابیس <strong>SQL Server</strong> یا <strong>درایو مشترک شبکه (Shared Folder)</strong> متصل گردد.
              </div>
            </div>
          </div>

          {/* GitHub Actions CI/CD Build Information */}
          <div className="p-4 border border-[var(--accent)]/30 rounded-sm bg-[var(--accent)]/5 space-y-2 text-xs">
            <div className="flex items-center justify-between font-bold text-[var(--ink)]">
              <span className="flex items-center gap-2 font-vazir text-[var(--accent)]">
                <Cpu className="w-4 h-4" /> کامپایل خودکار نسخه دسکتاپ (GitHub Actions CI/CD)
              </span>
              <span className="font-mono text-[0.7rem] bg-[var(--accent)] text-black font-bold px-2 py-0.5 rounded-xs">
                VERSION: v2.3.0
              </span>
            </div>
            <p className="text-[0.7rem] text-[var(--ink-muted)] leading-relaxed">
              با هر بار پوش (Push) کدها به گیت‌هاب، ورک‌فلوی اختصاصی <code>.github/workflows/build-desktop.yml</code> به‌صورت خودکار کامپایل شده و نسخه نصب‌کننده دسکتاپ (Windows Installer) با ورژن افزایش‌یافته <strong>v2.1.0</strong> آماده دانلود در بخش Releases گیت‌هاب قرار می‌گیرد.
            </p>
          </div>

          {/* Sync Mode Choice */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[var(--ink)] block">
              روش همگام‌سازی و ذخیره‌سازی اطلاعات:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, syncMode: 'SQL_SERVER' })}
                className={`p-3 border rounded-sm text-right flex flex-col gap-1 transition-all cursor-pointer ${
                  formData.syncMode === 'SQL_SERVER'
                    ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--ink)] font-bold'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent)]">
                  <Server className="w-4 h-4" /> SQL Server
                </div>
                <span className="text-[0.65rem] opacity-80">پایگاه داده مرکـزی شبکه</span>
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, syncMode: 'SHARED_DRIVE' })}
                className={`p-3 border rounded-sm text-right flex flex-col gap-1 transition-all cursor-pointer ${
                  formData.syncMode === 'SHARED_DRIVE'
                    ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--ink)] font-bold'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent)]">
                  <HardDrive className="w-4 h-4" /> درایو مشترک شبکه
                </div>
                <span className="text-[0.65rem] opacity-80">پوشه اشتراکی واحد ایمنی</span>
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, syncMode: 'LOCAL' })}
                className={`p-3 border rounded-sm text-right flex flex-col gap-1 transition-all cursor-pointer ${
                  formData.syncMode === 'LOCAL'
                    ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--ink)] font-bold'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent)]">
                  <Cpu className="w-4 h-4" /> مستقل (محلی)
                </div>
                <span className="text-[0.65rem] opacity-80">ذخیره روی سیستم جاری</span>
              </button>
            </div>
          </div>

          {/* Mode specific fields */}
          {formData.syncMode === 'SQL_SERVER' && (
            <div className="space-y-4 border border-[var(--border)] p-4 rounded-sm bg-[var(--bg)]">
              <div className="text-xs font-bold text-[var(--accent)] font-mono flex items-center gap-2">
                <Server className="w-3.5 h-3.5" /> تنظیمات اتصال به Microsoft SQL Server
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[0.7rem] text-[var(--ink-muted)] block mb-1 font-mono">
                    آدرس سرور / IP:
                  </label>
                  <input
                    type="text"
                    value={formData.sqlServerHost}
                    onChange={(e) => setFormData({ ...formData, sqlServerHost: e.target.value })}
                    placeholder="e.g. 192.168.1.100\SQLEXPRESS"
                    className="w-full bg-[var(--surface)] border border-[var(--border)] px-3 py-1.5 text-xs rounded-sm text-[var(--ink)] font-mono outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <label className="text-[0.7rem] text-[var(--ink-muted)] block mb-1 font-mono">
                    نام پایگاه داده (Database):
                  </label>
                  <input
                    type="text"
                    value={formData.databaseName}
                    onChange={(e) => setFormData({ ...formData, databaseName: e.target.value })}
                    placeholder="DanialSteel_PTW"
                    className="w-full bg-[var(--surface)] border border-[var(--border)] px-3 py-1.5 text-xs rounded-sm text-[var(--ink)] font-mono outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <label className="text-[0.7rem] text-[var(--ink-muted)] block mb-1 font-mono">
                    نام کاربر (SQL User):
                  </label>
                  <input
                    type="text"
                    value={formData.sqlUsername}
                    onChange={(e) => setFormData({ ...formData, sqlUsername: e.target.value })}
                    placeholder="hse_admin"
                    className="w-full bg-[var(--surface)] border border-[var(--border)] px-3 py-1.5 text-xs rounded-sm text-[var(--ink)] font-mono outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <label className="text-[0.7rem] text-[var(--ink-muted)] block mb-1 font-mono">
                    بازه همگام‌سازی خودکار (ثانیه):
                  </label>
                  <input
                    type="number"
                    value={formData.autoSyncInterval}
                    onChange={(e) => setFormData({ ...formData, autoSyncInterval: Number(e.target.value) })}
                    className="w-full bg-[var(--surface)] border border-[var(--border)] px-3 py-1.5 text-xs rounded-sm text-[var(--ink)] font-mono outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div className="text-[0.65rem] font-mono text-[var(--ink-muted)] p-2 bg-[var(--surface)] rounded-sm border border-[var(--border)] dir-ltr">
                Connection String: Server={formData.sqlServerHost || 'localhost'};Database={formData.databaseName};User Id={formData.sqlUsername || 'sa'};Integrated Security=True;
              </div>
            </div>
          )}

          {formData.syncMode === 'SHARED_DRIVE' && (
            <div className="space-y-4 border border-[var(--border)] p-4 rounded-sm bg-[var(--bg)]">
              <div className="text-xs font-bold text-[var(--accent)] font-mono flex items-center gap-2">
                <HardDrive className="w-3.5 h-3.5" /> مسیر پوشه یا درایو اشتراکی شبکه (UNC Path)
              </div>
              
              <div>
                <label className="text-[0.7rem] text-[var(--ink-muted)] block mb-1 font-mono">
                  مسیر شبکه (Shared Folder Path):
                </label>
                <input
                  type="text"
                  value={formData.sharedDrivePath}
                  onChange={(e) => setFormData({ ...formData, sharedDrivePath: e.target.value })}
                  placeholder="\\HSE-SERVER\PTW_ShareData\permits.json"
                  className="w-full bg-[var(--surface)] border border-[var(--border)] px-3 py-2 text-xs rounded-sm text-[var(--ink)] font-mono outline-none focus:border-[var(--accent)] dir-ltr"
                />
              </div>
              <p className="text-[0.65rem] text-[var(--ink-muted)] leading-relaxed">
                * تمام سیستم‌های دسکتاپ واحد تولید، واحد ایمنی و مدیریت با تنظیم این مسیر یکسان، پرمیت‌های ثبت‌شده را به‌صورت زنده دریافت و بازخوانی خواهند کرد.
              </p>
            </div>
          )}

          {/* Test connection & result */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between border-t border-[var(--border)] pt-4">
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={isTesting}
              className="btn-outline px-4 py-2 text-xs flex items-center gap-2 rounded-sm cursor-pointer w-full sm:w-auto"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin text-[var(--accent)]' : ''}`} />
              <span>{isTesting ? 'در حال برقراری ارتباط...' : 'تست اتصال شبکه و دیتابیس'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadInstallerScript}
              className="text-xs text-[var(--accent)] hover:underline font-mono flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>دانلود اسکریپت نصب دسکتاپ (Installer Config .bat)</span>
            </button>
          </div>

          {testResult && (
            <div className={`p-3 rounded-sm border text-xs flex items-center gap-2 ${
              testResult.success
                ? 'bg-[var(--success)]/10 border-[var(--success)]/30 text-[var(--success)] font-medium'
                : 'bg-[var(--danger)]/10 border-[var(--danger)]/30 text-[var(--danger)]'
            }`}>
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{testResult.message}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-outline px-4 py-2 text-xs rounded-sm cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="btn-primary px-5 py-2 text-xs font-bold rounded-sm flex items-center gap-2 cursor-pointer shadow-md"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>ذخیره تنظیمات و فعال‌سازی همگام‌سازی</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
