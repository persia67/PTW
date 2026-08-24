import React, { useState, useRef, useEffect, useCallback } from 'react';
import { UserAccount } from '../types';
import { 
  ShieldCheck, 
  Fingerprint, 
  Camera, 
  KeyRound, 
  UserCheck, 
  FileSpreadsheet, 
  AlertCircle, 
  CheckCircle2, 
  Users, 
  Sparkles, 
  Check, 
  Lock, 
  ScanFace,
  RefreshCw,
  Eye,
  EyeOff,
  Building2,
  BadgeCheck,
  ChevronLeft
} from 'lucide-react';
import { PRESET_USERS } from '../hooks/useAuth';

interface LoginModalProps {
  currentUser?: UserAccount;
  usersList?: UserAccount[];
  onLoginWithCredentials: (personnelCode: string, nationalId: string, method?: 'CREDENTIALS' | 'BIOMETRIC_FINGERPRINT' | 'FACE_RECOGNITION') => { success: boolean; user?: UserAccount; error?: string };
  onLoginWithBiometrics: (user?: UserAccount) => Promise<{ success: boolean; user?: UserAccount; error?: string }>;
  onLoginWithFace: (user: UserAccount) => { success: boolean; user?: UserAccount; error?: string };
  onClose?: () => void;
  isGateMode?: boolean; // When true, shown as mandatory login screen before entering app
  onOpenUserManager?: () => void;
}

type AuthTab = 'CREDENTIALS' | 'FINGERPRINT' | 'FACE';

