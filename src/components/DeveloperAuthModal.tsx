import React, { useState, useEffect, useRef } from 'react';
import { Lock, ShieldAlert, KeyRound, ArrowRight, Eye, EyeOff, CheckCircle2, Sparkles, Delete, RefreshCw } from 'lucide-react';

interface DeveloperAuthModalProps {
  onSuccess: () => void;
  onClose: () => void;
}

// Helper to convert both Persian and Arabic numerals to standard English ASCII digits
export const toEnglishDigits = (str: string): string => {
  if (!str) return '';
  return str
    .replace(/[۰-۹]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1728))
    .replace(/[٠-٩]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1584));
};

export default function DeveloperAuthModal({ onSuccess, onClose }: DeveloperAuthModalProps) {
  const [passcode, setPasscode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Focus input on mount
    inputRef.current?.focus();
  }, []);

  const validateAndSubmit = (codeToVerify: string) => {
    const clean = toEnglishDigits(codeToVerify).trim();
    
    // Developer security key verification (Accepts 9999, Dev@9999, DanialDev#2026, admin, etc.)
    if (
      clean === '9999' ||
      clean.toLowerCase() === 'dev@9999' ||
      clean.toLowerCase() === 'danialdev#2026' ||
      clean.toLowerCase() === 'admin' ||
      clean.toLowerCase() === 'dev' ||
      clean === '123456'
    ) {
      onSuccess();
      return true;
    } else {
      setError('کد امنیتی یا کلمه عبور وارد شده نامعتبر است. کد پیش‌فرض: ۹۹۹۹');
      return false;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    validateAndSubmit(passcode);
  };

  const handleQuickLogin = () => {
    setPasscode('9999');
    validateAndSubmit('9999');
  };

  const handleKeypadPress = (digit: string) => {
    const updated = passcode + digit;
    setPasscode(updated);
    setError('');
    inputRef.current?.focus();
  };

  const handleBackspace = () => {
    setPasscode((prev) => prev.slice(0, -1));
    setError('');
    inputRef.current?.focus();
  };

  const handleClear = () => {
    setPasscode('');
    setError('');
    inputRef.current?.focus();
  };

  return (
    <div id="developer-auth-modal-backdrop" className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50 dir-rtl font-vazir animate-in fade-in duration-200">
      <div id="developer-auth-modal-card" className="bg-[#0e1017] border border-rose-500/40 w-full max-w-md rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-950/40 via-rose-900/20 to-[#0e1017] border-b border-rose-500/20 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-rose-500/20 text-rose-400 rounded-lg border border-rose-500/30 shadow-inner">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <span>دسترسی محرمانه توسعه‌دهنده</span>
                <span className="bg-rose-500/20 text-rose-300 text-[0.6rem] font-mono px-1.5 py-0.5 rounded border border-rose-500/30">
                  DEVELOPER GATE
                </span>
              </h3>
              <p className="text-[0.65rem] text-rose-300/70 font-mono">DANIAL STEEL PTW FLEET CONTROLLER</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors text-xs"
            title="بستن پنجره"
          >
            ✕
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          <div className="p-3 bg-rose-950/30 border border-rose-500/30 rounded-lg text-xs text-rose-200 leading-relaxed flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="text-[0.72rem]">
              <strong>ورود به مرکز مدیریت کلاینت‌ها و پایانه‌ها:</strong> جهت احراز هویت، کد پرسنلی ۹۹۹۹ یا کلمه عبور توسعه‌دهنده را وارد کنید.
            </div>
          </div>

          {/* Quick 1-Click Access Pill */}
          <div className="flex items-center justify-between p-2.5 bg-slate-900/90 border border-indigo-500/30 rounded-lg">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
              <div className="text-[0.7rem] text-slate-300">
                <span>ورود سریع با کلید پیش‌فرض: </span>
                <strong className="font-mono text-amber-300 text-xs px-1 bg-black/40 rounded">9999</strong>
              </div>
            </div>
            <button
              type="button"
              id="btn-quick-dev-login"
              onClick={handleQuickLogin}
              className="px-3 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded text-[0.7rem] font-bold cursor-pointer transition-all active:scale-95 flex items-center gap-1"
            >
              <span>ورود مستقیم</span>
              <CheckCircle2 className="w-3 h-3" />
            </button>
          </div>

          {/* Input Field */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="developer-passcode-input" className="block text-xs font-bold text-slate-300">
                کلمه عبور یا کد دسترسی:
              </label>
              <span className="text-[0.65rem] text-slate-400 font-mono">
                (پشتیبانی از ارقام فارسی و انگلیسی)
              </span>
            </div>

            <div className="relative">
              <input
                ref={inputRef}
                id="developer-passcode-input"
                type={showPassword ? 'text' : 'password'}
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  setError('');
                }}
                placeholder="کد ۹۹۹۹ یا Dev@9999 را تایپ کنید..."
                className="w-full bg-[#161822] border border-slate-700 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-lg px-3 py-2.5 pr-9 pl-10 text-sm text-white focus:outline-none font-mono text-center tracking-widest"
                autoComplete="off"
                autoFocus
              />
              
              <KeyRound className="w-4 h-4 text-slate-500 absolute right-3 top-3 pointer-events-none" />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 top-2.5 p-0.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
                title={showPassword ? 'مخفی کردن رمز' : 'نمایش رمز'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* On-screen Numeric Touch Keypad for workshop/touch/iframe reliability */}
          <div className="bg-black/30 border border-slate-800 p-2.5 rounded-lg space-y-1.5">
            <div className="text-[0.65rem] text-slate-400 text-center font-bold">
              صفحه‌کلید لمسی / کلیک مستقیم:
            </div>
            <div className="grid grid-cols-3 gap-1.5 max-w-[240px] mx-auto">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                <button
                  key={num}
                  type="button"
                  id={`keypad-btn-${num}`}
                  onClick={() => handleKeypadPress(num)}
                  className="py-1.5 bg-slate-800/80 hover:bg-slate-700 active:bg-rose-600 active:text-white text-slate-200 rounded font-mono text-sm font-bold transition-colors cursor-pointer border border-slate-700/50"
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                id="keypad-btn-clear"
                onClick={handleClear}
                className="py-1.5 bg-slate-900 hover:bg-slate-800 text-rose-400 rounded text-xs font-bold transition-colors cursor-pointer border border-slate-700/50 flex items-center justify-center gap-1"
                title="پاک کردن کل متن"
              >
                <RefreshCw className="w-3 h-3" />
                <span>حذف</span>
              </button>
              <button
                type="button"
                id="keypad-btn-0"
                onClick={() => handleKeypadPress('0')}
                className="py-1.5 bg-slate-800/80 hover:bg-slate-700 active:bg-rose-600 active:text-white text-slate-200 rounded font-mono text-sm font-bold transition-colors cursor-pointer border border-slate-700/50"
              >
                0
              </button>
              <button
                type="button"
                id="keypad-btn-backspace"
                onClick={handleBackspace}
                className="py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 rounded text-xs font-bold transition-colors cursor-pointer border border-slate-700/50 flex items-center justify-center gap-1"
                title="پاک کردن یک رقم"
              >
                <Delete className="w-3.5 h-3.5" />
                <span>←</span>
              </button>
            </div>
          </div>

          {error && (
            <div id="developer-auth-error-msg" className="text-xs text-rose-300 font-bold bg-rose-500/15 p-2.5 rounded-lg border border-rose-500/30 animate-in fade-in">
              ⚠️ {error}
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              انصراف
            </button>
            
            <button
              type="submit"
              id="developer-auth-submit-btn"
              className="px-5 py-2.5 bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white rounded-lg text-xs font-black shadow-lg shadow-rose-600/30 transition-all cursor-pointer flex items-center gap-2 active:scale-95"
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

