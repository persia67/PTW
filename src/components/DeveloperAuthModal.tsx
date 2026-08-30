import React, { useState } from 'react';
import { Lock, ShieldAlert, KeyRound, ArrowRight, CheckCircle2 } from 'lucide-react';

interface DeveloperAuthModalProps {
  onSuccess: () => void;
  onClose: () => void;
}

export default function DeveloperAuthModal({ onSuccess, onClose }: DeveloperAuthModalProps) {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Developer security key verification (Personnel Code 9999 or Dev Passcode)
    if (passcode.trim() === '9999' || passcode.trim() === 'Dev@9999' || passcode.trim() === 'DanialDev#2026') {
      onSuccess();
    } else {
      setError('کد امنیتی یا کلمه عبور توسعه‌دهنده (Developer Secret Key) نامعتبر است.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 dir-rtl font-vazir">
      <div className="bg-[#0f1117] border border-rose-500/40 w-full max-w-md rounded-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="bg-rose-500/10 border-b border-rose-500/20 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-500/20 text-rose-400 rounded">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">دسترسی محرمانه توسعه‌دهنده (Developer Gate)</h3>
              <p className="text-[0.65rem] text-rose-300/70 font-mono">RESTRICTED FLEET COMMAND SYSTEM</p>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="p-3 bg-rose-950/30 border border-rose-500/30 rounded text-xs text-rose-200 leading-relaxed flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <strong>هشدار امنیتی:</strong> این بخش منحصراً برای توسعه‌دهنده و تیم IT جهت مدیریت کلاینت‌ها، استقرار بسته‌های آپدیت OTA و دستورات تله‌متری سراسری در نظر گرفته شده است و سایر پرسنل کارخانه به آن دسترسی ندارند.
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center justify-between">
              <span>رمز عبور توسعه‌دهنده / Developer Security Key:</span>
              <span className="text-[0.65rem] text-slate-500 font-mono">کد پرسنلی ۹۹۹۹</span>
            </label>
            <div className="relative">
              <input
                type="password"
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  setError('');
                }}
                placeholder="کلمه عبور امنیتی توسعه‌دهنده را وارد کنید..."
                className="w-full bg-[#161822] border border-slate-700 focus:border-rose-500 rounded px-3 py-2 text-sm text-white focus:outline-none font-mono"
                autoFocus
              />
              <KeyRound className="w-4 h-4 text-slate-500 absolute left-3 top-3 pointer-events-none" />
            </div>
          </div>

          {error && (
            <div className="text-xs text-rose-400 font-bold bg-rose-500/10 p-2.5 rounded border border-rose-500/30">
              ⚠️ {error}
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-bold transition-colors cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded text-xs font-black shadow-lg shadow-rose-600/30 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>تایید و ورود به ناوگان</span>
              <ArrowRight className="w-3.5 h-3.5 rotate-180" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
