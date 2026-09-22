import React, { useState, useRef, useEffect } from 'react';
import { Permit, PermitStatus, UserRole, UserAccount, PermitApproval } from '../types';
import { ArrowRight, Printer, Download, Lock, Unlock, CheckCircle, Clock, XCircle, Archive, Camera, AlertTriangle, PhoneCall, ShieldCheck, Check, Key, User, Share2, ExternalLink, Copy, ThumbsUp, ThumbsDown, FileText, Send, Calendar, RefreshCw } from 'lucide-react';
import SignaturePad from './SignaturePad';
import CameraCapture from './CameraCapture';
import PermitClosureModal from './PermitClosureModal';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas-pro';
import { formatJalali } from '../utils/dateUtils';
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

  const [printColorMode, setPrintColorMode] = useState<'COLOR' | 'BW'>('COLOR');
  const isPrintColor = printColorMode === 'COLOR';

  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (!printRef.current) return;
    
    try {
      const canvas = await html2canvas(printRef.current, {
        scale: 2.5,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        onclone: (clonedDoc) => {
          const styleElements = clonedDoc.querySelectorAll('style');
          styleElements.forEach((style) => {
            if (style.textContent) {
              style.textContent = style.textContent
                .replace(/oklch\([^)]+\)/gi, '#0f172a')
                .replace(/oklab\([^)]+\)/gi, '#0f172a');
            }
          });
          const allElements = clonedDoc.querySelectorAll('*');
          allElements.forEach((el) => {
            const htmlEl = el as HTMLElement;
            if (htmlEl.style) {
              const cssText = htmlEl.style.cssText;
              if (cssText) {
                htmlEl.style.cssText = cssText
                  .replace(/oklch\([^)]+\)/gi, '#0f172a')
                  .replace(/oklab\([^)]+\)/gi, '#0f172a');
              }
            }
          });
        }
      });
      
      const imgData = canvas.toDataURL('image/jpeg', 0.98);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`permit-${permit.id}-${printColorMode}.pdf`);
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

      {/* Quick Print Toolbar & Mode Selector (Screen view only) */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#141417] border border-white/10 p-3 mb-2 rounded-t-lg print:hidden">
        <div className="flex items-center gap-2 text-xs font-mono text-white/80">
          <Printer className="w-4 h-4 text-[#ff4d00]" />
          <span className="font-bold font-vazir">پیش‌نمایش فرم رسمی قابل چاپ (فرمت A4 صنعتی):</span>
        </div>

        <div className="flex items-center gap-2 font-vazir text-xs">
          {/* Color Mode Switch */}
          <div className="flex bg-[#1e1e24] p-0.5 rounded border border-white/10">
            <button
              type="button"
              onClick={() => setPrintColorMode('COLOR')}
              className={`px-2.5 py-1 rounded font-bold transition-all cursor-pointer ${
                isPrintColor 
                  ? 'bg-amber-500 text-slate-950 shadow' 
                  : 'text-white/60 hover:text-white'
              }`}
            >
              رنگی اداری
            </button>
            <button
              type="button"
              onClick={() => setPrintColorMode('BW')}
              className={`px-2.5 py-1 rounded font-bold transition-all cursor-pointer ${
                !isPrintColor 
                  ? 'bg-slate-200 text-slate-950 font-black shadow' 
                  : 'text-white/60 hover:text-white'
              }`}
            >
              سیاه‌وسفید تفکیکی
            </button>
          </div>

          <button 
            type="button"
            onClick={handleDownloadPDF}
            className="btn-outline text-xs px-3 py-1.5 flex items-center gap-1.5 font-bold cursor-pointer rounded"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>دانلود PDF</span>
          </button>

          <button 
            type="button"
            onClick={handlePrint}
            className="btn-primary text-xs px-4 py-1.5 flex items-center gap-2 font-bold cursor-pointer rounded"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>پرینت نسخه کاغذی</span>
          </button>
        </div>
      </div>

      {/* Official Printable Form Document (High-Contrast Industrial Standard PTW Form) */}
      <div 
        ref={printRef} 
        className={`printable-area bg-white p-6 md:p-8 print:p-0 text-slate-950 font-vazir text-xs leading-relaxed border-2 relative rounded-b-lg print:rounded-none ${
          isPrintColor ? 'border-slate-800' : 'print-high-contrast border-black'
        }`}
      >
        {/* Document Header Table */}
        <table className={`w-full border-2 text-center mb-3 border-collapse bg-white ${isPrintColor ? 'border-slate-800' : 'border-black'}`}>
          <tbody>
            <tr className={`border-b-2 font-bold ${isPrintColor ? 'border-slate-800' : 'border-black'}`}>
              <td className={`w-1/4 p-2 border-r-2 ${
                isPrintColor 
                  ? 'border-slate-800 bg-red-50 text-red-950' 
                  : 'bg-gray-100 text-black border-black'
              }`}>
                <div className="font-black text-xs">آتش‌نشانی: ۱۲۵ | اورژانس: ۱۱۵</div>
                <div className="text-[10px] mt-0.5 font-bold">داخلی ایمنی و HSE: ۳۵۱۴</div>
              </td>
              <td className={`w-1/2 p-2 border-r-2 ${
                isPrintColor 
                  ? 'bg-slate-100 text-slate-950 border-slate-800' 
                  : 'bg-white text-black border-black'
              }`}>
                <div className="font-black text-base tracking-wide">شرکت گروه صنعتی دانیال استیل</div>
                <div className="text-xs font-bold mt-0.5 text-slate-800">مجوز رسمی انجام کار ایمن (Permit To Work)</div>
              </td>
              <td className={`w-1/4 p-2 font-black text-xs ${
                isPrintColor 
                  ? permit.status === 'ACTIVE' || permit.status === 'EXTENDED'
                    ? 'bg-emerald-50 text-emerald-950'
                    : permit.status === 'CLOSED'
                    ? 'bg-blue-50 text-blue-950'
                    : 'bg-amber-50 text-amber-950'
                  : 'bg-gray-100 text-black'
              }`}>
                <div>وضعیت گردش‌کار:</div>
                <div className="text-[11px] font-black mt-0.5 font-mono">{permit.status}</div>
              </td>
            </tr>
            <tr className={`text-[10px] font-mono border-b ${isPrintColor ? 'border-slate-700 bg-slate-50 text-slate-900' : 'border-black text-black'}`}>
              <td className={`p-1.5 border-r font-bold ${isPrintColor ? 'border-slate-700' : 'border-black'}`}>
                کد فرم: {permit.formCode || 'F-HS-04-00'}
              </td>
              <td className={`p-1.5 border-r font-bold ${isPrintColor ? 'border-slate-700' : 'border-black'}`}>
                شماره پرمیت: <span className="font-black text-red-700">{permit.id}</span> | شماره سریال: {permit.serialNumber || '---'}
              </td>
              <td className="p-1.5 font-bold">ویرایش: ۰۳ | صفحه: ۱ از ۱</td>
            </tr>
          </tbody>
        </table>

        {/* Section 1: اطلاعات عمومی */}
        <div className={`border mb-2.5 bg-white ${isPrintColor ? 'border-slate-700' : 'border-black text-black'}`}>
          <div className={`p-1.5 font-bold border-b text-right flex items-center justify-between text-[11px] ${
            isPrintColor 
              ? 'bg-slate-100 border-slate-700 text-slate-950' 
              : 'bg-gray-200 text-black border-black'
          }`}>
            <span className="font-black">۱. اطلاعات عمومی فعالیت و موقعیت استقرار:</span>
            <span className="font-bold text-[10px]">
              سابقه حادثه در فعالیت مشابه: {permit.hasIncidentHistory ? 'بله ☒' : 'خیر ☐'} {permit.incidentCause ? `(${permit.incidentCause})` : ''}
            </span>
          </div>

          <div className={`grid grid-cols-5 text-center border-b font-bold divide-x divide-x-reverse text-[10px] p-1.5 ${
            isPrintColor 
              ? 'border-slate-300 divide-slate-300 bg-slate-50 text-slate-900' 
              : 'border-black divide-black bg-white text-black'
          }`}>
            <div>۱-۱ ناحیه: {permit.area || '---'}</div>
            <div>۱-۲ واحد: {permit.unit || '---'}</div>
            <div>۱-۳ قسمت: {permit.section || '---'}</div>
            <div>۱-۴ تجهیز: {permit.equipmentCode || '---'}</div>
            <div>۱-۵ شماره دستور کار: {permit.workOrderNumber || '---'}</div>
          </div>

          <div className={`p-2 border-b text-[11px] ${isPrintColor ? 'border-slate-300 text-slate-950 bg-white' : 'border-black text-black'}`}>
            <strong>۱-۶ شرح دقیق کار:</strong> {permit.description} (مکان: {permit.location})
          </div>

          <div className={`p-1.5 flex justify-between items-center text-[10px] font-bold ${
            isPrintColor ? 'bg-slate-50 text-slate-900' : 'text-black'
          }`}>
            <div><strong>۱-۷ نام شرکت / واحد متقاضی:</strong> {permit.companyName || permit.applicantDepartment || permit.requestedBy}</div>
            <div><strong>عنوان کار:</strong> {permit.title}</div>
            <div><strong>سرپرست کار:</strong> {permit.requestedBy}</div>
          </div>
        </div>

        {/* Section 2: اعتبار مجوز */}
        <div className={`border mb-2.5 bg-white ${isPrintColor ? 'border-slate-700' : 'border-black text-black'}`}>
          <div className={`p-1.5 font-bold border-b text-right text-[11px] ${
            isPrintColor 
              ? 'bg-slate-100 border-slate-700 text-slate-950' 
              : 'bg-gray-200 text-black border-black'
          }`}>
            <span className="font-black">۲. اعتبار و زمان‌بندی مجوز (تقویم خورشیدی):</span>
          </div>
          <div className={`p-2 flex justify-around text-xs font-mono font-bold ${
            isPrintColor ? 'bg-emerald-50/40 text-emerald-950' : 'text-black'
          }`}>
            <div>تاریخ صدور: {formatDate(permit.createdAt)}</div>
            <div>از ساعت: {formatDate(permit.startTime)}</div>
            <div>تا ساعت: {formatDate(permit.endTime)}</div>
            {permit.extendedUntil && <div className={`font-black ${isPrintColor ? 'text-rose-800' : 'text-black'}`}>تمدید شده تا: {formatDate(permit.extendedUntil)}</div>}
          </div>
        </div>

        {/* Section 3: کنترلهای ایمنی */}
        <div className={`border mb-2.5 bg-white ${isPrintColor ? 'border-slate-700' : 'border-black text-black'}`}>
          <div className={`p-1.5 font-bold border-b text-right text-[11px] ${
            isPrintColor 
              ? 'bg-slate-100 border-slate-700 text-slate-950' 
              : 'bg-gray-200 text-black border-black'
          }`}>
            <span className="font-black">۳. چک‌لیست مخاطرات و تجهیزات ایمنی الزامی (PPE):</span>
          </div>

          {/* 3-1 Hazards */}
          <div className={`p-2 border-b ${isPrintColor ? 'border-slate-300' : 'border-black'}`}>
            <div className="font-black mb-1.5 text-[10px] text-slate-900">۳-۱. خطرات مربوط به فعالیت و محیط کار:</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1 text-[10px]">
              {permit.hazards && permit.hazards.length > 0 ? (
                permit.hazards.map((h, i) => (
                  <div key={i} className={`flex items-center gap-1 font-bold p-1 border rounded-sm ${
                    isPrintColor ? 'bg-amber-50 border-amber-300 text-amber-950' : 'bg-white border-black text-black'
                  }`}>
                    <span className="text-emerald-700 font-black">✓</span>
                    <span className="truncate">{h}</span>
                  </div>
                ))
              ) : (
                <div className="text-slate-500 font-medium">خطر ویژه‌ای علامت زده نشده است</div>
              )}
            </div>
          </div>

          {/* 3-2 PPE */}
          <div className={`p-2 border-b ${isPrintColor ? 'border-slate-300' : 'border-black'}`}>
            <div className="font-black mb-1.5 text-[10px] text-slate-900">۳-۲. لوازم و تجهیزات حفاظت فردی مورد نیاز (PPE):</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1 text-[10px]">
              {permit.ppe && permit.ppe.length > 0 ? (
                permit.ppe.map((p, i) => (
                  <div key={i} className={`flex items-center gap-1 font-bold p-1 border rounded-sm ${
                    isPrintColor ? 'bg-sky-50 border-sky-300 text-sky-950' : 'bg-white border-black text-black'
                  }`}>
                    <span className="text-sky-700 font-black">✓</span>
                    <span className="truncate">{p}</span>
                  </div>
                ))
              ) : (
                <div className="text-slate-500 font-medium">تجهیزات عمومی سایت (کلاه، کفش، لباس کار)</div>
              )}
            </div>
          </div>

          {/* Energy Sources & Sub permits */}
          <div className="p-2 grid grid-cols-1 md:grid-cols-2 gap-2 text-[10px]">
            <div className={`border p-1.5 rounded-sm ${isPrintColor ? 'border-slate-300 bg-slate-50' : 'border-black'}`}>
              <strong>محل تامین منابع انرژی:</strong>
              <div className="flex flex-wrap gap-1.5 mt-1 font-bold">
                {(permit.energySourcesSupply || ['برق', 'هوا']).map(s => (
                  <span key={s} className={`px-1.5 py-0.5 border text-[10px] ${
                    isPrintColor ? 'bg-white border-slate-300 text-slate-800' : 'bg-white border-black text-black'
                  }`}>☑ {s}</span>
                ))}
              </div>
            </div>
            <div className={`border p-1.5 rounded-sm ${isPrintColor ? 'border-slate-300 bg-slate-50' : 'border-black'}`}>
              <strong>دستورالعمل‌ها / مجوزهای مکمل:</strong>
              <div className="flex flex-wrap gap-1.5 mt-1 font-bold">
                {(permit.subPermits || permit.workTypes || []).map(s => (
                  <span key={s} className={`px-1.5 py-0.5 border text-[10px] ${
                    isPrintColor ? 'bg-amber-100/70 border-amber-300 text-amber-950' : 'bg-white border-black text-black'
                  }`}>☑ {s}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: LOTO */}
        <div className={`border mb-2.5 bg-white ${isPrintColor ? 'border-slate-700' : 'border-black text-black'}`}>
          <div className={`p-1.5 font-bold border-b text-right flex justify-between items-center text-[11px] ${
            isPrintColor 
              ? 'bg-slate-100 border-slate-700 text-slate-950' 
              : 'bg-gray-200 text-black border-black'
          }`}>
            <span className="font-black">۴. ایزولاسیون و سیستم قفل و تگ ایمنی (LOTO):</span>
            <span className="font-black text-[10px]">
              {permit.loto?.required ? 'نیازمند LOTO ☒' : 'عدم نیاز به LOTO ☐'}
            </span>
          </div>

          {permit.loto?.required && (
            <div className="p-2 text-[10px] space-y-1.5">
              <div className={`grid grid-cols-3 gap-2 border p-1.5 font-bold rounded-sm font-mono ${
                isPrintColor ? 'bg-red-50/70 border-red-200 text-red-950' : 'bg-white border-black text-black'
              }`}>
                <div>تجهیز: {permit.loto.equipment}</div>
                <div>شماره قفل: {permit.loto.lockNumber}</div>
                <div>کارت‌های ایمنی: {permit.loto.safetyCardNumbers || '---'}</div>
              </div>
              {permit.loto.isolationPoints && permit.loto.isolationPoints.length > 0 && (
                <div className="text-[10px]">
                  <strong>نقاط ایزولاسیون تایید شده:</strong> {permit.loto.isolationPoints.join(' | ')}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Section 5: Declarations & Work Crew Table */}
        <div className={`border mb-2.5 bg-white ${isPrintColor ? 'border-slate-700' : 'border-black text-black'}`}>
          <div className={`p-1.5 font-bold border-b text-right text-[11px] ${
            isPrintColor 
              ? 'bg-slate-100 border-slate-700 text-slate-950' 
              : 'bg-gray-200 text-black border-black'
          }`}>
            <span className="font-black">۵. اظهارنامه‌ها و لیست اعضای گروه اجرایی:</span>
          </div>

          <div className={`p-2 border-b text-[10px] leading-relaxed ${isPrintColor ? 'border-slate-300' : 'border-black'}`}>
            <strong>اظهارنامه سرپرست گروه اجرایی:</strong> اینجانب <span className="underline font-bold">{permit.requestedBy}</span> به شماره پرسنلی/کارت <span className="underline font-mono font-bold">{permit.supervisorPersonnelCode || '---'}</span>، کلیه مخاطرات و دستورالعمل‌های انجام فعالیت را برای پرسنل تشریح نموده و متعهد می‌گردم بر نحوه فعالیت به‌صورت ایمن نظارت نمایم.
          </div>

          {/* Crew table */}
          <div className="p-2">
            <table className="w-full border text-center text-[10px] border-collapse border-slate-400">
              <thead>
                <tr className="bg-slate-100 font-black border-b border-slate-400">
                  <th className="p-1 border-r border-slate-400 w-10">ردیف</th>
                  <th className="p-1 border-r border-slate-400">نام و نام خانوادگی</th>
                  <th className="p-1 border-r border-slate-400">شماره پرسنلی</th>
                  <th className="p-1 border-r border-slate-400">شماره تماس</th>
                  <th className="p-1">امضای تایید</th>
                </tr>
              </thead>
              <tbody>
                {permit.workCrew && permit.workCrew.length > 0 ? (
                  permit.workCrew.map((member, idx) => (
                    <tr key={member.id} className="border-b border-slate-300">
                      <td className="p-1 border-r border-slate-300 font-mono">{idx + 1}</td>
                      <td className="p-1 border-r border-slate-300 font-bold">{member.fullName}</td>
                      <td className="p-1 border-r border-slate-300 font-mono">{member.personnelCode || '---'}</td>
                      <td className="p-1 border-r border-slate-300 font-mono">{member.phone || '---'}</td>
                      <td className="p-1 text-emerald-700 font-bold">تایید و ابلاغ شد ✓</td>
                    </tr>
                  ))
                ) : (
                  <tr className="border-b border-slate-300">
                    <td className="p-1 border-r border-slate-300 font-mono">۱</td>
                    <td className="p-1 border-r border-slate-300 font-bold">{permit.requestedBy}</td>
                    <td className="p-1 border-r border-slate-300 font-mono">{permit.supervisorPersonnelCode || 'DS-2041'}</td>
                    <td className="p-1 border-r border-slate-300 font-mono">{permit.supervisorPhone || '---'}</td>
                    <td className="p-1 text-emerald-700 font-bold">تایید و ابلاغ شد ✓</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 6: Approvals & 3 Formal Signatures Stages */}
        <div className={`border mb-2.5 p-2.5 bg-white ${isPrintColor ? 'border-slate-700' : 'border-black text-black'}`}>
          <div className={`text-[11px] font-black border-b pb-1.5 mb-2 text-right ${
            isPrintColor ? 'text-slate-950 border-slate-300' : 'text-black border-black'
          }`}>
            ۶. تاییدیه، تعهدات و امضاهای دیجیتال ۳ مرحله‌ای پرمیت (به ترتیب گردش کار):
          </div>
          <div className="grid grid-cols-3 gap-3 text-center text-xs">
            {/* Stage 1: Applicant */}
            <div className={`border-r pr-2 flex flex-col justify-between h-28 ${
              isPrintColor ? 'border-slate-300 text-slate-900' : 'border-black text-black'
            }`}>
              <div>
                <div className="font-black text-[10px] text-slate-800">مرحله ۱: درخواست واحد متقاضی</div>
                <div className="text-[10px] text-slate-600 font-bold">{permit.applicantDepartment || 'واحد متقاضی'}</div>
                <div className="font-bold mt-0.5 text-[11px]">{permit.applicantSignedBy || permit.requestedBy}</div>
                <div className="text-[9px] text-slate-500 font-mono">کد: {permit.supervisorPersonnelCode || 'DS-2041'}</div>
              </div>
              <div className={`my-1 border-t border-dashed pt-1 ${isPrintColor ? 'border-slate-300' : 'border-black'}`}>
                {(permit.applicantSignature || permit.productionSignature) ? (
                  <div className="flex flex-col items-center">
                    <img src={permit.applicantSignature || permit.productionSignature} alt="امضاء متقاضی" className="h-8 object-contain" />
                    <span className="text-[8px] font-mono text-slate-500">{formatDate(permit.applicantSignedAt)}</span>
                  </div>
                ) : (
                  <div className="text-[9px] text-amber-700 font-bold py-1">در انتظار امضای مرحله ۱</div>
                )}
              </div>
            </div>

            {/* Stage 2: Issuer / Shift Foreman */}
            <div className={`border-r pr-2 flex flex-col justify-between h-28 ${
              isPrintColor ? 'border-slate-300 text-slate-900' : 'border-black text-black'
            }`}>
              <div>
                <div className="font-black text-[10px] text-indigo-900">مرحله ۲: صادرکننده / فورمن شیفت</div>
                <div className="text-[10px] text-slate-600 font-bold">سرپرستی بهره‌برداری</div>
                <div className="font-bold mt-0.5 text-[11px]">{permit.issuedBy || 'مسئول شیفت بهره‌برداری'}</div>
                <div className="text-[9px] text-slate-500 font-mono">تلفن: {permit.issuedByPhone || 'داخلی ۳۰۱۲'}</div>
              </div>
              <div className={`my-1 border-t border-dashed pt-1 ${isPrintColor ? 'border-slate-300' : 'border-black'}`}>
                {permit.foremanSignature ? (
                  <div className="flex flex-col items-center">
                    <img src={permit.foremanSignature} alt="امضاء صادرکننده" className="h-8 object-contain" />
                    <span className="text-[8px] font-mono text-indigo-800">{formatDate(permit.foremanSignedAt)}</span>
                  </div>
                ) : (
                  <div className="text-[9px] text-amber-700 font-bold py-1">در انتظار امضای مرحله ۲</div>
                )}
              </div>
            </div>

            {/* Stage 3: HSE Officer */}
            <div className={`flex flex-col justify-between h-28 ${isPrintColor ? 'text-slate-900' : 'text-black'}`}>
              <div>
                <div className="font-black text-[10px] text-emerald-900">مرحله ۳: تاییدیه نهایی واحد HSE</div>
                <div className="text-[10px] text-slate-600 font-bold">مدیریت ایمنی و بهداشت</div>
                <div className="font-bold mt-0.5 text-[11px]">{permit.hseApprovedBy || 'کارشناس مسئول HSE'}</div>
                <div className="text-[9px] text-slate-500 font-mono">داخلی: ۳۵۱۴</div>
              </div>
              <div className={`my-1 border-t border-dashed pt-1 ${isPrintColor ? 'border-slate-300' : 'border-black'}`}>
                {permit.hseSignature ? (
                  <div className="flex flex-col items-center">
                    <img src={permit.hseSignature} alt="امضاء HSE" className="h-8 object-contain" />
                    <span className="text-[8px] font-mono text-emerald-800">{formatDate(permit.hseApprovedAt)}</span>
                  </div>
                ) : (
                  <div className="text-[9px] text-amber-700 font-bold py-1">در انتظار تایید نهایی HSE</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Section 7: بستن و اختتام مجوز کار */}
        <div className={`border mb-2.5 bg-white ${isPrintColor ? 'border-slate-700' : 'border-black text-black'}`}>
          <div className={`p-1.5 font-bold border-b text-right flex items-center justify-between text-[11px] ${
            isPrintColor 
              ? 'bg-slate-100 border-slate-700 text-slate-950' 
              : 'bg-gray-200 text-black border-black'
          }`}>
            <span className="font-black">۷. بستن و اختتام مجوز کار (تحویل، نظافت و ایمن‌سازی محیط و تجهیز):</span>
            <span className="font-bold text-[10px]">
              {permit.status === 'CLOSED' ? 'مجوز مختومه شد (CLOSED) ☒' : (permit.status === 'EXPIRED' ? 'منقضی شده (EXPIRED) ☒' : 'جاری / در دست اقدام ☐')}
            </span>
          </div>

          <div className={`p-2 border-b text-[10px] grid grid-cols-2 sm:grid-cols-4 gap-2 font-bold ${isPrintColor ? 'border-slate-300' : 'border-black'}`}>
            <div>
              علت اختتام: {permit.closureReason || (permit.status === 'CLOSED' ? 'اتمام کار' : (isTimeExpired ? 'انقضای مهلت' : 'در دست اقدام'))}
            </div>
            <div>
              نظافت محیط: {permit.closureHousekeepingChecked ? 'تایید ☒' : '---'}
            </div>
            <div>
              جمع‌آوری ابزارآلات: {permit.closureToolsRemoved ? 'تایید ☒' : '---'}
            </div>
            <div>
              بازگشایی LOTO: {permit.closureLotoRemoved ? 'انجام شد ☒' : (permit.loto?.required ? 'خیر ☐' : 'عدم نیاز')}
            </div>
          </div>

          {permit.closureNotes && (
            <div className={`p-2 border-b text-[10px] ${isPrintColor ? 'border-slate-300 bg-slate-50' : 'border-black bg-gray-50'}`}>
              <strong>توضیحات و گزارش تحویل:</strong> {permit.closureNotes}
            </div>
          )}

          {/* 3 Closure Signatures */}
          <div className="p-2 grid grid-cols-3 gap-3 text-center text-[10px]">
            {/* 1. Applicant Handover */}
            <div className="border-r border-slate-300 pr-1 flex flex-col justify-between h-20">
              <div>
                <div className="font-bold text-slate-800">تحویل‌دهنده (سرپرست متقاضی)</div>
                <div className="text-slate-600 text-[9px]">{permit.closureApplicantSignedBy || permit.requestedBy || 'سرپرست متقاضی'}</div>
              </div>
              <div className="border-t border-dashed border-slate-300 pt-0.5">
                {permit.closureApplicantSignature ? (
                  <div className="flex flex-col items-center">
                    <img src={permit.closureApplicantSignature} alt="امضای تحویل متقاضی" className="h-6 object-contain" />
                    <span className="text-[8px] font-mono text-slate-500">{formatDate(permit.closureApplicantSignedAt || permit.closedAt)}</span>
                  </div>
                ) : (
                  <div className="text-slate-400 font-bold py-1">امضا در زمان اختتام</div>
                )}
              </div>
            </div>

            {/* 2. Shift Foreman Receiver */}
            <div className="border-r border-slate-300 pr-1 flex flex-col justify-between h-20">
              <div>
                <div className="font-bold text-slate-800">تحویل‌گیرنده (مسئول شیفت)</div>
                <div className="text-slate-600 text-[9px]">{permit.closureForemanSignedBy || permit.issuedBy || 'مسئول شیفت بهره‌برداری'}</div>
              </div>
              <div className="border-t border-dashed border-slate-300 pt-0.5">
                {permit.closureForemanSignature ? (
                  <div className="flex flex-col items-center">
                    <img src={permit.closureForemanSignature} alt="امضای تحویل شیفت" className="h-6 object-contain" />
                    <span className="text-[8px] font-mono text-slate-500">{formatDate(permit.closureForemanSignedAt || permit.closedAt)}</span>
                  </div>
                ) : (
                  <div className="text-slate-400 font-bold py-1">امضا در زمان اختتام</div>
                )}
              </div>
            </div>

            {/* 3. HSE Final Signoff */}
            <div className="flex flex-col justify-between h-20">
              <div>
                <div className="font-bold text-slate-800">تایید نهایی و بایگانی (HSE)</div>
                <div className="text-slate-600 text-[9px]">{permit.closureHseSignedBy || permit.hseApprovedBy || 'کارشناس HSE'}</div>
              </div>
              <div className="border-t border-dashed border-slate-300 pt-0.5">
                {permit.closureHseSignature ? (
                  <div className="flex flex-col items-center">
                    <img src={permit.closureHseSignature} alt="امضای بستن HSE" className="h-6 object-contain" />
                    <span className="text-[8px] font-mono text-slate-500">{formatDate(permit.closureHseSignedAt || permit.closedAt)}</span>
                  </div>
                ) : (
                  <div className="text-slate-400 font-bold py-1">امضا در زمان اختتام</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Cancelation stamp */}
        {permit.status === 'CANCELLED' && (
          <div className="mt-3 border-2 border-red-600 bg-red-50 p-2 text-red-900 font-bold text-center">
            <div className="text-sm mb-0.5">مجوز ابطال گردیده است</div>
            <div className="text-xs">دلیل: {permit.cancellationReason} | زمان: {formatDate(permit.cancellationTime)}</div>
          </div>
        )}

        {/* Attachments section */}
        {permit.attachments && permit.attachments.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-400">
            <div className="font-bold text-xs mb-2">پیوست‌ها و تصاویر ثبت شده:</div>
            <div className="grid grid-cols-3 gap-3">
              {permit.attachments.map((imgUrl, idx) => (
                <div key={idx} className="border border-slate-400 aspect-[4/3] overflow-hidden">
                  <img src={imgUrl} alt={`پیوست ${idx + 1}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Note */}
        <div className={`mt-2 text-[9px] text-center font-vazir border-t pt-1 ${
          isPrintColor ? 'text-slate-500 border-slate-300' : 'text-gray-500 border-gray-400'
        }`}>
          نسخه رسمی کاغذی پرمیت - صادر شده توسط سامانه یکپارچه مدیریت مجوزهای انجام کار (PTW) گروه صنعتی دانیال استیل
        </div>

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

      </div>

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