export default function LoginModal({
  currentUser,
  usersList = PRESET_USERS,
  onLoginWithCredentials,
  onLoginWithBiometrics,
  onLoginWithFace,
  onClose,
  isGateMode = false,
  onOpenUserManager
}: LoginModalProps) {
  const [activeTab, setActiveTab] = useState<AuthTab>('CREDENTIALS');
  const [personnelCode, setPersonnelCode] = useState(currentUser?.personnelCode || '');
  const [nationalId, setNationalId] = useState(currentUser?.nationalId || '');
  const [showNationalId, setShowNationalId] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Selected quick user
  const [selectedQuickUser, setSelectedQuickUser] = useState<UserAccount | null>(currentUser || usersList[0] || null);

  // Face recognition webcam states
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [faceScanProgress, setFaceScanProgress] = useState(0);
  const [isScanningFace, setIsScanningFace] = useState(false);
  const [recognizedUser, setRecognizedUser] = useState<UserAccount | null>(null);

  // Fingerprint simulation state
  const [isScanningFingerprint, setIsScanningFingerprint] = useState(false);
  const [fingerprintSuccess, setFingerprintSuccess] = useState(false);

  const stopCamera = useCallback(() => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
  }, [cameraStream]);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    setFaceScanProgress(0);
    setIsScanningFace(false);
    setRecognizedUser(null);

    if (typeof window === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('دسترسی به دوربین/وب‌کم در این مرورگر پشتیبانی نمی‌شود.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      console.warn('Camera error in face auth', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError('دسترسی به وب‌کم توسط کاربر یا مرورگر مسدود شده است.');
      } else {
        setCameraError('وب‌کم یا دوربینی متصل به سیستم یافت نشد.');
      }
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'FACE') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [activeTab, startCamera, stopCamera]);

  const handleSelectPreset = (u: UserAccount) => {
    setSelectedQuickUser(u);
    setPersonnelCode(u.personnelCode);
    setNationalId(u.nationalId);
    setErrorMessage('');
    setSuccessMessage('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!personnelCode.trim() || !nationalId.trim()) {
      setErrorMessage('لطفاً هم کد پرسنلی و هم کد ملی ۱۰ رقمی را وارد نمایید.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const res = onLoginWithCredentials(personnelCode, nationalId, 'CREDENTIALS');
      setIsLoading(false);
      if (res.success && res.user) {
        setSuccessMessage(`خوش آمدید ${res.user.fullName} (${res.user.department})`);
        setTimeout(() => {
          if (onClose) onClose();
        }, 600);
      } else {
        setErrorMessage(res.error || 'کد پرسنلی یا کد ملی وارد شده در سامانه معتبر نمی‌باشد.');
      }
    }, 300);
  };

  const handleTriggerFingerprint = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    setIsScanningFingerprint(true);
    setFingerprintSuccess(false);

    try {
      const target = selectedQuickUser || currentUser || usersList[0];
      const res = await onLoginWithBiometrics(target);
      setIsScanningFingerprint(false);

      if (res.success && res.user) {
        setFingerprintSuccess(true);
        setSuccessMessage(`احراز هویت بیومتریک تایید شد: ${res.user.fullName}`);
        setTimeout(() => {
          if (onClose) onClose();
        }, 800);
      } else {
        setErrorMessage(res.error || 'اثر انگشت شناسایی نشد. لطفاً از طریق کد پرسنلی و کد ملی وارد شوید.');
      }
    } catch (e) {
      setIsScanningFingerprint(false);
      setErrorMessage('خطا در فراخوانی حسگر اثر انگشت.');
    }
  };

  const handleScanFace = () => {
    if (!cameraStream || cameraError) return;
    setIsScanningFace(true);
    setFaceScanProgress(10);
    setErrorMessage('');
    setSuccessMessage('');

    const targetUser = selectedQuickUser || currentUser || usersList.find(u => u.faceRegistered) || usersList[0];

    const interval = setInterval(() => {
      setFaceScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanningFace(false);
          setRecognizedUser(targetUser);

          // Complete Face Login
          const res = onLoginWithFace(targetUser);
          if (res.success) {
            setSuccessMessage(`چهره شناسایی و تایید گردید: ${targetUser.fullName}`);
            stopCamera();
            setTimeout(() => {
              if (onClose) onClose();
            }, 900);
          } else {
            setErrorMessage(res.error || 'چهره منطبق بر لیست مجاز سیستم شناسایی نشد.');
          }
          return 100;
        }
        return prev + 25;
      });
    }, 250);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 z-50 dir-rtl font-vazir animate-fade-in overflow-y-auto">
      <div className="bg-[#141417] border border-white/15 w-full max-w-xl rounded-md shadow-2xl overflow-hidden my-auto">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 bg-[#0c0c0e] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#ff4d00] text-black rounded font-black shadow-[0_0_15px_rgba(255,77,0,0.4)]">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold bg-[#ff4d00]/20 text-[#ff4d00] border border-[#ff4d00]/30 px-2 py-0.5 rounded">
                  درگاه امن ورود و کنترل اختیارات
                </span>
                <span className="text-[10px] font-mono text-white/50">PTW SECURE GATE</span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-white mt-0.5">
                احراز هویت پرسنل و صاحبان امضای پرمیت
              </h2>
            </div>
          </div>

          {!isGateMode && onClose && (
            <button
              onClick={onClose}
              className="text-white/60 hover:text-white text-xs font-bold px-2.5 py-1.5 border border-white/10 hover:border-white/30 rounded cursor-pointer transition-colors"
            >
              بستن
            </button>
          )}
        </div>

        {/* Informative Sub-header */}
        <div className="bg-[#ff4d00]/10 border-b border-[#ff4d00]/20 px-4 py-2.5 flex items-center justify-between text-xs font-bold text-[#ff4d00]">
          <span className="flex items-center gap-1.5">
            <BadgeCheck className="w-4 h-4" />
            ورود با کد پرسنلی و کد ملی ۱۰ رقمی (تشخیص خودکار سطح امضا و اختیارات)
          </span>
          {onOpenUserManager && (
            <button
              type="button"
              onClick={onOpenUserManager}
              className="text-xs text-white/80 hover:text-white underline cursor-pointer flex items-center gap-1 font-mono"
            >
              <Users className="w-3.5 h-3.5 text-[#ff4d00]" /> لیست پرسنل مجاز
            </button>
          )}
        </div>

        {/* Method Switcher Tabs */}
        <div className="grid grid-cols-3 border-b border-white/10 bg-[#0c0c0e] text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('CREDENTIALS')}
            className={`py-3 px-2 flex items-center justify-center gap-2 border-b-2 cursor-pointer transition-colors ${
              activeTab === 'CREDENTIALS'
                ? 'border-[#ff4d00] text-[#ff4d00] bg-white/5'
                : 'border-transparent text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>کد پرسنلی و کد ملی</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('FINGERPRINT')}
            className={`py-3 px-2 flex items-center justify-center gap-2 border-b-2 cursor-pointer transition-colors ${
              activeTab === 'FINGERPRINT'
                ? 'border-[#00e5ff] text-[#00e5ff] bg-[#00e5ff]/5'
                : 'border-transparent text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Fingerprint className="w-4 h-4 text-[#00e5ff]" />
            <span>اثر انگشت (موبایل)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('FACE')}
            className={`py-3 px-2 flex items-center justify-center gap-2 border-b-2 cursor-pointer transition-colors ${
              activeTab === 'FACE'
                ? 'border-[#00ffaa] text-[#00ffaa] bg-[#00ffaa]/5'
                : 'border-transparent text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <ScanFace className="w-4 h-4 text-[#00ffaa]" />
            <span>تشخیص چهره (وب‌کم)</span>
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">

          {/* Feedback Messages */}
          {errorMessage && (
            <div className="p-3 bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-bold rounded flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold rounded flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* TAB 1: CREDENTIALS (PERSONNEL CODE + NATIONAL ID) */}
          {activeTab === 'CREDENTIALS' && (
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-white flex items-center justify-between">
                  <span>کد پرسنلی (Personnel Code):</span>
                  <span className="text-[11px] font-mono text-white/50">مثال: 1008 یا 2041 یا DS-4050</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={personnelCode}
                    onChange={(e) => {
                      setPersonnelCode(e.target.value);
                      setErrorMessage('');
                    }}
                    placeholder="کد پرسنلی خود را وارد کنید..."
                    className="w-full p-2.5 bg-[#0c0c0e] border border-white/15 focus:border-[#ff4d00] text-white font-mono text-sm font-bold rounded outline-none transition-colors"
                  />
                  <span className="absolute left-3 top-2.5 text-xs font-mono text-white/40">DS-CODE</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-white flex items-center justify-between">
                  <span>کد ملی ۱۰ رقمی (National ID):</span>
                  <button
                    type="button"
                    onClick={() => setShowNationalId(!showNationalId)}
                    className="text-[11px] text-[#00e5ff] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {showNationalId ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showNationalId ? 'مخفی‌سازی' : 'نمایش ارقام'}
                  </button>
                </label>
                <input
                  type={showNationalId ? 'text' : 'password'}
                  required
                  value={nationalId}
                  onChange={(e) => {
                    setNationalId(e.target.value);
                    setErrorMessage('');
                  }}
                  placeholder="کد ملی ۱۰ رقمی بدون خط تیره..."
                  maxLength={10}
                  className="w-full p-2.5 bg-[#0c0c0e] border border-white/15 focus:border-[#ff4d00] text-white font-mono text-sm font-bold rounded outline-none transition-colors"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-[#ff4d00] hover:bg-[#e04400] text-black font-black text-xs uppercase tracking-wider rounded cursor-pointer transition-all shadow-[0_0_15px_rgba(255,77,0,0.3)] flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                  <span>ورود و احراز هویت در سامانه پرمیت</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: BIOMETRIC FINGERPRINT (MOBILE / FINGERPRINT SENSORS) */}
          {activeTab === 'FINGERPRINT' && (
            <div className="p-4 bg-[#0c0c0e] border border-white/10 rounded space-y-4 text-center">
              <div className="p-4 bg-[#00e5ff]/10 border border-[#00e5ff]/20 rounded-full w-24 h-24 mx-auto flex items-center justify-center">
                <Fingerprint className={`w-14 h-14 text-[#00e5ff] ${isScanningFingerprint ? 'animate-pulse scale-110' : ''}`} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-white">احراز هویت بیومتریک اثر انگشت</h3>
                <p className="text-xs text-white/60 mt-1 max-w-sm mx-auto leading-relaxed">
                  در دستگاه‌های موبایل، تبلت‌های کارگاهی و رایانه‌های مجهز به حسگر اثر انگشت، انگشت خود را روی حسگر قرار دهید.
                </p>
              </div>

              {selectedQuickUser && (
                <div className="p-3 bg-white/5 border border-white/10 rounded text-xs text-right space-y-1">
                  <div className="flex items-center justify-between text-[#00e5ff] font-bold">
                    <span>اکانت هدف جهت تطبیق اثر انگشت:</span>
                    <span className="font-mono">{selectedQuickUser.personnelCode}</span>
                  </div>
                  <div className="text-white font-bold">{selectedQuickUser.fullName} - {selectedQuickUser.department}</div>
                  <div className="text-[11px] text-white/60">
                    وضعیت دسترسی: {selectedQuickUser.isSignatory ? '✅ صاحب امضا و تاییدکننده رسمی' : '📝 متقاضی ثبت پرمیت'}
                  </div>
                </div>
              )}

              <button
                type="button"
                disabled={isScanningFingerprint}
                onClick={handleTriggerFingerprint}
                className="w-full py-3 bg-[#00e5ff] hover:bg-[#00c8e0] text-black font-black text-xs rounded cursor-pointer transition-all shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center justify-center gap-2"
              >
                {isScanningFingerprint ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>در حال اسکن و تایید اثر انگشت...</span>
                  </>
                ) : (
                  <>
                    <Fingerprint className="w-4 h-4" />
                    <span>اسکن و ورود با اثر انگشت</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* TAB 3: FACIAL RECOGNITION (WINDOWS WEBCAM / CAMERA) */}
          {activeTab === 'FACE' && (
            <div className="space-y-4">
              <div className="relative bg-black border border-white/15 rounded overflow-hidden flex flex-col items-center justify-center min-h-[220px]">
                {cameraError ? (
                  <div className="p-6 text-center space-y-2">
                    <AlertCircle className="w-10 h-10 text-[#ff4d00] mx-auto" />
                    <p className="text-xs text-[#ff4d00] font-bold">{cameraError}</p>
                    <p className="text-[11px] text-white/60">
                      می‌توانید از تب «کد پرسنلی و کد ملی» برای ورود استفاده نمایید.
                    </p>
                  </div>
                ) : (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-[220px] object-cover scale-x-[-1]"
                    />
                    
                    {/* Face Target Reticle */}
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                      <div className={`w-36 h-48 border-2 rounded-3xl transition-all duration-300 flex items-center justify-center ${
                        isScanningFace ? 'border-[#00ffaa] shadow-[0_0_25px_rgba(0,255,170,0.6)] animate-pulse' : 'border-white/40 border-dashed'
                      }`}>
                        <span className="text-[10px] bg-black/60 px-2 py-0.5 rounded text-white/80 font-mono">
                          {isScanningFace ? `اسکن چهره... ${faceScanProgress}%` : 'محل قرارگیری چهره'}
                        </span>
                      </div>
                    </div>

                    {isScanningFace && (
                      <div className="absolute bottom-2 left-4 right-4 bg-black/80 p-2 rounded border border-[#00ffaa]/50 flex items-center gap-3">
                        <RefreshCw className="w-4 h-4 text-[#00ffaa] animate-spin shrink-0" />
                        <div className="flex-1">
                          <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                            <div className="h-full bg-[#00ffaa] transition-all duration-200" style={{ width: `${faceScanProgress}%` }} />
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-[#00ffaa] font-bold">{faceScanProgress}%</span>
                      </div>
                    )}
                  </>
                )}
              </div>

              {!cameraError && (
                <button
                  type="button"
                  disabled={isScanningFace || !cameraStream}
                  onClick={handleScanFace}
                  className="w-full py-3 bg-[#00ffaa] hover:bg-[#00e095] text-black font-black text-xs rounded cursor-pointer transition-all shadow-[0_0_15px_rgba(0,255,170,0.3)] flex items-center justify-center gap-2"
                >
                  <ScanFace className="w-4 h-4" />
                  <span>انطباق چهره و ورود به سامانه</span>
                </button>
              )}
            </div>
          )}

          {/* Quick Select Authorized Personnel Carousel */}
          <div className="pt-3 border-t border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-white/70">
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#ff4d00]" />
                پرسنل و صاحبان امضای تعریف‌شده در سامانه (انتخاب سریع جهت تست):
              </span>
              <span className="text-[10px] font-mono text-white/40">{usersList.length} اکانت فعال</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1 bg-[#0c0c0e] border border-white/10 rounded">
              {usersList.map((user) => {
                const isSelected = (selectedQuickUser?.id === user.id) || (personnelCode === user.personnelCode);
                return (
                  <div
                    key={user.id}
                    onClick={() => handleSelectPreset(user)}
                    className={`p-2.5 border rounded cursor-pointer transition-all text-xs text-right flex flex-col justify-between ${
                      isSelected
                        ? 'border-[#ff4d00] bg-[#ff4d00]/15 text-white shadow-sm'
                        : 'border-white/5 bg-[#141417] text-white/80 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <UserCheck className={`w-3.5 h-3.5 ${isSelected ? 'text-[#ff4d00]' : 'text-white/50'}`} />
                        <span>{user.fullName}</span>
                      </div>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded font-mono ${
                        user.isSignatory 
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}>
                        {user.isSignatory ? 'صاحب امضا' : 'متقاضی'}
                      </span>
                    </div>

                    <div className="text-[11px] text-white/60 truncate">{user.department}</div>
                    
                    <div className="flex items-center justify-between text-[10px] font-mono text-white/50 mt-1 pt-1 border-t border-white/5">
                      <span>پرسنلی: <strong className="text-white">{user.personnelCode}</strong></span>
                      <span>کد ملی: <strong className="text-[#ff4d00]">{user.nationalId}</strong></span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
