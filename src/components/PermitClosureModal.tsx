import React, { useState } from 'react';
import { Permit, UserRole, UserAccount } from '../types';
import { 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  ShieldCheck, 
  Trash2, 
  Wrench, 
  Unlock, 
  X, 
  Check, 
  FileText,
  AlertCircle
} from 'lucide-react';
import SignaturePad from './SignaturePad';
import { getStoredUsers } from '../services/userService';

interface PermitClosureModalProps {
  permit: Permit;
  userRole?: UserRole;
  initialReason?: 'COMPLETED' | 'EXPIRED' | 'UNFINISHED_CANCELLED' | 'WEATHER_TECHNICAL';
  onClose: () => void;
  onConfirmClosure: (closureData: {
    closureReason: string;
    closureNotes: string;
    closureHousekeepingChecked: boolean;
    closureToolsRemoved: boolean;
    closureLotoRemoved: boolean;
    closureApplicantSignature?: string;
    closureApplicantSignedBy?: string;
    closureForemanSignature?: string;
    closureForemanSignedBy?: string;
    closureHseSignature?: string;
    closureHseSignedBy?: string;
    status: 'CLOSED' | 'EXPIRED';
    lotoStatus?: 'UNLOCKED' | 'NOT_REQUIRED';
  }) => void;
}

