import React, { useState, useRef } from 'react';
import { Permit, PermitStatus } from '../types';
import { X, Printer, Download, CheckCircle, ShieldCheck, Filter, FileText, Lock, Calendar, Layers, Eye } from 'lucide-react';
import { formatJalali } from '../utils/dateUtils';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface ApprovedPermitsPrintModalProps {
  permits: Permit[];
  onClose: () => void;
  onSelectPermitForFullView?: (id: string) => void;
}

export default function ApprovedPermitsPrintModal({
  permits,
  onClose,
  onSelectPermitForFullView
}: ApprovedPermitsPrintModalProps) {
  // Filter only approved / valid permits (ACTIVE, EXTENDED, CLOSED, or ALL)
  const [statusFilter, setStatusFilter] = useState<'APPROVED_ONLY' | 'ACTIVE' | 'CLOSED' | 'ALL'>('APPROVED_ONLY');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPermitId, setSelectedPermitId] = useState<string | null>(null);

  const printAreaRef = useRef<HTMLDivElement>(null);

  // Filter approved permits
  const approvedPermits = permits.filter((p) => {
    const isApproved = p.status === 'ACTIVE' || p.status === 'EXTENDED' || p.status === 'CLOSED' || p.hseSignature !== undefined;
    
    let matchesStatus = true;
    if (statusFilter === 'APPROVED_ONLY') matchesStatus = isApproved;
    if (statusFilter === 'ACTIVE') matchesStatus = p.status === 'ACTIVE' || p.status === 'EXTENDED';
    if (statusFilter === 'CLOSED') matchesStatus = p.status === 'CLOSED';
    if (statusFilter === 'ALL') matchesStatus = true;

    const matchesSearch = 
      p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.requestedBy.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  // Default selected permit to first in list if available
  const activeSelectedPermit = permits.find(p => p.id === selectedPermitId) || approvedPermits[0] || permits[0];

  const handleTriggerPrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (!printAreaRef.current) return;
    try {
      const canvas = await html2canvas(printAreaRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        onclone: (clonedDoc) => {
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
      pdf.save(`HSE-Approved-Permit-${activeSelectedPermit?.id || 'doc'}.pdf`);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('امکان دانلود مستقیم با کتابخانه نیست. لطفاً از دکمه "چاپ نسخه کاغذی (A4)" استفاده کرده و گزینه Save as PDF را انتخاب فرمایید.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 dir-rtl animate-in fade-in duration-200">
      <div className="bg-[#141417] border border-white/20 rounded-xl w-full max-w-6xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-4 bg-[#1a1a20] border-b border-white/10 flex items-center justify-between shrink-0 print:hidden">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/20 border border-emerald-500/40 rounded text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-vazir flex items-center gap-2">
                <span>چاپ و دریافت نسخه کاغذی پرمیتهای تایید شده (مخصوص واحد HSE)</span>
                <span className="text-[0.65rem] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-mono">
                  فرمت رسمی A4
                </span>
              </h2>
              <p className="text-xs text-white/60 font-vazir mt-0.5">
                تولید گزارش فیزیکی تمیز همراه با ۳ امضای دیجیتال مسئولین، چک‌لیست مخاطرات و استانداردهای HSE
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-lg text-white/70 hover:text-white transition-colors border border-white/10 cursor-pointer"
              title="بستن"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden print:block">
          
          {/* Right Panel: Permit Selector List (Hidden in print) */}
          <div className="lg:col-span-4 border-l border-white/10 p-4 flex flex-col gap-3 bg-[#0c0c0e] overflow-y-auto print:hidden">
            <div className="text-xs font-bold text-white/70 flex items-center justify-between font-vazir">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <Filter className="w-4 h-4" /> انتخاب پرمیت جهت چاپ:
              </span>
              <span className="text-[0.65rem] font-mono text-white/40">
                موجودی: {approvedPermits.length} پرمیت
              </span>
            </div>

            {/* Status Filter Tabs */}
            <div className="grid grid-cols-2 gap-1.5 font-vazir text-[0.7rem]">
              <button
                type="button"
                onClick={() => setStatusFilter('APPROVED_ONLY')}
                className={`p-1.5 rounded font-bold border transition-colors cursor-pointer text-center ${
                  statusFilter === 'APPROVED_ONLY'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500'
                    : 'bg-[#141417] text-white/60 border-white/10 hover:text-white'
                }`}
              >
                تایید شده HSE
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('ACTIVE')}
                className={`p-1.5 rounded font-bold border transition-colors cursor-pointer text-center ${
                  statusFilter === 'ACTIVE'
                    ? 'bg-sky-500/20 text-sky-300 border-sky-500'
                    : 'bg-[#141417] text-white/60 border-white/10 hover:text-white'
                }`}
              >
                فقط فعال
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('CLOSED')}
                className={`p-1.5 rounded font-bold border transition-colors cursor-pointer text-center ${
                  statusFilter === 'CLOSED'
                    ? 'bg-purple-500/20 text-purple-300 border-purple-500'
                    : 'bg-[#141417] text-white/60 border-white/10 hover:text-white'
                }`}
              >
                پایان یافته / بایگانی
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('ALL')}
                className={`p-1.5 rounded font-bold border transition-colors cursor-pointer text-center ${
                  statusFilter === 'ALL'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500'
                    : 'bg-[#141417] text-white/60 border-white/10 hover:text-white'
                }`}
              >
                همه پرمیت‌ها
              </button>
            </div>

            {/* Search Input */}
            <input
              type="text"
              placeholder="جستجوی پرمیت..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full p-2 bg-[#141417] border border-white/15 text-white text-xs rounded font-vazir outline-none focus:border-emerald-400"
            />

            {/* Permit Card Items */}
            <div className="flex flex-col gap-2 mt-1">
              {approvedPermits.length === 0 ? (
                <div className="p-6 text-center text-xs text-white/50 font-vazir border border-white/5 rounded">
                  پرمیتی با فیلتر انتخابی موجود نیست.
                </div>
              ) : (
                approvedPermits.map((p) => {
                  const isSelected = activeSelectedPermit?.id === p.id;
                  const hasHseSig = !!p.hseSignature;
                  return (
                    <div
                      key={p.id}
                      onClick={() => setSelectedPermitId(p.id)}
                      className={`p-3 rounded border text-right transition-all cursor-pointer flex flex-col gap-1.5 ${
                        isSelected
                          ? 'bg-emerald-500/15 border-emerald-400 text-white shadow-md'
                          : 'bg-[#141417] border-white/10 text-white/70 hover:border-white/30 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#ff4d00]">{p.id}</span>
                        <span className={`text-[0.65rem] font-bold px-1.5 py-0.5 rounded border ${
                          p.status === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                          p.status === 'EXTENDED' ? 'bg-sky-500/20 text-sky-300 border-sky-500/30' :
                          p.status === 'CLOSED' ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' :
                          'bg-amber-500/20 text-amber-300 border-amber-500/30'
                        }`}>
                          {p.status}
                        </span>
                      </div>

                      <div className="text-xs font-bold text-white line-clamp-1 font-vazir">{p.title}</div>

                      <div className="flex items-center justify-between text-[0.65rem] text-white/60 font-vazir mt-1">
                        <span>واحد: {p.location || p.unit || 'تولید'}</span>
                        <span>{formatJalali(p.createdAt)}</span>
                      </div>

                      {hasHseSig && (
                        <div className="text-[0.6rem] text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
                          <CheckCircle className="w-3 h-3" /> امضا و تایید شده واحد HSE
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Left Panel: Clean Printable Preview & Actions */}
          <div className="lg:col-span-8 p-4 sm:p-6 bg-[#18181c] flex flex-col overflow-y-auto print:p-0 print:bg-white print:overflow-visible">
            
            {/* Print & Download Action Controls */}
            {activeSelectedPermit && (
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4 p-3 bg-[#141417] border border-white/10 rounded-lg print:hidden shrink-0">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-white font-vazir">
                    پیش‌نمایش فرم A4: <span className="text-[#ff4d00] font-mono">{activeSelectedPermit.id}</span>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {onSelectPermitForFullView && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectPermitForFullView(activeSelectedPermit.id);
                      }}
                      className="px-3 py-1.5 bg-[#222228] hover:bg-[#2e2e36] text-white text-xs font-bold rounded flex items-center gap-1.5 transition-colors cursor-pointer border border-white/10"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>مشاهده جزئیات کامل</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleDownloadPDF}
                    className="btn-outline px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 rounded cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    <span>دانلود PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleTriggerPrint}
                    className="bg-[#ff4d00] hover:bg-[#ff661a] text-black px-4 py-1.5 text-xs font-black rounded flex items-center gap-1.5 cursor-pointer shadow-lg hover:shadow-[0_0_15px_rgba(255,77,0,0.4)] transition-all"
                  >
                    <Printer className="w-4 h-4" />
                    <span>چاپ نسخه کاغذی (A4)</span>
                  </button>
                </div>
              </div>
            )}

            {/* Formal Printable Document Layout (Using project standard printable-area CSS) */}
            {activeSelectedPermit ? (
              <div
                ref={printAreaRef}
                className="printable-area bg-white p-6 md:p-8 print:p-0 text-black font-vazir text-xs leading-relaxed border-2 border-black relative rounded shadow-xl print:shadow-none print:border-none"
              >
                {/* Header Table */}
                <table className="w-full border-2 border-black text-center mb-3 border-collapse">
                  <tbody>
                    <tr className="border-b-2 border-black font-bold">
                      <td className="w-1/4 p-2 bg-red-600 text-white font-black text-xs border-r-2 border-black">
                        آتش‌نشانی: ۱۲۵ | اورژانس: ۱۱۵
                      </td>
                      <td className="w-1/2 p-2 text-sm font-black border-r-2 border-black">
                        <div>شرکت گروه صنعتی دانیال استیل</div>
                        <div className="text-xs font-bold mt-0.5">فرم رسمی مجوز انجام کار (PTW) - نسخه واحد HSE</div>
                      </td>
                      <td className="w-1/4 p-2 bg-emerald-700 text-white font-black text-xs">
                        تاییدیه ایمنی HSE ✅
                      </td>
                    </tr>
                    <tr className="text-[10px] font-mono border-b border-black">
                      <td className="p-1 border-r border-black">کد فرم: {activeSelectedPermit.formCode || 'F-HS-04-00'}</td>
                      <td className="p-1 border-r border-black">
                        شماره پرمیت: {activeSelectedPermit.id} | سریال: {activeSelectedPermit.serialNumber || 'DS-9001'}
                      </td>
                      <td className="p-1">ویرایش: ۱ | وضعیت: {activeSelectedPermit.status}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Section 1: General Info */}
                <div className="border border-black mb-3 text-[11px]">
                  <div className="bg-gray-200 p-1 font-bold border-b border-black text-right flex items-center justify-between">
                    <span>۱. اطلاعات عمومی فعالیت:</span>
                    <span className="font-normal text-[10px]">
                      سابقه حادثه قبلی: {activeSelectedPermit.hasIncidentHistory ? 'بله ☒' : 'خیر ☐'}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 text-center border-b border-black font-bold divide-x divide-x-reverse divide-black p-1 bg-gray-50">
                    <div>ناحیه: {activeSelectedPermit.area || 'تولید اصلی'}</div>
                    <div>واحد: {activeSelectedPermit.unit || activeSelectedPermit.location}</div>
                    <div>قسمت: {activeSelectedPermit.section || 'خط نورد/پرس'}</div>
                    <div>تجهیز: {activeSelectedPermit.equipmentCode || 'EQ-4001'}</div>
                  </div>

                  <div className="p-2 border-b border-black">
                    <strong>عنوان کار:</strong> {activeSelectedPermit.title} | <strong>شرح فعالیت:</strong> {activeSelectedPermit.description}
                  </div>

                  <div className="p-2 flex justify-between items-center text-[10px]">
                    <div><strong>واحد / شرکت متقاضی:</strong> {activeSelectedPermit.companyName || activeSelectedPermit.requestedBy}</div>
                    <div><strong>سرپرست کار:</strong> {activeSelectedPermit.requestedBy}</div>
                  </div>
                </div>

                {/* Section 2: Validity Period */}
                <div className="border border-black mb-3">
                  <div className="bg-gray-200 p-1 font-bold border-b border-black text-right text-[11px]">
                    ۲. اعتبار و زمان‌بندی مجوز (تقویم شمسی):
                  </div>
                  <div className="p-2 flex justify-around text-xs font-mono font-bold">
                    <div>تاریخ ایجاد: {formatJalali(activeSelectedPermit.createdAt)}</div>
                    <div>از ساعت: {formatJalali(activeSelectedPermit.startTime)}</div>
                    <div>تا ساعت: {formatJalali(activeSelectedPermit.endTime)}</div>
                    {activeSelectedPermit.extendedUntil && (
                      <div className="text-blue-800">تمدید تا: {formatJalali(activeSelectedPermit.extendedUntil)}</div>
                    )}
                  </div>
                </div>

                {/* Section 3: Safety Controls, PPE & Hazards */}
                <div className="border border-black mb-3">
                  <div className="bg-gray-200 p-1 font-bold border-b border-black text-right text-[11px]">
                    ۳. چک‌لیست مخاطرات و تجهیزات حفاظت فردی (PPE):
                  </div>

                  <div className="p-2 border-b border-black">
                    <div className="font-bold mb-1 text-red-700 text-[10px]">مخاطرات شناسایی شده:</div>
                    <div className="grid grid-cols-3 gap-1 text-[10px]">
                      {activeSelectedPermit.hazards && activeSelectedPermit.hazards.length > 0 ? (
                        activeSelectedPermit.hazards.map((h, i) => (
                          <div key={i} className="bg-amber-50 p-1 border border-amber-300 font-bold flex items-center gap-1">
                            <span className="text-green-700">✓</span> {h}
                          </div>
                        ))
                      ) : (
                        <div className="text-gray-500">مخاطره ویژه‌ای علامت زده نشده</div>
                      )}
                    </div>
                  </div>

                  <div className="p-2">
                    <div className="font-bold mb-1 text-blue-700 text-[10px]">تجهیزات ایمنی الزامی (PPE):</div>
                    <div className="grid grid-cols-3 gap-1 text-[10px]">
                      {activeSelectedPermit.ppe && activeSelectedPermit.ppe.length > 0 ? (
                        activeSelectedPermit.ppe.map((p, i) => (
                          <div key={i} className="bg-blue-50 p-1 border border-blue-300 font-bold flex items-center gap-1">
                            <span className="text-blue-700">✓</span> {p}
                          </div>
                        ))
                      ) : (
                        <div className="text-gray-500">تجهیزات عمومی سایت</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Section 4: LOTO */}
                <div className="border border-black mb-3">
                  <div className="bg-gray-200 p-1 font-bold border-b border-black text-right text-[11px] flex justify-between">
                    <span>۴. ایزولاسیون و قفل‌های ایمنی (LOTO):</span>
                    <span>{activeSelectedPermit.loto?.required ? 'نیازمند LOTO ☑' : 'بدون نیاز به LOTO ☐'}</span>
                  </div>
                  {activeSelectedPermit.loto?.required && (
                    <div className="p-2 text-[10px] grid grid-cols-3 gap-2 font-mono font-bold">
                      <div>تجهیز: {activeSelectedPermit.loto.equipment}</div>
                      <div>شماره قفل: {activeSelectedPermit.loto.lockNumber}</div>
                      <div>وضعیت قفل: {activeSelectedPermit.loto.status}</div>
                    </div>
                  )}
                </div>

                {/* Section 5: Official Multi-Stage Digital Signatures */}
                <div className="border border-black p-3 bg-gray-50">
                  <div className="text-[11px] font-bold text-gray-800 border-b border-gray-400 pb-1.5 mb-2 text-right">
                    تایید نهایی، تعهدات و امضاهای دیجیتال مسئولین مربوطه:
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-center text-xs">
                    {/* Applicant */}
                    <div className="border-r border-gray-300 pr-2 flex flex-col justify-between h-28">
                      <div>
                        <div className="font-bold text-[10px] text-red-700">مرحله ۱: واحد متقاضی</div>
                        <div className="font-bold mt-0.5 text-[11px]">{activeSelectedPermit.applicantSignedBy || activeSelectedPermit.requestedBy}</div>
                      </div>
                      <div className="my-1 border-t border-dashed border-gray-300 pt-1">
                        {(activeSelectedPermit.applicantSignature || activeSelectedPermit.productionSignature) ? (
                          <div className="flex flex-col items-center">
                            <img
                              src={activeSelectedPermit.applicantSignature || activeSelectedPermit.productionSignature}
                              alt="امضاء متقاضی"
                              className="h-8 object-contain"
                            />
                            <span className="text-[8px] font-mono text-gray-500">{formatJalali(activeSelectedPermit.applicantSignedAt)}</span>
                          </div>
                        ) : (
                          <span className="text-[9px] text-gray-400 font-bold">امضا نشده</span>
                        )}
                      </div>
                    </div>

                    {/* Shift Foreman */}
                    <div className="border-r border-gray-300 pr-2 flex flex-col justify-between h-28">
                      <div>
                        <div className="font-bold text-[10px] text-amber-700">مرحله ۲: صادرکننده / شیفت</div>
                        <div className="font-bold mt-0.5 text-[11px]">{activeSelectedPermit.issuedBy || 'فورمن شیفت'}</div>
                      </div>
                      <div className="my-1 border-t border-dashed border-gray-300 pt-1">
                        {activeSelectedPermit.foremanSignature ? (
                          <div className="flex flex-col items-center">
                            <img
                              src={activeSelectedPermit.foremanSignature}
                              alt="امضاء فورمن"
                              className="h-8 object-contain"
                            />
                            <span className="text-[8px] font-mono text-gray-500">{formatJalali(activeSelectedPermit.foremanSignedAt)}</span>
                          </div>
                        ) : (
                          <span className="text-[9px] text-gray-400 font-bold">امضا نشده</span>
                        )}
                      </div>
                    </div>

                    {/* HSE Officer */}
                    <div className="flex flex-col justify-between h-28">
                      <div>
                        <div className="font-bold text-[10px] text-emerald-700">مرحله ۳: تاییدیه نهایی HSE</div>
                        <div className="font-bold mt-0.5 text-[11px]">{activeSelectedPermit.hseApprovedBy || 'مدیریت ایمنی HSE'}</div>
                      </div>
                      <div className="my-1 border-t border-dashed border-gray-300 pt-1">
                        {activeSelectedPermit.hseSignature ? (
                          <div className="flex flex-col items-center">
                            <img
                              src={activeSelectedPermit.hseSignature}
                              alt="امضاء HSE"
                              className="h-8 object-contain"
                            />
                            <span className="text-[8px] font-mono text-gray-500">{formatJalali(activeSelectedPermit.hseApprovedAt)}</span>
                          </div>
                        ) : (
                          <span className="text-[9px] text-gray-400 font-bold">امضا نشده</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer note */}
                <div className="mt-3 text-[9px] text-gray-500 text-center font-vazir border-t border-gray-300 pt-2">
                  نسخه کاغذی پرمیت - صادر شده توسط سامانه مدیریت مجوزهای انجام کار (PTW) گروه صنعتی دانیال استیل
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-white/50 font-vazir">
                پرمیتی برای نمایش انتخاب نشده است.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
