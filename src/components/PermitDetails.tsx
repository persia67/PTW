import React, { useState, useRef, useEffect } from 'react';
import { Permit, PermitStatus, UserRole, UserAccount, PermitApproval } from '../types';
import { ArrowRight, Printer, Download, Lock, Unlock, CheckCircle, Clock, XCircle, Archive, Camera, AlertTriangle, PhoneCall, ShieldCheck, Check, Key, User, Share2, ExternalLink, Copy, ThumbsUp, ThumbsDown, FileText, Send, Calendar, RefreshCw } from 'lucide-react';
import SignaturePad from './SignaturePad';
import CameraCapture from './CameraCapture';
import PermitClosureModal from './PermitClosureModal';
import { formatJalali } from '../utils/dateUtils';
import { exportElementToPdf } from '../utils/pdfExport';
import { printElement } from '../utils/printHelper';
import UnifiedPermitDocument from './UnifiedPermitDocument';
import { PRESET_USERS, verifyUserCredentials, findUserByCredentials } from '../hooks/useAuth';
import { generateApprovalToken } from '../utils/n8nWebhook';
import { getStoredUsers } from '../services/userService';

interface PermitDetailsProps {
  permit: Permit;
  userRole?: UserRole;
  onUpdate: (id: string, updates: Partial<Permit>) => void;
  onApproveWorkflow?: (id: string, role: string, userName: string, comment?: string) => void;
  onRejectWorkflow?: (id: string, role: string, userName: string, reason: string) => void;
  onBack: () => void;
}

