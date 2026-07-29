import React, { useState, useRef } from 'react';
import { Permit, PermitStatus, UserRole } from '../types';
import { ArrowRight, Printer, Download, Lock, Unlock, CheckCircle, Clock, XCircle, Archive, Camera, AlertTriangle, PhoneCall, ShieldCheck, Check } from 'lucide-react';
import SignaturePad from './SignaturePad';
import CameraCapture from './CameraCapture';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { formatJalali } from '../utils/dateUtils';

interface PermitDetailsProps {
  permit: Permit;
  userRole?: UserRole;
  onUpdate: (id: string, updates: Partial<Permit>) => void;
  onBack: () => void;
}

export default function PermitDetails({ permit, userRole = 'HSE', onUpdate, onBack }: PermitDetailsProps) {
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [activeSignRole, setActiveSignRole] = useState<UserRole>('HSE');
  const [showCameraModal, setShowCameraModal] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (!printRef.current) return;
    
    try {
      const canvas = await html2canvas(printRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        onclone: (clonedDoc) => {
          // Replace unsupported oklch() color functions in style tags to prevent html2canvas parsing errors
          const styleElements = clonedDoc.querySelectorAll('style');
          styleElements.forEach((style) => {
            if (style.textContent && style.textContent.includes('oklch')) {
              style.textContent = style.textContent.replace(/oklch\([^)]+\)/gi, '#1e293b');
            }
          });
          const allElements = clonedDoc.querySelectorAll('*');
          allElements.forEach((el) => {
            const htmlEl = el as HTMLElement;
            if (htmlEl.style) {
              const cssText = htmlEl.style.cssText;
              if (cssText && cssText.includes('oklch')) {
                htmlEl.style.cssText = cssText.replace(/oklch\([^)]+\)/gi, '#1e293b');
              }
            }
          });
        }
      });
      
      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`permit-${permit.id}.pdf`);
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
    if (userRole !== role) {
      const roleNames: Record<UserRole, string> = {
        PRODUCTION: 'واحد تولید / درخواست‌کننده',
        HSE: 'واحد ایمنی و HSE',
        FOREMAN: 'مسئول شیفت (فورمن)',
        MANAGER: 'مدیریت ارشد مجتمع'
      };
      alert(
        `⛔ خطای عدم دسترسی و احراز هویت:\n\n` +
        `سیستم نوبت‌کاری شما با نقش و هویت [${roleNames[userRole]}] فعال است.\n` +
        `ثبت امضای دیجیتال این مرحله، انحصارا نیازمند ورود با نام‌کاربری و لایسنس [${roleNames[role]}] می‌باشد.\n\n` +
        `جهت ثبت امضا، لطفاً ابتدا از کادر بالای برنامه نسبت به ورود با حساب کاربری [${roleNames[role]}] اقدام فرمایید.`
      );
      return;
    }
    setActiveSignRole(role);
    setShowSignatureModal(true);
  };

  const handleSignatureSave = (signature: string) => {
    setShowSignatureModal(false);
    const nowIso = new Date().toISOString();

    if (activeSignRole === 'HSE') {
      onUpdate(permit.id, { 
        status: 'ACTIVE', 
        hseApprovedBy: permit.hseApprovedBy || 'مهندس ایمنی (HSE)',
        hseSignature: signature,
        hseApprovedAt: nowIso
      });
    } else if (activeSignRole === 'PRODUCTION') {
      onUpdate(permit.id, {
        productionSignature: signature,
        requestedBy: permit.requestedBy || 'سرپرست واحد تولید'
      });
    } else if (activeSignRole === 'MANAGER') {
      onUpdate(permit.id, {
        managerSignature: signature,
        managerApprovedBy: 'مدیریت ارشد دانیال استیل',
        managerApprovedAt: nowIso
      });
    } else if (activeSignRole === 'FOREMAN') {
      onUpdate(permit.id, {
        foremanSignature: signature,
        issuedBy: permit.issuedBy || 'مسئول شیفت بهره‌برداری'
      });
    }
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
            
            {permit.status === 'DRAFT' && (
              <button onClick={() => handleStatusChange('PENDING')} className="btn-primary flex items-center gap-2 px-5 py-2.5 text-xs cursor-pointer">
                ارسال برای تایید
              </button>
            )}
            
            {permit.status === 'PENDING' && (
              <button onClick={() => handleStatusChange('ACTIVE')} className="flex items-center gap-2 px-5 py-2.5 bg-[#00ffaa] text-black font-mono font-black text-xs uppercase tracking-wider hover:bg-[#00cc88] transition-colors cursor-pointer border border-white/10">
                <CheckCircle className="w-4 h-4" /> تایید و صدور
              </button>
            )}

            {(permit.status === 'ACTIVE' || permit.status === 'EXTENDED') && (
              <>
                <button onClick={handleExtend} className="flex items-center gap-2 px-4 py-2.5 bg-[#00e5ff] text-black font-mono font-black text-xs uppercase tracking-wider hover:bg-[#00b2cc] transition-colors cursor-pointer border border-white/10">
                  <Clock className="w-4 h-4" /> تمدید
                </button>
                <button onClick={() => handleStatusChange('CLOSED')} className="btn-primary flex items-center gap-2 px-4 py-2.5 text-xs cursor-pointer">
                  <Archive className="w-4 h-4" /> پایان کار
                </button>
                <button onClick={() => handleStatusChange('CANCELLED')} className="flex items-center gap-2 px-4 py-2.5 bg-[#ff4d00]/10 text-[#ff4d00] border border-[#ff4d00] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#ff4d00] hover:text-black transition-colors cursor-pointer">
                  <XCircle className="w-4 h-4" /> ابطال
                </button>
              </>
            )}
          </div>
        </div>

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

      {/* Official Printable Form Document (Style inspired by Danial Steel PTW Form F-HS-04-00) */}
      <div ref={printRef} className="printable-area bg-white p-6 md:p-10 print:p-0 text-black font-vazir text-xs leading-relaxed border-2 border-black relative rounded-b-lg print:rounded-none">
        
        {/* Document Header Table */}
        <table className="w-full border-2 border-black text-center mb-3 border-collapse">
          <tbody>
            <tr className="border-b-2 border-black font-bold">
              <td className="w-1/4 p-2 bg-red-600 text-white font-black text-sm border-r-2 border-black">
                آتش‌نشانی: ۱۲۵
              </td>
              <td className="w-1/2 p-2 text-base font-black border-r-2 border-black">
                <div>شرکت گروه صنعتی دانیال استیل</div>
                <div className="text-sm font-bold mt-0.5">مجوز انجام کار (PTW)</div>
              </td>
              <td className="w-1/4 p-2 bg-red-600 text-white font-black text-sm">
                اورژانس: ۱۱۵
              </td>
            </tr>
            <tr className="text-[11px] font-mono border-b border-black">
              <td className="p-1 border-r border-black">کد فرم: {permit.formCode || 'F-HS-04-00'}</td>
              <td className="p-1 border-r border-black">شماره پرمیت: {permit.id} | شماره سریال: {permit.serialNumber || '---'}</td>
              <td className="p-1">ویرایش: ۱ | صفحه: ۱ از ۲</td>
            </tr>
          </tbody>
        </table>

        {/* Section 1: اطلاعات عمومی */}
        <div className="border border-black mb-3">
          <div className="bg-gray-200 p-1 font-bold border-b border-black text-right flex items-center justify-between">
            <span>۱. اطلاعات عمومی:</span>
            <span className="font-normal text-[11px]">
              آیا فعالیت تاکنون حادثه‌ای داشته است؟ {permit.hasIncidentHistory ? 'بله ☒' : 'خیر ☐'} {permit.incidentCause ? `(علت: ${permit.incidentCause})` : ''}
            </span>
          </div>

          <div className="grid grid-cols-5 text-center border-b border-black font-bold divide-x divide-x-reverse divide-black text-[11px]">
            <div className="p-1">۱-۱ ناحیه: {permit.area || '---'}</div>
            <div className="p-1">۱-۲ واحد: {permit.unit || '---'}</div>
            <div className="p-1">۱-۳ قسمت: {permit.section || '---'}</div>
            <div className="p-1">۱-۴ تجهیز: {permit.equipmentCode || '---'}</div>
            <div className="p-1">۱-۵ شماره دستور کار: {permit.workOrderNumber || '---'}</div>
          </div>

          <div className="p-2 border-b border-black">
            <strong>۱-۶ شرح دقیق کار:</strong> {permit.description} (مکان: {permit.location})
          </div>

          <div className="p-2 flex justify-between items-center text-[11px]">
            <div><strong>۱-۷ نام شرکت / پیمانکار:</strong> {permit.companyName || permit.requestedBy}</div>
            <div><strong>عنوان کار:</strong> {permit.title}</div>
          </div>
        </div>

        {/* Section 2: اعتبار مجوز */}
        <div className="border border-black mb-3">
          <div className="bg-gray-200 p-1 font-bold border-b border-black text-right">
            ۲. اعتبار مجوز کار:
          </div>
          <div className="p-2 flex justify-around text-xs font-mono font-bold">
            <div>تاریخ صدور: {formatDate(permit.createdAt)}</div>
            <div>از ساعت: {formatDate(permit.startTime)}</div>
            <div>تا ساعت: {formatDate(permit.endTime)}</div>
            {permit.extendedUntil && <div className="text-blue-800">تمدید شده تا: {formatDate(permit.extendedUntil)}</div>}
          </div>
        </div>

        {/* Section 3: کنترلهای ایمنی */}
        <div className="border border-black mb-3">
          <div className="bg-gray-200 p-1 font-bold border-b border-black text-right">
            ۳. کنترلهای ایمنی
          </div>

          {/* 3-1 Hazards */}
          <div className="p-2 border-b border-black">
            <div className="font-bold mb-1 text-[#ff4d00]">۳-۱. خطرات مربوط به فعالیت و محیط کار (چک‌لیست انتخاب شده):</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1 text-[11px]">
              {permit.hazards && permit.hazards.length > 0 ? (
                permit.hazards.map((h, i) => (
                  <div key={i} className="flex items-center gap-1 font-bold bg-amber-50 p-1 border border-amber-200">
                    <span className="text-green-700 font-black">✓</span>
                    <span className="truncate">{h}</span>
                  </div>
                ))
              ) : (
                <div className="text-gray-500">خطر ویژه‌ای علامت زده نشده است</div>
              )}
            </div>
          </div>

          {/* 3-2 PPE */}
          <div className="p-2 border-b border-black">
            <div className="font-bold mb-1 text-[#ff4d00]">۳-۲. لوازم و تجهیزات ایمنی مورد نیاز (PPE):</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1 text-[11px]">
              {permit.ppe && permit.ppe.length > 0 ? (
                permit.ppe.map((p, i) => (
                  <div key={i} className="flex items-center gap-1 font-bold bg-blue-50 p-1 border border-blue-200">
                    <span className="text-blue-700 font-black">✓</span>
                    <span className="truncate">{p}</span>
                  </div>
                ))
              ) : (
                <div className="text-gray-500">تجهیزات عمومی سایت</div>
              )}
            </div>
          </div>

          {/* Energy Sources & Sub permits */}
          <div className="p-2 grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px]">
            <div className="border border-gray-300 p-2">
              <strong>محل تامین منابع انرژی:</strong>
              <div className="flex flex-wrap gap-2 mt-1">
                {(permit.energySourcesSupply || ['برق', 'هوا']).map(s => (
                  <span key={s} className="bg-gray-100 px-2 py-0.5 border border-gray-300 font-bold">☑ {s}</span>
                ))}
              </div>
            </div>
            <div className="border border-gray-300 p-2">
              <strong>دستورالعمل‌ها / مجوزهای مکمل:</strong>
              <div className="flex flex-wrap gap-2 mt-1">
                {(permit.subPermits || permit.workTypes || []).map(s => (
                  <span key={s} className="bg-amber-100 px-2 py-0.5 border border-amber-300 font-bold">☑ {s}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: LOTO */}
        <div className="border border-black mb-3">
          <div className="bg-gray-200 p-1 font-bold border-b border-black text-right flex justify-between items-center">
            <span>۴. ایزولاسیون و کنترل انرژی‌های خطرناک (LOTO):</span>
            <span className="font-bold">
              {permit.loto?.required ? 'نیازمند LOTO ✅' : 'عدم نیاز به LOTO ❌'}
            </span>
          </div>

          {permit.loto?.required && (
            <div className="p-2 text-[11px] space-y-2">
              <div className="grid grid-cols-3 gap-2 border-b border-gray-300 pb-1 font-bold">
                <div>تجهیز: {permit.loto.equipment}</div>
                <div>شماره قفل: {permit.loto.lockNumber}</div>
                <div>کارت‌های ایمنی: {permit.loto.safetyCardNumbers || '---'}</div>
              </div>
              <div>
                <strong>نقاط ایزولاسیون تایید شده:</strong>
                <ul className="list-disc list-inside mt-0.5 space-y-0.5">
                  {permit.loto.isolationPoints?.map((ip, i) => (
                    <li key={i}>{ip}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Section 5: Declarations & Work Crew Table */}
        <div className="border border-black mb-3">
          <div className="bg-gray-200 p-1 font-bold border-b border-black text-right">
            ۵. اظهارنامه‌ها و لیست اعضای گروه اجرایی
          </div>

          <div className="p-2 border-b border-black text-[11px] leading-relaxed">
            <strong>اظهارنامه سرپرست گروه اجرایی:</strong> اینجانب <span className="underline font-bold">{permit.requestedBy}</span> به شماره پرسنلی/کارت <span className="underline font-mono font-bold">{permit.supervisorPersonnelCode || '---'}</span>، کلیه مخاطرات و دستورالعمل‌های انجام فعالیت را برای پرسنل تشریح نموده و متعهد می‌گردم بر نحوه فعالیت به‌صورت ایمن نظارت نمایم.
          </div>

          {/* Crew table */}
          <div className="p-2">
            <div className="font-bold mb-1 text-[11px]">جدول پرسنل مجری (گروه اجرایی):</div>
            <table className="w-full border border-black text-center text-[10px] border-collapse">
              <thead>
                <tr className="bg-gray-100 border-b border-black font-bold">
                  <th className="p-1 border-r border-black w-10">ردیف</th>
                  <th className="p-1 border-r border-black">نام و نام خانوادگی</th>
                  <th className="p-1 border-r border-black">شماره پرسنلی</th>
                  <th className="p-1 border-r border-black">شماره تماس</th>
                  <th className="p-1">امضا</th>
                </tr>
              </thead>
              <tbody>
                {permit.workCrew && permit.workCrew.length > 0 ? (
                  permit.workCrew.map((member, idx) => (
                    <tr key={member.id} className="border-b border-gray-300">
                      <td className="p-1 border-r border-black font-mono">{idx + 1}</td>
                      <td className="p-1 border-r border-black font-bold">{member.fullName}</td>
                      <td className="p-1 border-r border-black font-mono">{member.personnelCode || '---'}</td>
                      <td className="p-1 border-r border-black font-mono">{member.phone || '---'}</td>
                      <td className="p-1 text-gray-400">تایید شده</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="p-1 border-r border-black font-mono">۱</td>
                    <td className="p-1 border-r border-black font-bold">{permit.requestedBy}</td>
                    <td className="p-1 border-r border-black font-mono">{permit.supervisorPersonnelCode || '---'}</td>
                    <td className="p-1 border-r border-black font-mono">{permit.supervisorPhone || '---'}</td>
                    <td className="p-1 text-gray-400">تایید شده</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 6: Approvals & Signatures */}
        <div className="border border-black p-3 bg-gray-50">
          <div className="grid grid-cols-3 gap-4 text-center text-xs">
            <div className="border-r border-gray-300 pr-2">
              <div className="font-bold mb-1">سرپرست کار / درخواست‌کننده</div>
              <div className="font-bold">{permit.requestedBy}</div>
              <div className="text-[10px] text-gray-500 mt-1">تلفن: {permit.supervisorPhone || '---'}</div>
              <div className="mt-4 border-t border-dashed border-gray-400 pt-1 text-[10px]">امضاء مجری</div>
            </div>

            <div className="border-r border-gray-300 pr-2">
              <div className="font-bold mb-1">صادرکننده / فورمن شیفت (بهره‌برداری)</div>
              <div className="font-bold">{permit.issuedBy || 'مسئول شیفت بهره‌برداری'}</div>
              <div className="text-[10px] text-gray-500 mt-1">تلفن: {permit.issuedByPhone || '---'}</div>
              <div className="mt-4 border-t border-dashed border-gray-400 pt-1 text-[10px]">امضاء صادرکننده</div>
            </div>

            <div>
              <div className="font-bold mb-1">تاییدیه ایمنی و HSE</div>
              <div className="font-bold">{permit.hseApprovedBy || 'کارشناس HSE'}</div>
              {permit.hseSignature ? (
                <div className="h-12 flex items-center justify-center my-1">
                  <img src={permit.hseSignature} alt="امضاء HSE" className="max-h-full" />
                </div>
              ) : (
                <div className="mt-4 border-t border-dashed border-gray-400 pt-1 text-[10px]">امضاء کارشناس HSE</div>
              )}
            </div>
          </div>
        </div>

        {/* Cancelation stamp */}
        {permit.status === 'CANCELLED' && (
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

      </div>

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
    </div>
  );
}
