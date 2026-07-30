import React, { useState } from 'react';
import { PRESET_USERS } from '../hooks/useAuth';
import { UserAccount } from '../types';
import { ShieldCheck, Lock, User, Monitor, Key, CheckCircle } from 'lucide-react';

interface LoginModalProps {
  currentUser?: UserAccount;
  onLogin: (username: string, passwordHash: string) => boolean;
  onClose: () => void;
}

export default function LoginModal({ currentUser, onLogin, onClose }: LoginModalProps) {
  const [selectedUsername, setSelectedUsername] = useState(currentUser?.username || 'hse.officer');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const selectedUserObj = PRESET_USERS.find(u => u.username === selectedUsername);

  // Auto-fill password for ease of test when selecting a user if empty
  const handleSelectUser = (user: UserAccount) => {
    setSelectedUsername(user.username);
    setPassword(user.passwordHash);
    setErrorMsg('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      setErrorMsg('لطفاً رمز عبور کاربر را وارد نمایید.');
      return;
    }
    const success = onLogin(selectedUsername, password);
    if (success) {
      onClose();
    } else {
      setErrorMsg('کلمه عبور وارد شده اشتباه است. لطفاً رمز عبور صحیح اکانت را وارد نمایید.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 dir-rtl">
      <div className="bg-[var(--surface)] border border-[var(--border)] w-full max-w-lg rounded-sm shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-[var(--border)] bg-[var(--surface-light)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[var(--accent)] text-black rounded-xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--ink)] font-vazir">ورود به سامانه پرمیت کارخانه دانیال استیل</h3>
              <p className="text-[0.65rem] font-mono text-[var(--ink-muted)]">WINDOWS WORKSTATION AUTHENTICATION</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[var(--ink-muted)] hover:text-[var(--ink)] text-xs font-bold px-2 py-1 border border-[var(--border)] rounded-xs"
          >
            بستن
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleFormSubmit} className="p-6 space-y-5">
          <div className="p-3 bg-[var(--bg)] border border-[var(--border)] rounded-xs flex items-center gap-3 text-xs">
            <Monitor className="w-5 h-5 text-[var(--accent)] shrink-0" />
            <div className="text-[0.7rem]">
              <div className="font-bold text-[var(--ink)]">شناسایی خودکار دسکتاپ ویندوز:</div>
              <div className="font-mono text-[var(--ink-muted)]">
                DOMAIN: DANIAL-STEEL-CORP \{selectedUserObj?.workstationName || 'WS-LOCAL'}
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-[var(--danger)]/15 border border-[var(--danger)] text-[var(--danger)] text-xs font-vazir font-bold rounded-xs">
              {errorMsg}
            </div>
          )}

          {/* User selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[var(--ink)] font-vazir block">
              انتخاب اکانت شغلی / پست سازمانی:
            </label>
            <div className="grid grid-cols-1 gap-2">
              {PRESET_USERS.map((user) => (
                <div
                  key={user.id}
                  onClick={() => handleSelectUser(user)}
                  className={`p-3 border rounded-xs cursor-pointer flex items-center justify-between transition-colors ${
                    selectedUsername === user.username
                      ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--ink)]'
                      : 'bg-[var(--bg)] border-[var(--border)] text-[var(--ink-muted)] hover:border-[var(--accent)]/50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <User className={`w-4 h-4 ${selectedUsername === user.username ? 'text-[var(--accent)]' : ''}`} />
                    <div>
                      <div className="text-xs font-bold font-vazir text-[var(--ink)]">
                        {user.fullName} ({user.department})
                      </div>
                      <div className="text-[0.65rem] font-mono">
                        نام کاربری: <span className="text-[var(--accent)]">{user.username}</span> | کد: {user.personnelCode}
                      </div>
                    </div>
                  </div>
                  {selectedUsername === user.username && (
                    <CheckCircle className="w-4 h-4 text-[var(--accent)]" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink)] font-vazir flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-[var(--accent)]" /> کلمه عبور سیستم (Password):
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={`رمز عبور کاربر ${selectedUserObj?.fullName || ''}`}
              className="w-full px-3 py-2 bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--ink)] rounded-xs outline-none focus:border-[var(--accent)] font-mono"
            />
            <p className="text-[0.65rem] text-[var(--ink-muted)] font-vazir">
              💡 رمز عبور اختصاصی: <code className="text-[var(--accent)] font-bold">{selectedUserObj?.passwordHash}</code> (یا رمز عبور عمومی آزمایشی: <code>123456</code>)
            </p>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-outline px-4 py-2 text-xs font-bold cursor-pointer font-vazir"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="btn-primary px-5 py-2 text-xs font-bold cursor-pointer font-vazir flex items-center gap-1.5"
            >
              <Lock className="w-4 h-4" /> ورود و احراز هویت
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