export default function PermitDetails({ 
  permit, 
  userRole = 'HSE', 
  onUpdate, 
  onApproveWorkflow,
  onRejectWorkflow,
  onBack 
}: PermitDetailsProps) {
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [activeSignRole, setActiveSignRole] = useState<UserRole>('HSE');
  const [showCameraModal, setShowCameraModal] = useState(false);
  
  // Signature Authentication Verification State
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authRole, setAuthRole] = useState<UserRole>('HSE');
  const [authPersonnelCode, setAuthPersonnelCode] = useState('');
  const [authNationalId, setAuthNationalId] = useState('');
  const [authError, setAuthError] = useState('');
  const [authenticatedSigner, setAuthenticatedSigner] = useState<UserAccount | null>(null);

  // n8n & Smart Workflow Approval Modal States
  const [showWorkflowModal, setShowWorkflowModal] = useState(false);
  const [workflowAction, setWorkflowAction] = useState<'approve' | 'reject'>('approve');
  const [workflowComment, setWorkflowComment] = useState('');
  const [showN8nLinksModal, setShowN8nLinksModal] = useState(false);
  const [copiedLinkType, setCopiedLinkType] = useState<string | null>(null);

  // Permit Closure & Handover Modal States
  const [showClosureModal, setShowClosureModal] = useState(false);
  const [closureInitialReason, setClosureInitialReason] = useState<'COMPLETED' | 'EXPIRED' | 'UNFINISHED_CANCELLED' | 'WEATHER_TECHNICAL'>('COMPLETED');

  // Real-time Expiration Evaluation
  const effectiveEnd = permit.extendedUntil ? new Date(permit.extendedUntil) : new Date(permit.endTime);
  const isTimeExpired = new Date() > effectiveEnd;
  const isPermitActiveOrExtended = permit.status === 'ACTIVE' || permit.status === 'EXTENDED' || permit.status === 'approved';
  const isOverdue = isPermitActiveOrExtended && isTimeExpired;

  // Calculate remaining or overdue duration
  const getTimeDiffText = () => {
    const diffMs = effectiveEnd.getTime() - Date.now();
    const isPast = diffMs < 0;
    const absDiffMinutes = Math.floor(Math.abs(diffMs) / (1000 * 60));
    const hours = Math.floor(absDiffMinutes / 60);
    const mins = absDiffMinutes % 60;

    if (isPast) {
      return `${hours > 0 ? `${hours} ساعت و ` : ''}${mins} دقیقه پیش به پایان رسیده است`;
    } else {
      return `${hours > 0 ? `${hours} ساعت و ` : ''}${mins} دقیقه باقی‌مانده`;
    }
  };

  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    if (printRef.current) {
      printElement(printRef.current, `مجوز انجام کار - ${permit.id}`);
    } else {
      window.print();
    }
  };

  const handleDownloadPDF = async () => {
    if (!printRef.current) return;
    try {
      await exportElementToPdf(printRef.current, {
        fileName: `permit-${permit.id}.pdf`,
        scale: 2.5
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('امکان تولید مستقیم فایل PDF مقدور نشد. لطفاً از دکمه "چاپ پرمیت (A4)" استفاده کرده و گزینه "ذخیره به عنوان PDF" را انتخاب فرمایید.');
    }
  };

  const handleStatusChange = (newStatus: PermitStatus) => {
    if (newStatus === 'ACTIVE') {
      if (permit.loto?.required && permit.loto?.status !== 'LOCKED') {
        alert('پیش از تایید و فعال‌سازی مجوز، قفل‌های ایمنی (LOTO) باید اعمال و تایید شوند.');
        return;
      }
      setActiveSignRole('HSE');
      setShowSignatureModal(true);
      return;
    }

    if (newStatus === 'CANCELLED') {
      const reason = window.prompt('لطفا دلیل ابطال پرمیت را وارد کنید:');
      if (reason === null) return;
      onUpdate(permit.id, { status: newStatus, cancellationReason: reason, cancellationTime: new Date().toISOString() });
    } else {
      onUpdate(permit.id, { status: newStatus });
    }
  };

  const triggerRoleSignature = (role: UserRole) => {
    setAuthRole(role);
    setAuthError('');
    const allUsers = getStoredUsers();
    // Preselect user matching role with signatory permission
    const matchedUser = allUsers.find(u => {
      if (role === 'PRODUCTION' || role === 'APPLICANT') {
        return (u.role === 'PRODUCTION' || u.role === 'MAINTENANCE' || u.role === 'ELECTRICAL' || u.role === 'APPLICANT') && u.isSignatory;
      }
      return u.role === role && u.isSignatory;
    }) || allUsers[0];

    setAuthPersonnelCode(matchedUser ? matchedUser.personnelCode : '');
    setAuthNationalId(matchedUser ? matchedUser.nationalId : '');
    setShowAuthModal(true);
  };

  const handleVerifyPasswordAndSign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authPersonnelCode.trim() || !authNationalId.trim()) {
      setAuthError('لطفاً کد پرسنلی و کد ملی ۱۰ رقمی مسئول را وارد نمایید.');
      return;
    }
    const user = verifyUserCredentials(authPersonnelCode, authNationalId);
    if (!user) {
      setAuthError('⛔ کد پرسنلی یا کد ملی وارد شده نامعتبر است. امضا فقط با هویت تایید شده امکان‌پذیر است.');
      return;
    }

    if (!user.isSignatory) {
      setAuthError(`کاربر «${user.fullName}» فاقد مجوز و حق امضای رسمی در سیستم است.`);
      return;
    }

    // Role eligibility check
    const isApplicantRole = authRole === 'PRODUCTION' || authRole === 'APPLICANT';
    const isUserApplicant = user.role === 'PRODUCTION' || user.role === 'MAINTENANCE' || user.role === 'ELECTRICAL' || user.role === 'APPLICANT';

    if (isApplicantRole && !isUserApplicant) {
      setAuthError('کاربر انتخابی فاقد اختیارات سرپرست واحد متقاضی (تولید/نت/برق/مکانیک) است.');
      return;
    }
    if (!isApplicantRole && user.role !== authRole) {
      setAuthError(`کاربر انتخابی فاقد لایسنس و پست سازمانی مربوط به مرحله [${authRole}] می‌باشد.`);
      return;
    }

    // Validation successful!
    setAuthenticatedSigner(user);
    setShowAuthModal(false);
    setActiveSignRole(authRole);
    setShowSignatureModal(true);
  };

  const handleSignatureSave = (signature: string) => {
    setShowSignatureModal(false);
    const nowIso = new Date().toISOString();
    const signerName = authenticatedSigner ? `${authenticatedSigner.fullName} (${authenticatedSigner.department})` : undefined;

    if (activeSignRole === 'HSE') {
      onUpdate(permit.id, { 
        status: 'ACTIVE', 
        hseApprovedBy: signerName || permit.hseApprovedBy || 'مهندس ایمنی (HSE)',
        hseSignature: signature,
        hseApprovedAt: nowIso
      });
    } else if (activeSignRole === 'PRODUCTION' || activeSignRole === 'APPLICANT') {
      onUpdate(permit.id, {
        applicantSignature: signature,
        applicantSignedAt: nowIso,
        applicantSignedBy: signerName,
        productionSignature: signature,
        requestedBy: signerName || permit.requestedBy || 'سرپرست واحد متقاضی'
      });
    } else if (activeSignRole === 'MANAGER') {
      onUpdate(permit.id, {
        managerSignature: signature,
        managerApprovedBy: signerName || 'مدیریت ارشد دانیال استیل',
        managerApprovedAt: nowIso
      });
    } else if (activeSignRole === 'FOREMAN') {
      onUpdate(permit.id, {
        foremanSignature: signature,
        foremanSignedAt: nowIso,
        issuedBy: signerName || permit.issuedBy || 'مسئول شیفت بهره‌برداری'
      });
    }
  };

  const handleOpenClosureModal = (reason: 'COMPLETED' | 'EXPIRED' | 'UNFINISHED_CANCELLED' | 'WEATHER_TECHNICAL' = 'COMPLETED') => {
    setClosureInitialReason(reason);
    setShowClosureModal(true);
  };

  const handleConfirmClosure = (closureData: {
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
  }) => {
    setShowClosureModal(false);
    const nowIso = new Date().toISOString();

    const updates: Partial<Permit> = {
      status: closureData.status,
      closedAt: nowIso,
      closedBy: `کاربر (${userRole})`,
      closureReason: closureData.closureReason,
      closureNotes: closureData.closureNotes,
      closureHousekeepingChecked: closureData.closureHousekeepingChecked,
      closureToolsRemoved: closureData.closureToolsRemoved,
      closureLotoRemoved: closureData.closureLotoRemoved,
      closureApplicantSignature: closureData.closureApplicantSignature,
      closureApplicantSignedAt: nowIso,
      closureApplicantSignedBy: closureData.closureApplicantSignedBy,
      closureForemanSignature: closureData.closureForemanSignature,
      closureForemanSignedAt: nowIso,
      closureForemanSignedBy: closureData.closureForemanSignedBy,
      closureHseSignature: closureData.closureHseSignature,
      closureHseSignedAt: nowIso,
      closureHseSignedBy: closureData.closureHseSignedBy,
    };

    if (permit.loto?.required && closureData.lotoStatus) {
      updates.loto = {
        ...permit.loto,
        status: closureData.lotoStatus,
        removedBy: closureData.closureHseSignedBy || closureData.closureApplicantSignedBy || 'مسئول ایمنی',
        removedAt: nowIso
      };
    }

    onUpdate(permit.id, updates);
  };

  const handleCameraCapture = (dataUrl: string) => {
    setShowCameraModal(false);
    const newAttachments = [...(permit.attachments || []), dataUrl];
    onUpdate(permit.id, { attachments: newAttachments });
  };

  const handleExtend = () => {
    const hours = window.prompt('چند ساعت تمدید شود؟', '2');
    if (hours && !isNaN(Number(hours))) {
      const currentEnd = permit.extendedUntil ? new Date(permit.extendedUntil) : new Date(permit.endTime);
      const newEnd = new Date(currentEnd.getTime() + Number(hours) * 60 * 60 * 1000).toISOString();
      onUpdate(permit.id, { extendedUntil: newEnd, status: 'EXTENDED' });
    }
  };

  const handleLotoLock = () => {
    onUpdate(permit.id, {
      loto: {
        ...permit.loto,
        status: 'LOCKED',
        appliedBy: 'مسئول ایزولاسیون / مجری',
        appliedAt: new Date().toISOString()
      }
    });
  };

  const handleLotoUnlock = () => {
    onUpdate(permit.id, {
      loto: {
        ...permit.loto,
        status: 'UNLOCKED',
        removedBy: 'مسئول ایزولاسیون / مجری',
        removedAt: new Date().toISOString()
      }
    });
  };

  const formatDate = (isoString?: string) => {
    return formatJalali(isoString);
  };

  return (
    <div className="max-w-5xl mx-auto mt-4">
      {/* Workflow & Approval System 7-Stage Stepper Bar */}
      <div className="bg-[#141417] border border-white/10 p-5 mb-6 print:hidden shadow-xl rounded-md">
        <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-sky-400" />
            <h2 className="text-sm font-bold text-white font-vazir">
              چرخه گردش‌کار و امضاهای تایید هوشمند n8n (Workflow Status)
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-sky-400 bg-sky-500/10 px-2.5 py-1 rounded border border-sky-400/30">
              وضعیت فعلی: {permit.status}
            </span>
            <button
              onClick={() => setShowN8nLinksModal(true)}
              className="text-xs bg-sky-500 hover:bg-sky-400 text-black font-bold px-3 py-1 rounded cursor-pointer flex items-center gap-1.5 transition-colors"
              title="تولید لینک‌های امضای هوشمند تک‌کلیکی n8n"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>لینک امضای n8n</span>
            </button>
          </div>
        </div>

        {/* 7-Stage Workflow Visual Stepper */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-center">
          {[
            { key: 'draft', label: 'پیش‌نویس اولیه', role: 'متقاضی' },
            { key: 'pending_supervisor', label: 'منتظر سرپرست', role: 'سرپرست' },
            { key: 'pending_hse', label: 'منتظر کارشناس HSE', role: 'HSE' },
            { key: 'pending_area_owner', label: 'منتظر صاحب منطقه', role: 'صاحب منطقه/مدیر' },
            { key: 'approved', label: 'تایید و صادر شده', role: 'نهایی' },
            { key: 'rejected', label: 'رد شده', role: 'لغو' },
            { key: 'expired', label: 'منقضی شده', role: 'سیستم' }
          ].map((stage, idx) => {
            const currentStatusNorm = (permit.status || 'draft').toLowerCase();
            const isActive = currentStatusNorm === stage.key;
            const isApproved = (currentStatusNorm === 'approved' || currentStatusNorm === 'active') && stage.key !== 'rejected' && stage.key !== 'expired';
            const isRejected = currentStatusNorm === 'rejected' && stage.key === 'rejected';
            
            let colorClass = 'bg-white/5 border-white/10 text-white/50';
            if (isActive) {
              colorClass = 'bg-sky-500/20 border-sky-400 text-sky-300 ring-2 ring-sky-500/50';
            } else if (isApproved && (stage.key === 'draft' || stage.key === 'pending_supervisor' || stage.key === 'pending_hse' || stage.key === 'pending_area_owner' || stage.key === 'approved')) {
              colorClass = 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400';
            } else if (isRejected) {
              colorClass = 'bg-rose-500/20 border-rose-500 text-rose-300';
            }

            return (
              <div key={stage.key} className={`p-2.5 border rounded-sm flex flex-col items-center justify-center transition-all ${colorClass}`}>
                <div className="text-[0.6rem] font-mono opacity-70 mb-0.5">مرحله {idx + 1}</div>
                <div className="text-[0.7rem] font-bold font-vazir leading-tight">{stage.label}</div>
                <div className="text-[0.6rem] text-white/40 mt-1 font-mono">{stage.role}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Bar - Hidden in print */}
      <div className="bg-[#141417] border border-white/10 p-6 md:p-8 mb-6 print:hidden shadow-xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex flex-col gap-2">
            <button onClick={onBack} className="text-[#e2e2e6] hover:bg-white/10 transition-colors w-9 h-9 flex items-center justify-center bg-[#0c0c0e] border border-white/10 mb-2 cursor-pointer">
              <ArrowRight className="w-5 h-5" />
            </button>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-black text-white tracking-tight uppercase font-vazir">
                مجوز کار <span className="font-mono text-[#ff4d00]">{permit.id}</span>
              </h1>
              <span className="px-3 py-1 bg-[#0c0c0e] border border-white/10 text-white font-mono font-bold text-xs tracking-wider uppercase">
                {permit.status}
              </span>
              {permit.serialNumber && (
                <span className="px-2.5 py-0.5 bg-white/5 border border-white/10 text-white/70 font-mono text-xs">
                  سریال: {permit.serialNumber}
                </span>
              )}
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2.5">
            {/* Direct Permit Closure Action */}
            {permit.status !== 'CLOSED' && permit.status !== 'CANCELLED' && (
              <button
                onClick={() => handleOpenClosureModal(isTimeExpired ? 'EXPIRED' : 'COMPLETED')}
                className="bg-amber-500 hover:bg-amber-400 text-black font-black flex items-center gap-2 px-4 py-2.5 text-xs cursor-pointer rounded-md shadow-md transition-colors"
                title="بستن رسمی پرمیت به دلیل اتمام کار، انقضای مهلت یا توقف عملیات"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>بستن پرمیت (اتمام کار / مهلت)</span>
              </button>
            )}

            {/* Extend Permit Validity Action */}
            {permit.status !== 'CLOSED' && permit.status !== 'CANCELLED' && (
              <button
                onClick={handleExtend}
                className="bg-sky-500/20 border border-sky-500 text-sky-300 hover:bg-sky-500 hover:text-black font-bold flex items-center gap-2 px-4 py-2.5 text-xs cursor-pointer rounded-md transition-colors"
                title="تمدید مدت زمان اعتبار مجوز کار"
              >
                <Clock className="w-4 h-4" />
                <span>تمدید مهلت اعتبار</span>
              </button>
            )}

            {/* Direct Workflow Approve & Reject Actions */}
            {permit.status !== 'CLOSED' && permit.status !== 'CANCELLED' && (
              <>
                <button
                  onClick={() => {
                    setWorkflowAction('approve');
                    setShowWorkflowModal(true);
                  }}
                  className="bg-emerald-500 hover:bg-emerald-400 text-black font-black flex items-center gap-2 px-4 py-2.5 text-xs cursor-pointer rounded-md shadow-md transition-colors"
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span>تایید و ارسال به مرحله بعد</span>
                </button>
                
                <button
                  onClick={() => {
                    setWorkflowAction('reject');
                    setShowWorkflowModal(true);
                  }}
                  className="bg-rose-500/20 border border-rose-500 text-rose-300 hover:bg-rose-500 hover:text-black font-bold flex items-center gap-2 px-4 py-2.5 text-xs cursor-pointer rounded-md transition-colors"
                >
                  <ThumbsDown className="w-4 h-4" />
                  <span>رد درخواست پرمیت</span>
                </button>
              </>
            )}

            <button onClick={() => setShowCameraModal(true)} className="btn-outline flex items-center gap-2 px-4 py-2.5 text-xs cursor-pointer rounded-md">
              <Camera className="w-4 h-4 text-sky-400" /> عکس‌برداری
            </button>
            <button 
              onClick={handlePrint} 
              className="bg-[#ff4d00] hover:bg-[#ff661a] text-black font-black flex items-center gap-2 px-5 py-2.5 text-xs cursor-pointer rounded-md shadow-[0_0_15px_rgba(255,77,0,0.3)] hover:shadow-[0_0_20px_rgba(255,77,0,0.5)] transition-all transform hover:-translate-y-0.5"
              title="چاپ مستقیم فرم پرمیت با قالب استاندارد A4"
            >
              <Printer className="w-4 h-4" /> <span>چاپ پرمیت (A4)</span>
            </button>
            <button onClick={handleDownloadPDF} className="btn-outline flex items-center gap-2 px-4 py-2.5 text-xs cursor-pointer rounded-md">
              <Download className="w-4 h-4 text-emerald-400" /> دانلود PDF
            </button>
          </div>
        </div>

        {/* Real-time Expiration / Overdue Alert Banner */}
        {isOverdue && (
          <div className="mt-5 p-4 bg-rose-500/15 border-2 border-rose-500 rounded-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-rose-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-rose-500 text-black font-bold rounded">
                <AlertTriangle className="w-6 h-6 animate-bounce" />
              </div>
              <div>
                <div className="text-sm font-black text-rose-300 font-vazir">
                  ⚠️ مهلت پرمیت صادر شده به پایان رسیده است! ({getTimeDiffText()})
                </div>
                <div className="text-xs text-white/80 mt-0.5 font-vazir">
                  مهلت زمانی مقرر به پایان رسیده است. طبق آیین‌نامه ایمنی واحد HSE، ادامه کار غیرمجاز است و پرمیت باید مختومه شده یا بلافاصله تمدید گردد.
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <button
                onClick={() => handleOpenClosureModal('EXPIRED')}
                className="flex-1 md:flex-none px-4 py-2 bg-rose-500 hover:bg-rose-400 text-black text-xs font-black rounded cursor-pointer transition-colors flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>بستن به دلیل انقضای مهلت</span>
              </button>
              <button
                onClick={handleExtend}
                className="flex-1 md:flex-none px-4 py-2 bg-sky-500 hover:bg-sky-400 text-black text-xs font-bold rounded cursor-pointer transition-colors flex items-center justify-center gap-1.5"
              >
                <Clock className="w-4 h-4" />
                <span>تمدید اعتبار زمانی</span>
              </button>
            </div>
          </div>
        )}

        {/* Active Validity Time Remaining Badge */}
        {isPermitActiveOrExtended && !isTimeExpired && (
          <div className="mt-5 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-md flex items-center justify-between text-xs text-emerald-300">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              <span>مهلت اعتبار زمانی فعال پرمیت: <strong className="text-white font-mono">{getTimeDiffText()}</strong> (پایان اعتبار: {formatDate(permit.extendedUntil || permit.endTime)})</span>
            </div>
            <button
              onClick={handleExtend}
              className="text-[0.65rem] text-sky-300 hover:text-sky-200 underline cursor-pointer"
            >
              + نیاز به تمدید ساعت کار
            </button>
          </div>
        )}

        {/* Closed Permit Summary Notice */}
        {permit.status === 'CLOSED' && (
          <div className="mt-5 p-4 bg-emerald-500/10 border-2 border-emerald-500 rounded-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-emerald-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500 text-black font-bold rounded">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm font-black text-emerald-300 font-vazir">
                  ✓ این مجوز کار با موفقیت خاتمه یافته و رسماً بسته شده است (CLOSED)
                </div>
                <div className="text-xs text-white/80 mt-0.5 font-vazir">
                  علت بستن: <strong>{permit.closureReason || 'اتمام کامل کار و تحویل سایت'}</strong> | تاریخ بستن: {formatDate(permit.closedAt)}
                  {permit.closureNotes ? ` | توضیحات: ${permit.closureNotes}` : ''}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs bg-black/40 px-3 py-1.5 rounded border border-emerald-500/30">
              <span>نظافت: {permit.closureHousekeepingChecked ? '✓ تایید' : '---'}</span>
              <span>•</span>
              <span>ابزار: {permit.closureToolsRemoved ? '✓ جمع‌آوری' : '---'}</span>
              <span>•</span>
              <span>LOTO: {permit.closureLotoRemoved ? '✓ بازگشایی' : '---'}</span>
            </div>
          </div>
        )}

        {/* Multi-Role Signature Quick Action Panel */}
        <div className="mt-6 pt-5 border-t border-white/10 print:hidden">
          <div className="text-xs font-bold text-white mb-3 flex items-center justify-between">
            <span className="flex items-center gap-2 font-vazir text-sky-400">
              <ShieldCheck className="w-4 h-4" /> 
              درخواست و امضای الکترونیک مسئولین (نقش فعال جاری: <strong className="text-white bg-sky-500/20 px-2 py-0.5 rounded border border-sky-400/30">{userRole}</strong>)
            </span>
            <span className="text-[0.65rem] font-mono text-white/50">INTER-UNIT MULTI-SIGNATURE WORKFLOW</span>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* 1. Production */}
            <div className={`p-3 border rounded flex flex-col justify-between ${
              permit.productionSignature ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300' : 'bg-white/5 border-white/10 text-white/80'
            }`}>
              <div>
                <div className="text-[0.7rem] font-bold">۱. واحد تولید / درخواست‌کننده</div>
                <div className="text-[0.65rem] text-white/60 mt-0.5">{permit.requestedBy || 'سرپرست تولید'}</div>
              </div>
              <div className="mt-3">
                {permit.productionSignature ? (
                  <span className="text-[0.65rem] font-bold text-emerald-400 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> امضا و ثبت شد
                  </span>
                ) : (
                  <button
                    onClick={() => triggerRoleSignature('PRODUCTION')}
                    className="w-full py-1.5 bg-[#ff4d00] hover:bg-[#ff661a] text-black text-[0.65rem] font-bold rounded cursor-pointer transition-colors"
                  >
                    امضا (واحد تولید)
                  </button>
                )}
              </div>
            </div>

            {/* 2. HSE */}
            <div className={`p-3 border rounded flex flex-col justify-between ${
              permit.hseSignature ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300' : 'bg-white/5 border-white/10 text-white/80'
            }`}>
              <div>
                <div className="text-[0.7rem] font-bold">۲. واحد ایمنی و HSE</div>
                <div className="text-[0.65rem] text-white/60 mt-0.5">{permit.hseApprovedBy || 'کارشناس HSE'}</div>
              </div>
              <div className="mt-3">
                {permit.hseSignature ? (
                  <span className="text-[0.65rem] font-bold text-emerald-400 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> تایید و امضا شد
                  </span>
                ) : (
                  <button
                    onClick={() => triggerRoleSignature('HSE')}
                    className="w-full py-1.5 bg-[#00e5ff] hover:bg-[#00c8e0] text-black text-[0.65rem] font-bold rounded cursor-pointer transition-colors"
                  >
                    تایید و امضا (HSE)
                  </button>
                )}
              </div>
            </div>

            {/* 3. Shift Foreman */}
            <div className={`p-3 border rounded flex flex-col justify-between ${
              permit.foremanSignature ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300' : 'bg-white/5 border-white/10 text-white/80'
            }`}>
              <div>
                <div className="text-[0.7rem] font-bold">۳. مسئول نوبت‌کاری / شیفت</div>
                <div className="text-[0.65rem] text-white/60 mt-0.5">{permit.issuedBy || 'فورمن شیفت'}</div>
              </div>
              <div className="mt-3">
                {permit.foremanSignature ? (
                  <span className="text-[0.65rem] font-bold text-emerald-400 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> صادر و امضا شد
                  </span>
                ) : (
                  <button
                    onClick={() => triggerRoleSignature('FOREMAN')}
                    className="w-full py-1.5 bg-amber-400 hover:bg-amber-500 text-black text-[0.65rem] font-bold rounded cursor-pointer transition-colors"
                  >
                    امضا (مسئول شیفت)
                  </button>
                )}
              </div>
            </div>

            {/* 4. Manager */}
            <div className={`p-3 border rounded flex flex-col justify-between ${
              permit.managerSignature ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300' : 'bg-white/5 border-white/10 text-white/80'
            }`}>
              <div>
                <div className="text-[0.7rem] font-bold">۴. مدیریت مجتمع / ارشد</div>
                <div className="text-[0.65rem] text-white/60 mt-0.5">{permit.managerApprovedBy || 'مدیریت کارخانه'}</div>
              </div>
              <div className="mt-3">
                {permit.managerSignature ? (
                  <span className="text-[0.65rem] font-bold text-emerald-400 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> تصویب مدیریت
                  </span>
                ) : (
                  <button
                    onClick={() => triggerRoleSignature('MANAGER')}
                    className="w-full py-1.5 bg-purple-500 hover:bg-purple-600 text-white text-[0.65rem] font-bold rounded cursor-pointer transition-colors"
                  >
                    تصویب مدیریت
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* LOTO Actions Banner */}
        {permit.loto?.required && permit.status !== 'CLOSED' && permit.status !== 'CANCELLED' && (
          <div className="mt-6 p-5 bg-[#ff4d00]/10 border border-[#ff4d00] print:hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="bg-[#ff4d00] w-10 h-10 flex items-center justify-center text-black font-mono font-black text-xl">!</div>
              <div>
                <h3 className="text-base font-bold text-[#ff4d00] tracking-tight uppercase">// مدیریت انرژی خطرناک (LOTO)</h3>
                <p className="text-xs font-mono text-white/80 mt-1 font-bold">تجهیز: {permit.loto.equipment} | قفل: {permit.loto.lockNumber}</p>
              </div>
            </div>
            <div className="flex gap-3 w-full md:w-auto">
              {(permit.loto.status === 'NOT_REQUIRED' || permit.loto.status === 'UNLOCKED') && (
                <button onClick={handleLotoLock} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-[#ff4d00] hover:bg-[#cc3d00] text-black font-mono font-black text-xs uppercase transition-colors cursor-pointer border border-white/10">
                  <Lock className="w-4 h-4" /> اعمال قفل
                </button>
              )}
              {permit.loto.status === 'LOCKED' && (
                <button onClick={handleLotoUnlock} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-[#00ffaa] hover:bg-[#00cc88] text-black font-mono font-black text-xs uppercase transition-colors cursor-pointer border border-white/10">
                  <Unlock className="w-4 h-4" /> باز کردن قفل
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Quick Print Banner (Screen view only) */}
      <div className="flex items-center justify-between bg-[#141417] border border-white/10 p-3 mb-2 rounded-t-lg print:hidden">
        <div className="flex items-center gap-2 text-xs font-mono text-white/70">
          <Printer className="w-4 h-4 text-[#ff4d00]" />
          <span>پیش‌نمایش فرم رسمی قابل چاپ (فرمت استاندارد A4)</span>
        </div>
        <button 
          onClick={handlePrint}
          className="btn-primary text-xs px-4 py-1.5 flex items-center gap-2 font-bold cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>پرینت فرم</span>
        </button>
      </div>

      {/* Official Printable Form Document - 100% Unified with Danial Steel PTW Form */}
      <div ref={printRef} className="printable-area bg-white p-2 sm:p-4 print:p-0 flex justify-center border-2 border-black rounded-b-lg print:rounded-none">
        <UnifiedPermitDocument
          permit={permit}
          isBlank={false}
          colorMode="COLOR"
        />
      </div>

      {/* Cancelation stamp */}
      {permit.status === "CANCELLED" && (
        <div className="mt-4 border-2 border-red-600 bg-red-50 p-3 text-red-900 font-bold text-center rotate-[-1deg]">
          <div className="text-xl mb-1">مجوز ابطال گردیده است</div>
          <div className="text-xs">دلیل: {permit.cancellationReason} | زمان: {formatDate(permit.cancellationTime)}</div>
        </div>
      )}

        {/* Attachments section */}
        {permit.attachments && permit.attachments.length > 0 && (
          <div className="mt-6 pt-4 border-t border-black">
            <div className="font-bold text-xs mb-2">پیوست‌ها و تصاویر ثبت شده:</div>
            <div className="grid grid-cols-3 gap-3">
              {permit.attachments.map((imgUrl, idx) => (
                <div key={idx} className="border border-black aspect-[4/3] overflow-hidden">
                  <img src={imgUrl} alt={`پیوست ${idx + 1}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* permit_approvals Audit Log Table (Official Approval Records) */}
        {permit.approvals && permit.approvals.length > 0 && (
          <div className="mt-6 pt-4 border-t-2 border-black">
            <div className="font-bold text-xs mb-2 flex items-center justify-between">
              <span>جدول تاریخچه امضاها و تاییدات سیستم (permit_approvals):</span>
              <span className="font-mono text-[0.65rem]">RECORDS COUNT: {permit.approvals.length}</span>
            </div>
            <table className="w-full text-right border-collapse text-[0.65rem]">
              <thead>
                <tr className="bg-gray-100 border-b border-black font-bold">
                  <th className="p-1 border border-black">ردیف</th>
                  <th className="p-1 border border-black">امضا کننده / کاربر</th>
                  <th className="p-1 border border-black">سمت / نقش</th>
                  <th className="p-1 border border-black">وضعیت تایید</th>
                  <th className="p-1 border border-black">کانال ثبت</th>
                  <th className="p-1 border border-black">زمان دقیق امضا</th>
                  <th className="p-1 border border-black">توضیحات / نظر</th>
                </tr>
              </thead>
              <tbody>
                {permit.approvals.map((appr: PermitApproval, idx: number) => (
                  <tr key={appr.id || idx} className="border-b border-black/30">
                    <td className="p-1 border border-black text-center font-mono">{idx + 1}</td>
                    <td className="p-1 border border-black font-bold">{appr.userName || appr.userId}</td>
                    <td className="p-1 border border-black font-mono">{appr.role}</td>
                    <td className="p-1 border border-black">
                      <span className={`px-1 rounded font-bold ${
                        appr.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {appr.status === 'approved' ? 'تایید شد' : 'رد شد'}
                      </span>
                    </td>
                    <td className="p-1 border border-black font-mono dir-ltr">{appr.signed_via || 'WEB'}</td>
                    <td className="p-1 border border-black font-mono dir-ltr">{formatJalali(appr.signedAt)}</td>
                    <td className="p-1 border border-black">{appr.comment || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      {/* Workflow Quick Action Modal (Approve / Reject) */}
      {showWorkflowModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50 dir-rtl">
          <div className="bg-[var(--surface)] border border-white/20 w-full max-w-lg rounded shadow-2xl overflow-hidden">
            <div className={`p-4 border-b flex items-center justify-between ${
              workflowAction === 'approve' ? 'bg-emerald-950/40 border-emerald-500/30' : 'bg-rose-950/40 border-rose-500/30'
            }`}>
              <div className="flex items-center gap-2">
                {workflowAction === 'approve' ? (
                  <ThumbsUp className="w-5 h-5 text-emerald-400" />
                ) : (
                  <ThumbsDown className="w-5 h-5 text-rose-400" />
                )}
                <h3 className="text-sm font-bold text-white font-vazir">
                  {workflowAction === 'approve' ? 'تایید و انتقال پرمیت به مرحله بعد' : 'رد پرمیت کاری'}
                </h3>
              </div>
              <button
                onClick={() => setShowWorkflowModal(false)}
                className="text-white/60 hover:text-white text-xs px-2 py-1 border border-white/20 rounded"
              >
                انصراف
              </button>
            </div>

            <form 
              onSubmit={(e) => {
                e.preventDefault();
                if (workflowAction === 'approve') {
                  if (onApproveWorkflow) {
                    onApproveWorkflow(permit.id, userRole, `کاربر (${userRole})`, workflowComment || 'تایید شده از سامانه');
                  } else {
                    onUpdate(permit.id, { status: 'approved' });
                  }
                } else {
                  if (onRejectWorkflow) {
                    onRejectWorkflow(permit.id, userRole, `کاربر (${userRole})`, workflowComment || 'رد شد');
                  } else {
                    onUpdate(permit.id, { status: 'rejected', cancellationReason: workflowComment });
                  }
                }
                setShowWorkflowModal(false);
                setWorkflowComment('');
              }}
              className="p-5 space-y-4"
            >
              <div className="p-3 bg-white/5 border border-white/10 rounded text-xs space-y-1 font-vazir">
                <div>شماره پرمیت: <strong className="text-sky-400 font-mono">{permit.id}</strong></div>
                <div>نقش صادرکننده امضا: <strong className="text-amber-400">{userRole}</strong></div>
                <div>وضعیت فعلی: <span className="font-mono bg-white/10 px-1.5 py-0.5 rounded">{permit.status}</span></div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-white font-vazir block">
                  {workflowAction === 'approve' ? 'توضیحات و دستورات تایید (اختیاری):' : 'دلیل رد پرمیت (الزامی):'}
                </label>
                <textarea
                  value={workflowComment}
                  onChange={(e) => setWorkflowComment(e.target.value)}
                  required={workflowAction === 'reject'}
                  rows={3}
                  placeholder={workflowAction === 'approve' ? 'توضیحات مربوط به تایید ایمنی، تجهیزات و نفرات...' : 'علت عدم تایید یا نقص تمهیدات ایمنی...'}
                  className="w-full p-2.5 bg-[#0c0c0e] border border-white/20 text-xs text-white rounded outline-none focus:border-sky-400 font-vazir"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowWorkflowModal(false)}
                  className="btn-outline px-4 py-2 text-xs font-bold font-vazir cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 text-xs font-bold font-vazir flex items-center gap-1.5 rounded cursor-pointer ${
                    workflowAction === 'approve' ? 'bg-emerald-500 text-black hover:bg-emerald-400' : 'bg-rose-500 text-white hover:bg-rose-400'
                  }`}
                >
                  {workflowAction === 'approve' ? (
                    <>
                      <ThumbsUp className="w-4 h-4" /> ثبت تایید و اطلاع به n8n
                    </>
                  ) : (
                    <>
                      <ThumbsDown className="w-4 h-4" /> ثبت رد درخواست و ارسال وب‌بوک
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* n8n Smart Link Generator Modal */}
      {showN8nLinksModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50 dir-rtl">
          <div className="bg-[var(--surface)] border border-sky-500/30 w-full max-w-2xl rounded shadow-2xl overflow-hidden">
            <div className="p-4 bg-sky-950/40 border-b border-sky-500/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Share2 className="w-5 h-5 text-sky-400" />
                <h3 className="text-sm font-bold text-white font-vazir">
                  تولید لینک‌های امضای هوشمند تک‌کلیکی n8n (Smart Approval Links)
                </h3>
              </div>
              <button
                onClick={() => setShowN8nLinksModal(false)}
                className="text-white/60 hover:text-white text-xs px-2 py-1 border border-white/20 rounded"
              >
                بستن
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs text-white/80 leading-relaxed font-vazir">
                این لینک‌ها حاوی امضای دیجیتال امن <code>APPROVAL_SECRET_KEY</code> می‌باشند که صاحبان امضا در n8n یا ایمیل یا تلگرام/بله می‌توانند بدون نیاز به ورود مجدد به سامانه، فقط با یک کلیک پرمیت را تایید یا رد کنند.
              </p>

              {['SUPERVISOR', 'HSE', 'AREA_OWNER'].map((role) => {
                const approveToken = generateApprovalToken(permit.id, role, 'approve');
                const rejectToken = generateApprovalToken(permit.id, role, 'reject');

                const origin = typeof window !== 'undefined' ? window.location.origin : '';
                const approveUrl = `${origin}?permitId=${permit.id}&token=${approveToken}`;
                const rejectUrl = `${origin}?permitId=${permit.id}&token=${rejectToken}`;

                return (
                  <div key={role} className="p-3 bg-white/5 border border-white/10 rounded-sm space-y-2">
                    <div className="text-xs font-bold text-sky-300 font-vazir flex justify-between items-center">
                      <span>نقش: {role === 'SUPERVISOR' ? 'سرپرست واحد' : role === 'HSE' ? 'کارشناس ایمنی HSE' : 'صاحب منطقه / مدیریت'} ({role})</span>
                      <span className="text-[0.6rem] font-mono bg-sky-500/20 px-1.5 py-0.5 rounded text-sky-200">TOKEN SECURED</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[0.65rem] text-emerald-400 font-mono block">لینک مستقیم تایید (Approve URL):</label>
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            readOnly
                            value={approveUrl}
                            className="w-full bg-[#0c0c0e] border border-white/10 p-1.5 text-[0.65rem] font-mono text-emerald-300 rounded dir-ltr"
                          />
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(approveUrl);
                              setCopiedLinkType(`appr_${role}`);
                              setTimeout(() => setCopiedLinkType(null), 2000);
                            }}
                            className="p-1.5 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold rounded cursor-pointer shrink-0"
                            title="کپی لینک تایید"
                          >
                            {copiedLinkType === `appr_${role}` ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[0.65rem] text-rose-400 font-mono block">لینک مستقیم رد (Reject URL):</label>
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            readOnly
                            value={rejectUrl}
                            className="w-full bg-[#0c0c0e] border border-white/10 p-1.5 text-[0.65rem] font-mono text-rose-300 rounded dir-ltr"
                          />
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(rejectUrl);
                              setCopiedLinkType(`rej_${role}`);
                              setTimeout(() => setCopiedLinkType(null), 2000);
                            }}
                            className="p-1.5 bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold rounded cursor-pointer shrink-0"
                            title="کپی لینک رد"
                          >
                            {copiedLinkType === `rej_${role}` ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setShowN8nLinksModal(false)}
                  className="btn-primary px-5 py-2 text-xs font-bold font-vazir"
                >
                  متوجه شدم
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAuthModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50 dir-rtl">
          <div className="bg-[var(--surface)] border border-[var(--border)] w-full max-w-md rounded shadow-2xl overflow-hidden">
            <div className="p-4 bg-[var(--surface-light)] border-b border-[var(--border)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[var(--accent)]" />
                <h3 className="text-sm font-bold text-[var(--ink)] font-vazir">
                  احراز هویت و تایید امضا - {
                    authRole === 'PRODUCTION' || authRole === 'APPLICANT' ? 'مرحله ۱: واحد متقاضی' :
                    authRole === 'FOREMAN' ? 'مرحله ۲: صادرکننده / شیفت' :
                    authRole === 'HSE' ? 'مرحله ۳: تاییدیه نهایی HSE' : 'مرحله ۴: مدیریت'
                  }
                </h3>
              </div>
              <button
                onClick={() => setShowAuthModal(false)}
                className="text-[var(--ink-muted)] hover:text-white text-xs px-2 py-1 border border-[var(--border)] rounded"
              >
                انصراف
              </button>
            </div>

            <form onSubmit={handleVerifyPasswordAndSign} className="p-5 space-y-4">
              <div className="p-3 bg-[var(--bg)] border border-[var(--border)] rounded text-xs space-y-1 font-vazir">
                <div className="text-[var(--accent)] font-bold">اطلاعات این امضا:</div>
                <div className="text-[var(--ink-muted)]">
                  واحد متقاضی: <strong className="text-white">{permit.applicantDepartment || 'واحد مربوطه'}</strong>
                </div>
                <div className="text-[var(--ink-muted)]">
                  عنوان کار: <strong className="text-white">{permit.title}</strong>
                </div>
              </div>

              {authError && (
                <div className="p-3 bg-[var(--danger)]/15 border border-[var(--danger)] text-[var(--danger)] text-xs font-vazir font-bold rounded">
                  {authError}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-bold text-[var(--ink)] font-vazir block">
                  انتخاب شخص صاحب امضا:
                </label>
                <select
                  value={authPersonnelCode}
                  onChange={(e) => {
                    const selectedPCode = e.target.value;
                    setAuthPersonnelCode(selectedPCode);
                    const matched = getStoredUsers().find(u => u.personnelCode === selectedPCode);
                    if (matched) {
                      setAuthNationalId(matched.nationalId);
                    }
                    setAuthError('');
                  }}
                  className="w-full p-2 bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--ink)] font-bold rounded outline-none focus:border-[var(--accent)]"
                >
                  {getStoredUsers().filter(u => u.isSignatory).map((user) => (
                    <option key={user.id} value={user.personnelCode}>
                      {user.fullName} - {user.department} (کد: {user.personnelCode})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[var(--ink)] font-vazir flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-[var(--accent)]" /> کد ملی ۱۰ رقمی جهت تایید اصالت امضا:
                </label>
                <input
                  type="password"
                  value={authNationalId}
                  onChange={(e) => setAuthNationalId(e.target.value)}
                  placeholder="کد ملی ۱۰ رقمی صاحب امضا"
                  maxLength={10}
                  className="w-full p-2.5 bg-[var(--bg)] border border-[var(--border)] text-xs text-white font-mono rounded outline-none focus:border-[var(--accent)]"
                />
                <p className="text-[0.65rem] text-[var(--ink-muted)] font-vazir">
                  💡 احراز هویت دوعاملی: کد پرسنلی <strong className="text-white">{authPersonnelCode}</strong> با کد ملی ۱۰ رقمی مطابقت داده می‌شود.
                </p>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAuthModal(false)}
                  className="btn-outline px-4 py-2 text-xs font-bold cursor-pointer font-vazir"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="btn-primary px-5 py-2 text-xs font-bold cursor-pointer font-vazir flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" /> تایید هویت و ثبت امضا
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showSignatureModal && (
        <SignaturePad
          title={`ثبت و تایید امضای رسمی - ${
            activeSignRole === 'HSE' ? 'واحد ایمنی و HSE' :
            activeSignRole === 'PRODUCTION' ? 'سرپرست واحد تولید' :
            activeSignRole === 'FOREMAN' ? 'مسئول شیفت (فورمن)' : 'مدیریت ارشد دانیال استیل'
          }`}
          onSave={handleSignatureSave}
          onCancel={() => setShowSignatureModal(false)}
        />
      )}

      {showCameraModal && (
        <CameraCapture
          onCapture={handleCameraCapture}
          onCancel={() => setShowCameraModal(false)}
        />
      )}

      {showClosureModal && (
        <PermitClosureModal
          permit={permit}
          userRole={userRole}
          initialReason={closureInitialReason}
          onClose={() => setShowClosureModal(false)}
          onConfirmClosure={handleConfirmClosure}
        />
      )}
    </div>
  );
}