export default function PermitClosureModal({
  permit,
  userRole = 'HSE',
  initialReason = 'COMPLETED',
  onClose,
  onConfirmClosure
}: PermitClosureModalProps) {
  const [reason, setReason] = useState<'COMPLETED' | 'EXPIRED' | 'UNFINISHED_CANCELLED' | 'WEATHER_TECHNICAL'>(initialReason);
  const [notes, setNotes] = useState('');
  
  // Handover & Housekeeping Checklist
  const [housekeeping, setHousekeeping] = useState(true);
  const [toolsRemoved, setToolsRemoved] = useState(true);
  const [lotoRemoved, setLotoRemoved] = useState(permit.loto?.required ? true : false);
  const [safetiesRestored, setSafetiesRestored] = useState(true);

  // Signatures for Closure
  const [applicantSig, setApplicantSig] = useState<string>(permit.closureApplicantSignature || '');
  const [applicantSigner, setApplicantSigner] = useState<string>(permit.closureApplicantSignedBy || permit.requestedBy || '');
  const [foremanSig, setForemanSig] = useState<string>(permit.closureForemanSignature || '');
  const [foremanSigner, setForemanSigner] = useState<string>(permit.closureForemanSignedBy || permit.issuedBy || '');
  const [hseSig, setHseSig] = useState<string>(permit.closureHseSignature || '');
  const [hseSigner, setHseSigner] = useState<string>(permit.closureHseSignedBy || permit.hseApprovedBy || '');

  const [activeSigningRole, setActiveSigningRole] = useState<'APPLICANT' | 'FOREMAN' | 'HSE' | null>(null);

  // Determine if permit deadline has passed
  const effectiveEnd = permit.extendedUntil ? new Date(permit.extendedUntil) : new Date(permit.endTime);
  const isTimeExpired = new Date() > effectiveEnd;

  const handleSaveSignature = (sigDataUrl: string) => {
    if (activeSigningRole === 'APPLICANT') {
      setApplicantSig(sigDataUrl);
      if (!applicantSigner) setApplicantSigner(permit.requestedBy || 'سرپرست متقاضی');
    } else if (activeSigningRole === 'FOREMAN') {
      setForemanSig(sigDataUrl);
      if (!foremanSigner) setForemanSigner(permit.issuedBy || 'مسئول شیفت');
    } else if (activeSigningRole === 'HSE') {
      setHseSig(sigDataUrl);
      if (!hseSigner) setHseSigner(permit.hseApprovedBy || 'کارشناس HSE');
    }
    setActiveSigningRole(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!housekeeping || !toolsRemoved) {
      if (!window.confirm('آیا مطمئن هستید که بدون تایید نظافت کامل و جمع‌آوری ابزارآلات مایل به بستن پرمیت هستید؟')) {
        return;
      }
    }

    if (permit.loto?.required && permit.loto.status === 'LOCKED' && !lotoRemoved) {
      alert('⚠️ هشدار ایمنی: قفل‌های LOTO هنوز بازگشایی نشده‌اند. لطفاً قبل از اختتام مجوز، باز شدن قفل‌ها را تایید نمایید.');
      return;
    }

    const closureStatus = reason === 'EXPIRED' ? 'EXPIRED' : 'CLOSED';

    onConfirmClosure({
      closureReason: 
        reason === 'COMPLETED' ? 'اتمام کامل و موفقیت‌آمیز عملیات و تحویل سایت' :
        reason === 'EXPIRED' ? 'پایان مهلت پرمیت صادر شده (منقضی شدن اعتبار زمانی)' :
        reason === 'UNFINISHED_CANCELLED' ? 'عدم اتمام کار / نیاز به صدور پرمیت مجدد' :
        'توقف کار به دلایل شرایط محیطی یا نقص فنی',
      closureNotes: notes,
      closureHousekeepingChecked: housekeeping,
      closureToolsRemoved: toolsRemoved,
      closureLotoRemoved: lotoRemoved,
      closureApplicantSignature: applicantSig || permit.applicantSignature,
      closureApplicantSignedBy: applicantSigner,
      closureForemanSignature: foremanSig || permit.foremanSignature,
      closureForemanSignedBy: foremanSigner,
      closureHseSignature: hseSig || permit.hseSignature,
      closureHseSignedBy: hseSigner,
      status: closureStatus,
      lotoStatus: permit.loto?.required ? 'UNLOCKED' : 'NOT_REQUIRED'
    });
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50 dir-rtl">
      <div className="bg-[var(--surface)] border border-white/20 w-full max-w-2xl rounded-md shadow-2xl overflow-hidden max-h-[92vh] flex flex-col font-vazir text-white">
        
        {/* Header */}
        <div className="p-4 bg-[var(--surface-light)] border-b border-[var(--border)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#ff4d00]/20 text-[#ff4d00] rounded-sm border border-[#ff4d00]/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm md:text-base font-bold text-white">
                بستن و اختتام مجوز کار (Permit Closure & Handover)
              </h2>
              <p className="text-[0.65rem] text-white/60 font-mono">
                مجوز شماره: <span className="text-[#ff4d00] font-bold">{permit.id}</span> | عنوان: {permit.title}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-white/60 hover:text-white rounded hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-5 flex-grow text-xs">
          
          {/* Expiration Warning Banner if overdue */}
          {isTimeExpired && (
            <div className="p-3 bg-amber-500/15 border border-amber-500/40 rounded flex items-start gap-2.5 text-amber-300">
              <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold text-xs">هشدار پایان مهلت اعتبار زمانی پرمیت:</div>
                <div className="text-[0.7rem] text-white/80 leading-relaxed">
                  مهلت زمانی مقرر این پرمیت به پایان رسیده است. بر اساس آیین‌نامه ایمنی، کار باید متوقف شده و پرمیت رسماً بسته شود یا در صورت نیاز به ادامه کار، پرمیت جدیدی صادر یا تمدید گردد.
                </div>
              </div>
            </div>
          )}

          {/* Section 1: Reason for Closure */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-sky-400 block flex items-center gap-1.5">
              <FileText className="w-4 h-4" /> ۱. علت بستن و وضعیت پایان کار:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setReason('COMPLETED')}
                className={`p-3 rounded border text-right transition-all cursor-pointer flex items-center justify-between ${
                  reason === 'COMPLETED'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold ring-1 ring-emerald-400'
                    : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                }`}
              >
                <div>
                  <div className="text-xs">اتمام کامل و موفقیت‌آمیز کار</div>
                  <div className="text-[0.65rem] opacity-70 mt-0.5">عملیات پایان یافته و محل تحویل داده می‌شود</div>
                </div>
                {reason === 'COMPLETED' && <Check className="w-4 h-4 text-emerald-400" />}
              </button>

              <button
                type="button"
                onClick={() => setReason('EXPIRED')}
                className={`p-3 rounded border text-right transition-all cursor-pointer flex items-center justify-between ${
                  reason === 'EXPIRED'
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300 font-bold ring-1 ring-amber-400'
                    : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                }`}
              >
                <div>
                  <div className="text-xs">پایان مهلت پرمیت صادر شده</div>
                  <div className="text-[0.65rem] opacity-70 mt-0.5">اتمام مهلت اعتبار و نیاز به بستن/صدور مجدد</div>
                </div>
                {reason === 'EXPIRED' && <Check className="w-4 h-4 text-amber-400" />}
              </button>

              <button
                type="button"
                onClick={() => setReason('UNFINISHED_CANCELLED')}
                className={`p-3 rounded border text-right transition-all cursor-pointer flex items-center justify-between ${
                  reason === 'UNFINISHED_CANCELLED'
                    ? 'bg-rose-500/20 border-rose-400 text-rose-300 font-bold ring-1 ring-rose-400'
                    : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                }`}
              >
                <div>
                  <div className="text-xs">عدم اتمام کار / نیاز به مجوز جدید</div>
                  <div className="text-[0.65rem] opacity-70 mt-0.5">کار نیمه‌کاره مانده و پرمیت فعلی باطل می‌شود</div>
                </div>
                {reason === 'UNFINISHED_CANCELLED' && <Check className="w-4 h-4 text-rose-400" />}
              </button>

              <button
                type="button"
                onClick={() => setReason('WEATHER_TECHNICAL')}
                className={`p-3 rounded border text-right transition-all cursor-pointer flex items-center justify-between ${
                  reason === 'WEATHER_TECHNICAL'
                    ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-bold ring-1 ring-sky-400'
                    : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                }`}
              >
                <div>
                  <div className="text-xs">توقف ناشی از شرایط جوی یا فنی</div>
                  <div className="text-[0.65rem] opacity-70 mt-0.5">بارندگی، باد شدید، خرابی تجهیزات جانبی</div>
                </div>
                {reason === 'WEATHER_TECHNICAL' && <Check className="w-4 h-4 text-sky-400" />}
              </button>
            </div>
          </div>

          {/* Section 2: Housekeeping & Safety Handover Checklist */}
          <div className="space-y-2 p-3.5 bg-white/5 border border-white/10 rounded">
            <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> ۲. چک‌لیست کنترلی تحویل، پاکسازی و ایمن‌سازی محل (Housekeeping):
            </div>
            
            <div className="space-y-2 mt-2">
              <label className="flex items-center gap-2 p-2 bg-[#0c0c0e] border border-white/10 rounded cursor-pointer hover:border-emerald-400/50 transition-colors">
                <input
                  type="checkbox"
                  checked={housekeeping}
                  onChange={(e) => setHousekeeping(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer"
                />
                <span className="text-white/90">
                  <strong>نظافت محیط:</strong> کلیه ضایعات، براده‌های جوشکاری، روغن و مواد قابل اشتعال از محل جمع‌آوری و پاکسازی شد.
                </span>
              </label>

              <label className="flex items-center gap-2 p-2 bg-[#0c0c0e] border border-white/10 rounded cursor-pointer hover:border-emerald-400/50 transition-colors">
                <input
                  type="checkbox"
                  checked={toolsRemoved}
                  onChange={(e) => setToolsRemoved(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer"
                />
                <span className="text-white/90">
                  <strong>جمع‌آوری ابزارآلات:</strong> کلیه کابل‌ها، شیلنگ‌ها، دستگاه جوش و تجهیزات اجرایی از محیط خارج گردید.
                </span>
              </label>

              {permit.loto?.required && (
                <label className="flex items-center gap-2 p-2 bg-amber-950/20 border border-amber-500/30 rounded cursor-pointer hover:border-amber-400 transition-colors">
                  <input
                    type="checkbox"
                    checked={lotoRemoved}
                    onChange={(e) => setLotoRemoved(e.target.checked)}
                    className="w-4 h-4 accent-amber-500 cursor-pointer"
                  />
                  <span className="text-amber-200">
                    <strong>رفع ایزولاسیون و بازگشایی قفل LOTO:</strong> قفل‌ها ({permit.loto.lockNumber}) و برچسب‌های ایمنی باز و مدار تجهیز به حالت نرمال بازگردانده شد.
                  </span>
                </label>
              )}

              <label className="flex items-center gap-2 p-2 bg-[#0c0c0e] border border-white/10 rounded cursor-pointer hover:border-emerald-400/50 transition-colors">
                <input
                  type="checkbox"
                  checked={safetiesRestored}
                  onChange={(e) => setSafetiesRestored(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer"
                />
                <span className="text-white/90">
                  <strong>سیستم‌های ایمنی:</strong> حفاظ‌ها، سوئیچ‌های اضطراری و علائم هشداردهنده تجهیز به وضعیت عملیاتی بازگشت.
                </span>
              </label>
            </div>
          </div>

          {/* Section 3: Notes & Comments */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-white block">
              ۳. توضیحات تکمیلی و نکات تحویل شیفت (اختیاری):
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="مثال: کار جوشکاری تکمیل شد، تجهیز تست سرد گردید و بدون مشکل آماده راه‌اندازی است..."
              className="w-full p-2.5 bg-[#0c0c0e] border border-white/20 text-xs text-white rounded outline-none focus:border-sky-400 font-vazir"
            />
          </div>

          {/* Section 4: Multi-Role Handover & Closure Signatures */}
          <div className="space-y-2 p-3.5 bg-white/5 border border-white/10 rounded">
            <div className="text-xs font-bold text-sky-300 flex items-center justify-between">
              <span>۴. امضاهای تایید اختتام و تحویل‌گیری پرمیت:</span>
              <span className="text-[0.6rem] font-mono text-white/50">HANDOVER SIGNATURES</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Applicant / Requester */}
              <div className="p-2.5 bg-[#0c0c0e] border border-white/10 rounded flex flex-col justify-between h-32">
                <div>
                  <div className="text-[0.7rem] font-bold text-amber-400">۱. تحویل‌دهنده (متقاضی)</div>
                  <div className="text-[0.65rem] text-white/70 mt-0.5">{applicantSigner || 'سرپرست متقاضی'}</div>
                </div>
                <div>
                  {applicantSig ? (
                    <div className="flex items-center gap-1 text-emerald-400 text-[0.65rem] font-bold">
                      <Check className="w-3.5 h-3.5" /> امضا ثبت شد
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveSigningRole('APPLICANT')}
                      className="w-full py-1 bg-amber-500 hover:bg-amber-400 text-black text-[0.65rem] font-bold rounded cursor-pointer"
                    >
                      امضای متقاضی
                    </button>
                  )}
                </div>
              </div>

              {/* Shift Foreman */}
              <div className="p-2.5 bg-[#0c0c0e] border border-white/10 rounded flex flex-col justify-between h-32">
                <div>
                  <div className="text-[0.7rem] font-bold text-sky-400">۲. تحویل‌گیرنده (شیفت)</div>
                  <div className="text-[0.65rem] text-white/70 mt-0.5">{foremanSigner || 'مسئول شیفت بهره‌برداری'}</div>
                </div>
                <div>
                  {foremanSig ? (
                    <div className="flex items-center gap-1 text-emerald-400 text-[0.65rem] font-bold">
                      <Check className="w-3.5 h-3.5" /> امضا ثبت شد
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveSigningRole('FOREMAN')}
                      className="w-full py-1 bg-sky-500 hover:bg-sky-400 text-black text-[0.65rem] font-bold rounded cursor-pointer"
                    >
                      امضای مسئول شیفت
                    </button>
                  )}
                </div>
              </div>

              {/* HSE Officer */}
              <div className="p-2.5 bg-[#0c0c0e] border border-white/10 rounded flex flex-col justify-between h-32">
                <div>
                  <div className="text-[0.7rem] font-bold text-emerald-400">۳. تایید نهایی بستن (HSE)</div>
                  <div className="text-[0.65rem] text-white/70 mt-0.5">{hseSigner || 'کارشناس HSE'}</div>
                </div>
                <div>
                  {hseSig ? (
                    <div className="flex items-center gap-1 text-emerald-400 text-[0.65rem] font-bold">
                      <Check className="w-3.5 h-3.5" /> تایید و امضا شد
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveSigningRole('HSE')}
                      className="w-full py-1 bg-emerald-500 hover:bg-emerald-400 text-black text-[0.65rem] font-bold rounded cursor-pointer"
                    >
                      امضا و بایگانی (HSE)
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-white/10 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="btn-outline px-4 py-2 text-xs font-bold cursor-pointer"
            >
              انصراف
            </button>

            <button
              type="submit"
              className="px-6 py-2.5 bg-[#ff4d00] hover:bg-[#ff661a] text-black text-xs font-black rounded cursor-pointer flex items-center gap-2 shadow-lg transition-transform active:scale-95"
            >
              <CheckCircle className="w-4 h-4" />
              <span>ثبت قطعی اختتام و بستن پرمیت</span>
            </button>
          </div>
        </form>
      </div>

      {/* Signature Pad for Closure Signatures */}
      {activeSigningRole && (
        <SignaturePad
          title={`ثبت امضای اختتام پرمیت - ${
            activeSigningRole === 'APPLICANT' ? 'سرپرست واحد متقاضی (تحویل‌دهنده)' :
            activeSigningRole === 'FOREMAN' ? 'مسئول شیفت بهره‌برداری (تحویل‌گیرنده)' :
            'واحد ایمنی و بهداشت (HSE)'
          }`}
          onSave={handleSaveSignature}
          onCancel={() => setActiveSigningRole(null)}
        />
      )}
    </div>
  );
}
