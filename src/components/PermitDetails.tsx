import React, { useState, useRef } from 'react';
import { Permit, PermitStatus } from '../types';
import { ArrowRight, Printer, Download, ShieldCheck, Lock, Unlock, CheckCircle, Clock, XCircle, Archive, AlertTriangle, Camera } from 'lucide-react';
import SignaturePad from './SignaturePad';
import CameraCapture from './CameraCapture';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface PermitDetailsProps {
  permit: Permit;
  onUpdate: (id: string, updates: Partial<Permit>) => void;
  onBack: () => void;
}

export default function PermitDetails({ permit, onUpdate, onBack }: PermitDetailsProps) {
  const [showSignatureModal, setShowSignatureModal] = useState(false);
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
        logging: false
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
      alert('خطا در تولید فایل PDF');
    }
  };

  const handleStatusChange = (newStatus: PermitStatus) => {
    if (newStatus === 'ACTIVE') {
      if (permit.loto.required && permit.loto.status !== 'LOCKED') {
        alert('پیش از تایید و فعال‌سازی مجوز، قفل‌های ایمنی (LOTO) باید اعمال و تایید شوند.');
        return;
      }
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

  const handleSignatureSave = (signature: string) => {
    setShowSignatureModal(false);
    onUpdate(permit.id, { 
      status: 'ACTIVE', 
      hseApprovedBy: permit.hseApprovedBy || 'مسئول HSE',
      hseSignature: signature
    });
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
        appliedBy: 'مجری قفل/مسئول',
        appliedAt: new Date().toISOString()
      }
    });
  };

  const handleLotoUnlock = () => {
    onUpdate(permit.id, {
      loto: {
        ...permit.loto,
        status: 'UNLOCKED',
        removedBy: 'مجری قفل/مسئول',
        removedAt: new Date().toISOString()
      }
    });
  };

  const formatDate = (isoString?: string) => {
    if (!isoString) return '-';
    return new Intl.DateTimeFormat('fa-IR', {
      calendar: 'persian',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  };

  return (
    <div className="max-w-5xl mx-auto mt-4">
      {/* Action Bar - Hidden in print */}
      <div className="bg-slate-50 rounded-3xl p-6 md:p-8 shadow-2xl mb-6 print:hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex flex-col gap-2">
            <button onClick={onBack} className="text-slate-400 hover:text-slate-900 transition-colors w-10 h-10 flex items-center justify-center bg-white border-2 border-slate-200 rounded-xl mb-2">
              <ArrowRight className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-4">
              <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">جزئیات مجوز {permit.id}</h1>
              <span className="px-4 py-1.5 rounded bg-slate-900 text-white font-bold text-sm tracking-widest uppercase">
                {permit.status}
              </span>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <button onClick={() => setShowCameraModal(true)} className="flex items-center gap-2 px-5 py-3 bg-white border-2 border-slate-900 text-slate-900 rounded-xl font-black hover:bg-slate-100 transition-colors uppercase tracking-widest text-sm">
              <Camera className="w-5 h-5" /> عکس‌برداری
            </button>
            <button onClick={handlePrint} className="flex items-center gap-2 px-5 py-3 bg-white border-2 border-slate-900 text-slate-900 rounded-xl font-black hover:bg-slate-100 transition-colors uppercase tracking-widest text-sm">
              <Printer className="w-5 h-5" /> چاپ
            </button>
            <button onClick={handleDownloadPDF} className="flex items-center gap-2 px-5 py-3 bg-white border-2 border-slate-900 text-slate-900 rounded-xl font-black hover:bg-slate-100 transition-colors uppercase tracking-widest text-sm">
              <Download className="w-5 h-5" /> دانلود PDF
            </button>
            
            {permit.status === 'DRAFT' && (
              <button onClick={() => handleStatusChange('PENDING')} className="flex items-center gap-2 px-5 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-black transition-colors uppercase tracking-widest text-sm">
                ارسال برای تایید
              </button>
            )}
            
            {permit.status === 'PENDING' && (
              <button onClick={() => handleStatusChange('ACTIVE')} className="flex items-center gap-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black transition-colors uppercase tracking-widest text-sm">
                <CheckCircle className="w-5 h-5" /> تایید و صدور
              </button>
            )}

            {(permit.status === 'ACTIVE' || permit.status === 'EXTENDED') && (
              <>
                <button onClick={handleExtend} className="flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black transition-colors uppercase tracking-widest text-sm">
                  <Clock className="w-5 h-5" /> تمدید
                </button>
                <button onClick={() => handleStatusChange('CLOSED')} className="flex items-center gap-2 px-5 py-3 bg-slate-800 hover:bg-black text-white rounded-xl font-black transition-colors uppercase tracking-widest text-sm">
                  <Archive className="w-5 h-5" /> پایان کار
                </button>
                <button onClick={() => handleStatusChange('CANCELLED')} className="flex items-center gap-2 px-5 py-3 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl font-black transition-colors uppercase tracking-widest text-sm">
                  <XCircle className="w-5 h-5" /> ابطال
                </button>
              </>
            )}
          </div>
        </div>

        {/* LOTO Actions - Hidden in print if not relevant, or just show status in print */}
        {permit.loto.required && permit.status !== 'CLOSED' && permit.status !== 'CANCELLED' && (
          <div className="mt-8 p-6 bg-red-900/10 border-4 border-red-500 rounded-2xl print:hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="bg-red-500 w-12 h-12 rounded-full flex items-center justify-center text-white font-black text-2xl">!</div>
              <div>
                <h3 className="text-xl font-black text-red-700 tracking-tight uppercase">مدیریت انرژی خطرناک (LOTO)</h3>
                <p className="text-sm font-bold text-red-600 mt-1">تجهیز: {permit.loto.equipment} | قفل: {permit.loto.lockNumber}</p>
              </div>
            </div>
            <div className="flex gap-3 w-full md:w-auto">
              {(permit.loto.status === 'NOT_REQUIRED' || permit.loto.status === 'UNLOCKED') && (
                <button onClick={handleLotoLock} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-black transition-colors uppercase tracking-widest text-sm shadow-lg">
                  <Lock className="w-5 h-5" /> اعمال قفل
                </button>
              )}
              {permit.loto.status === 'LOCKED' && (
                <button onClick={handleLotoUnlock} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black transition-colors uppercase tracking-widest text-sm shadow-lg">
                  <Unlock className="w-5 h-5" /> باز کردن قفل
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Printable Area */}
      <div ref={printRef} className="bg-white rounded-3xl shadow-2xl border-4 border-slate-900 p-8 md:p-12 print:p-0 print:border-none print:shadow-none text-black relative overflow-hidden">
        
        {/* Header */}
        <div className="border-b-2 border-black pb-4 mb-6 flex justify-between items-center">
          <div className="w-1/3">
            <h2 className="text-xl font-bold">شرکت تولیدی ورق گالوانیزه</h2>
            <p className="text-sm mt-1">واحد ایمنی، بهداشت و محیط زیست (HSE)</p>
          </div>
          <div className="w-1/3 text-center">
            <h1 className="text-2xl font-black underline underline-offset-4 mb-2">مجوز انجام کار (PTW)</h1>
            <p className="text-sm font-bold border border-black inline-block px-3 py-1 bg-gray-100">
              شماره: <span className="font-mono">{permit.id}</span>
            </p>
          </div>
          <div className="w-1/3 text-left">
            <p className="text-sm">تاریخ صدور: <span className="font-mono dir-ltr inline-block">{formatDate(permit.createdAt)}</span></p>
          </div>
        </div>

        {/* Section 1: Info */}
        <div className="mb-6">
          <h3 className="bg-gray-200 p-1 font-bold border border-black text-center mb-2">بخش ۱: اطلاعات پایه کار</h3>
          <div className="border border-black p-3 space-y-3">
            <div className="grid grid-cols-2 gap-4 border-b border-gray-300 pb-2">
              <div><span className="font-semibold text-gray-700">عنوان کار:</span> {permit.title}</div>
              <div><span className="font-semibold text-gray-700">مکان دقیق:</span> {permit.location}</div>
            </div>
            <div><span className="font-semibold text-gray-700">شرح عملیات:</span> {permit.description}</div>
          </div>
        </div>

        {/* Section 2: Types & Hazards */}
        <div className="mb-6">
          <h3 className="bg-gray-200 p-1 font-bold border border-black text-center mb-2">بخش ۲: نوع کار، خطرات و الزامات ایمنی</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="border border-black p-3">
              <span className="font-semibold text-gray-700 block mb-2 border-b border-gray-300 pb-1">نوع پرمیت:</span>
              <ul className="list-disc list-inside text-sm space-y-1">
                {permit.workTypes.map(t => <li key={t}>{t}</li>)}
              </ul>
            </div>
            <div className="border border-black p-3">
              <span className="font-semibold text-gray-700 block mb-2 border-b border-gray-300 pb-1">خطرات بالقوه:</span>
              <ul className="list-disc list-inside text-sm space-y-1">
                {permit.hazards.map(h => <li key={h}>{h}</li>)}
              </ul>
            </div>
            <div className="border border-black p-3">
              <span className="font-semibold text-gray-700 block mb-2 border-b border-gray-300 pb-1">تجهیزات PPE:</span>
              <ul className="list-disc list-inside text-sm space-y-1">
                {permit.ppe && permit.ppe.length > 0 ? permit.ppe.map(p => <li key={p}>{p}</li>) : <li className="text-gray-500">موردی ثبت نشده</li>}
              </ul>
            </div>
          </div>
        </div>

        {/* Section 3: LOTO */}
        <div className="mb-6">
          <h3 className="bg-gray-200 p-1 font-bold border border-black text-center mb-2">بخش ۳: سیستم قفل و برچسب ایمنی (LOTO)</h3>
          <div className="border border-black p-3">
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-300">
              <div className="flex items-center gap-2 font-semibold">
                نیاز به ایزولاسیون و قفل گذاری: {permit.loto.required ? '✅ دارد' : '❌ ندارد'}
              </div>
              {permit.loto.required && (
                <div className="flex gap-6 text-sm">
                  <div><span className="font-semibold">تجهیز:</span> {permit.loto.equipment}</div>
                  <div><span className="font-semibold">شماره قفل:</span> {permit.loto.lockNumber}</div>
                  <div><span className="font-semibold">وضعیت فعلی:</span> {permit.loto.status === 'LOCKED' ? '🔒 قفل شده' : permit.loto.status === 'UNLOCKED' ? '🔓 باز شده' : 'منتظر اقدام'}</div>
                </div>
              )}
            </div>
            {permit.loto.required && permit.loto.isolationPoints && permit.loto.isolationPoints.length > 0 && (
              <div className="mt-2">
                <span className="font-semibold text-sm block mb-1 text-gray-700">نقاط ایزولاسیون تایید شده:</span>
                <ul className="list-disc list-inside text-sm space-y-1">
                  {permit.loto.isolationPoints.map(p => <li key={p}>{p}</li>)}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Section 4: Conditions */}
        <div className="mb-6">
          <h3 className="bg-gray-200 p-1 font-bold border border-black text-center mb-2">بخش ۴: شرایط و الزامات ویژه HSE</h3>
          <div className="border border-black p-3 min-h-[60px]">
            {permit.specialConditions || 'ندارد.'}
          </div>
        </div>

        {/* Section 5: Timing & Sigs */}
        <div className="mb-6">
          <h3 className="bg-gray-200 p-1 font-bold border border-black text-center mb-2">بخش ۵: اعتبار و تاییدیه ها</h3>
          <div className="border border-black p-3 space-y-4">
            <div className="grid grid-cols-2 gap-4 border-b border-gray-300 pb-3">
              <div><span className="font-semibold">زمان شروع:</span> <span className="dir-ltr inline-block">{formatDate(permit.startTime)}</span></div>
              <div><span className="font-semibold">زمان پایان اولیه:</span> <span className="dir-ltr inline-block">{formatDate(permit.endTime)}</span></div>
              {permit.extendedUntil && (
                <div className="col-span-2 text-blue-700 font-semibold bg-blue-50 p-1">
                  تمدید شده تا: <span className="dir-ltr inline-block">{formatDate(permit.extendedUntil)}</span>
                </div>
              )}
            </div>
            <div className="grid grid-cols-3 gap-4 pt-2 text-center text-sm">
              <div className="space-y-6 border-l border-gray-300 pl-2">
                <span className="font-semibold block">سرپرست کار / درخواست کننده</span>
                <div>{permit.requestedBy}</div>
                <div className="border-t border-dashed border-gray-400 mx-4 pt-1 text-gray-500">امضا</div>
              </div>
              <div className="space-y-6 border-l border-gray-300 pl-2">
                <span className="font-semibold block">مسئول بهره برداری / صادر کننده</span>
                <div>{permit.issuedBy || '...................'}</div>
                <div className="border-t border-dashed border-gray-400 mx-4 pt-1 text-gray-500">امضا</div>
              </div>
              <div className="space-y-6">
                <span className="font-semibold block">تاییدیه ایمنی (HSE)</span>
                <div>{permit.hseApprovedBy || '...................'}</div>
                {permit.hseSignature ? (
                  <div className="h-16 flex items-center justify-center">
                    <img src={permit.hseSignature} alt="امضای HSE" className="max-h-full" />
                  </div>
                ) : (
                  <div className="border-t border-dashed border-gray-400 mx-4 pt-1 text-gray-500">امضا</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Cancelation info */}
        {permit.status === 'CANCELLED' && (
          <div className="mt-6 border-2 border-red-600 bg-red-50 p-4 text-red-900 font-bold text-center rotate-[-2deg] opacity-90 mx-10">
            <div className="text-2xl mb-2 border-b border-red-300 pb-2">پرمیت ابطال شده است</div>
            <div className="text-sm">دلیل ابطال: {permit.cancellationReason}</div>
            <div className="text-sm mt-1">زمان ابطال: <span className="dir-ltr inline-block">{formatDate(permit.cancellationTime)}</span></div>
          </div>
        )}

        {/* Section 6: Attachments */}
        {permit.attachments && permit.attachments.length > 0 && (
          <div className="mt-10 pt-6 border-t-2 border-gray-300">
            <h3 className="text-lg font-black text-slate-800 mb-4 tracking-tight">پیوست‌ها و مستندات تصویری</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {permit.attachments.map((imgUrl, idx) => (
                <div key={idx} className="border-4 border-slate-200 rounded-xl overflow-hidden aspect-[4/3]">
                  <img src={imgUrl} alt={`Attachment ${idx + 1}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 7: Audit Log */}
        {permit.auditLog && permit.auditLog.length > 0 && (
          <div className="mt-10 pt-6 border-t-2 border-gray-300 print:hidden">
            <h3 className="text-lg font-black text-slate-800 mb-4 tracking-tight">تاریخچه تغییرات و اقدام‌ها (Audit Log)</h3>
            <div className="space-y-3">
              {permit.auditLog.map(log => (
                <div key={log.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <div className="font-bold text-slate-800">{log.action}</div>
                    {log.details && <div className="text-sm text-slate-600 mt-1">جزئیات: {log.details}</div>}
                    <div className="text-sm text-slate-500 mt-1">مسئول: {log.performedBy}</div>
                  </div>
                  <div className="text-sm font-mono text-slate-400 dir-ltr bg-white px-3 py-1.5 rounded-lg border border-slate-100 shadow-sm">
                    {formatDate(log.timestamp)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {showSignatureModal && (
        <SignaturePad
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
