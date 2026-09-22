import React, { useState, useRef } from 'react';
import { Permit, PermitStatus } from '../types';
import { X, Printer, Download, CheckCircle, ShieldCheck, Filter, FileText, Lock, Calendar, Layers, Eye, Palette, AlertTriangle, PhoneCall, Check, UserCheck, Search } from 'lucide-react';
import { formatJalali } from '../utils/dateUtils';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas-pro';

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
  // Filter permits across all lifecycle states
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'PENDING' | 'CLOSED' | 'CANCELLED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPermitId, setSelectedPermitId] = useState<string | null>(null);
  const [colorMode, setColorMode] = useState<'COLOR' | 'BW'>('COLOR');
  const [isExporting, setIsExporting] = useState(false);

  const printAreaRef = useRef<HTMLDivElement>(null);

  // Filtered permits
  const filteredPermits = permits.filter((p) => {
    let matchesStatus = true;
    if (statusFilter === 'ACTIVE') {
      matchesStatus = p.status === 'ACTIVE' || p.status === 'EXTENDED';
    } else if (statusFilter === 'PENDING') {
      matchesStatus = p.status === 'DRAFT' || p.status === 'draft' || p.status === 'PENDING' || p.status === 'PENDING_SUPERVISOR' || p.status === 'pending_supervisor' || p.status === 'PENDING_HSE' || p.status === 'pending_hse' || p.status === 'PENDING_AREA_OWNER' || p.status === 'pending_area_owner';
    } else if (statusFilter === 'CLOSED') {
      matchesStatus = p.status === 'CLOSED';
    } else if (statusFilter === 'CANCELLED') {
      matchesStatus = p.status === 'CANCELLED' || p.status === 'REJECTED';
    }

    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q ||
      p.id.toLowerCase().includes(q) ||
      (p.title && p.title.toLowerCase().includes(q)) ||
      (p.location && p.location.toLowerCase().includes(q)) ||
      (p.requestedBy && p.requestedBy.toLowerCase().includes(q)) ||
      (p.unit && p.unit.toLowerCase().includes(q)) ||
      (p.companyName && p.companyName.toLowerCase().includes(q));

    return matchesStatus && matchesSearch;
  });

  // Default selected permit to first in filtered list if available
  const activeSelectedPermit = permits.find(p => p.id === selectedPermitId) || filteredPermits[0] || permits[0];

  const handleTriggerPrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (!printAreaRef.current) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(printAreaRef.current, {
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
      pdf.save(`HSE-Permit-${activeSelectedPermit?.id || 'doc'}-${colorMode}.pdf`);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('امکان دانلود مستقیم با کتابخانه نیست. لطفاً از دکمه "چاپ نسخه کاغذی (A4)" استفاده کرده و گزینه Save as PDF را انتخاب فرمایید.');
    } finally {
      setIsExporting(false);
    }
  };

  const isColor = colorMode === 'COLOR';

  const getStatusBadge = (status: PermitStatus) => {
    switch (status) {
      case 'ACTIVE':
      case 'EXTENDED':
        return { text: 'صادرشده و فعال', colorClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
      case 'CLOSED':
        return { text: 'تکمیل و مختومه', colorClass: 'bg-blue-500/20 text-blue-300 border-blue-500/30' };
      case 'PENDING_HSE':
      case 'pending_hse':
      case 'PENDING_SUPERVISOR':
      case 'pending_supervisor':
      case 'PENDING_AREA_OWNER':
      case 'pending_area_owner':
      case 'PENDING':
      case 'DRAFT':
      case 'draft':
        return { text: 'در جریان صدور', colorClass: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
      case 'CANCELLED':
      case 'REJECTED':
        return { text: 'ابطال / رد شده', colorClass: 'bg-rose-500/20 text-rose-300 border-rose-500/30' };
      default:
        return { text: status, colorClass: 'bg-gray-500/20 text-gray-300 border-gray-500/30' };
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 dir-rtl animate-in fade-in duration-200">
      <div className="bg-[#141417] border border-white/20 rounded-xl w-full max-w-6xl max-h-[95vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-4 bg-[#1a1a20] border-b border-white/10 flex items-center justify-between shrink-0 print:hidden">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/20 border border-emerald-500/40 rounded text-emerald-400">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-vazir flex items-center gap-2">
                <span>چاپ و صدور نسخه رسمی کاغذی مجوز انجام کار (PTW)</span>
                <span className="text-[0.65rem] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-mono">
                  استاندارد فرمت A4 صنعتی
                </span>
              </h2>
              <p className="text-xs text-white/60 font-vazir mt-0.5">
                تولید فرم تکمیل‌شده، صادر شده یا در مراحل صدور با وضوح بالا، خوانایی تضمین‌شده و بدون پس‌زمینه‌های تیره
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
          <div className="lg:col-span-4 border-l border-white/10 p-3.5 flex flex-col gap-3 bg-[#0c0c0e] overflow-y-auto print:hidden">
            <div className="text-xs font-bold text-white/80 flex items-center justify-between font-vazir">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <Filter className="w-4 h-4" /> فیلتر و انتخاب پرمیت:
              </span>
              <span className="text-[0.65rem] font-mono text-white/40">
                یافت شد: {filteredPermits.length} مورد
              </span>
            </div>

            {/* Status Filter Tabs */}
            <div className="grid grid-cols-3 gap-1 font-vazir text-[0.68rem]">
              <button
                type="button"
                onClick={() => setStatusFilter('ALL')}
                className={`py-1.5 px-2 rounded font-bold border transition-colors cursor-pointer text-center ${
                  statusFilter === 'ALL'
                    ? 'bg-white/15 border-white/40 text-white shadow'
                    : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
                }`}
              >
                همه ({permits.length})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('ACTIVE')}
                className={`py-1.5 px-2 rounded font-bold border transition-colors cursor-pointer text-center ${
                  statusFilter === 'ACTIVE'
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 shadow'
                    : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
                }`}
              >
                صادر شده/فعال
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('PENDING')}
                className={`py-1.5 px-2 rounded font-bold border transition-colors cursor-pointer text-center ${
                  statusFilter === 'PENDING'
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 shadow'
                    : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
                }`}
              >
                درحال صدور
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('CLOSED')}
                className={`py-1.5 px-2 rounded font-bold border transition-colors cursor-pointer text-center ${
                  statusFilter === 'CLOSED'
                    ? 'bg-blue-500/20 border-blue-500/50 text-blue-300 shadow'
                    : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
                }`}
              >
                تکمیل/بسته
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('CANCELLED')}
                className={`col-span-2 py-1.5 px-2 rounded font-bold border transition-colors cursor-pointer text-center ${
                  statusFilter === 'CANCELLED'
                    ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 shadow'
                    : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
                }`}
              >
                ابطال / رد شده
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                placeholder="جستجو بر اساس عنوان، کد پرمیت، واحد، مجری..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#18181b] border border-white/10 rounded px-3 py-1.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-emerald-400 font-vazir pr-8"
              />
              <Search className="w-3.5 h-3.5 absolute right-2.5 top-2.5 text-white/40" />
            </div>

            {/* List of Permits */}
            <div className="flex-1 space-y-2 overflow-y-auto pr-0.5 max-h-[58vh]">
              {filteredPermits.length > 0 ? (
                filteredPermits.map((p) => {
                  const isSelected = activeSelectedPermit?.id === p.id;
                  const badge = getStatusBadge(p.status);
                  return (
                    <div
                      key={p.id}
                      onClick={() => setSelectedPermitId(p.id)}
                      className={`p-2.5 rounded border transition-all cursor-pointer font-vazir text-right ${
                        isSelected
                          ? 'bg-[#1e1e24] border-emerald-500/60 shadow-[0_0_12px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500/40'
                          : 'bg-[#141418] border-white/10 hover:border-white/25 hover:bg-[#181820]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-xs font-bold text-white flex items-center gap-1.5">
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>}
                          {p.id}
                        </span>
                        <span className={`text-[0.62rem] font-bold px-1.5 py-0.5 rounded border ${badge.colorClass}`}>
                          {badge.text}
                        </span>
                      </div>

                      <div className="text-xs font-bold text-white/90 line-clamp-1 mb-1">
                        {p.title}
                      </div>

                      <div className="flex items-center justify-between text-[0.68rem] text-white/50 font-mono">
                        <span>مکان: {p.location || p.unit || '---'}</span>
                        <span>{p.requestedBy}</span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-10 text-white/40 font-vazir text-xs">
                  مجوزی با این مشخصات یافت نشد.
                </div>
              )}
            </div>
          </div>

          {/* Left Panel: Preview & Print Output */}
          <div className="lg:col-span-8 p-3 sm:p-4 overflow-y-auto max-h-[82vh] bg-[#1a1a20] flex flex-col items-center">
            
            {/* Top Toolbar Controls */}
            {activeSelectedPermit && (
              <div className="w-full max-w-[210mm] flex flex-wrap items-center justify-between gap-2 mb-3 bg-[#121216] border border-white/10 p-2.5 rounded-lg shrink-0 print:hidden font-vazir">
                {/* Print Mode Selector */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-white/70 font-bold flex items-center gap-1">
                    <Palette className="w-3.5 h-3.5 text-amber-400" /> حالت چاپ:
                  </span>
                  <div className="flex bg-[#1e1e24] p-0.5 rounded border border-white/10 text-xs">
                    <button
                      type="button"
                      onClick={() => setColorMode('COLOR')}
                      className={`px-2.5 py-1 rounded font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        isColor 
                          ? 'bg-amber-500 text-slate-950 shadow' 
                          : 'text-white/60 hover:text-white'
                      }`}
                    >
                      <Palette className="w-3 h-3" />
                      <span>رنگی اداری</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setColorMode('BW')}
                      className={`px-2.5 py-1 rounded font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        !isColor 
                          ? 'bg-slate-200 text-slate-950 font-black shadow' 
                          : 'text-white/60 hover:text-white'
                      }`}
                    >
                      <Printer className="w-3 h-3" />
                      <span>سیاه‌وسفید تفکیکی</span>
                    </button>
                  </div>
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
                      <span>مشاهده در کارتابل</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleDownloadPDF}
                    disabled={isExporting}
                    className="btn-outline px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 rounded cursor-pointer disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{isExporting ? 'درحال ساخت PDF...' : 'دانلود PDF'}</span>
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

            {/* Formal Printable Document Layout - Strictly High-Contrast & Legible */}
            {activeSelectedPermit ? (
              <div
                ref={printAreaRef}
                className={`printable-area bg-white p-6 md:p-8 print:p-0 text-slate-950 font-vazir text-xs leading-relaxed border-2 relative rounded shadow-xl print:shadow-none print:border-none w-full max-w-[210mm] ${
                  isColor ? 'border-slate-800' : 'print-high-contrast border-black'
                }`}
              >
                {/* 1. Header Table */}
                <table className={`w-full border-2 text-center mb-3 border-collapse bg-white ${isColor ? 'border-slate-800' : 'border-black'}`}>
                  <tbody>
                    <tr className={`border-b-2 font-bold ${isColor ? 'border-slate-800' : 'border-black'}`}>
                      {/* Emergency Hotline Box */}
                      <td className={`w-1/4 p-2 border-r-2 ${
                        isColor 
                          ? 'border-slate-800 bg-red-50 text-red-950' 
                          : 'bg-gray-100 text-black border-black'
                      }`}>
                        <div className="font-black text-xs">آتش‌نشانی: ۱۲۵ | اورژانس: ۱۱۵</div>
                        <div className="text-[10px] mt-0.5 font-bold">داخلی ایمنی و HSE: ۳۵۱۴</div>
                      </td>

                      {/* Company & Document Title */}
                      <td className={`w-1/2 p-2 border-r-2 ${
                        isColor 
                          ? 'bg-slate-100 text-slate-950 border-slate-800' 
                          : 'bg-white text-black border-black'
                      }`}>
                        <div className="font-black text-base tracking-wide">شرکت گروه صنعتی دانیال استیل</div>
                        <div className="text-xs font-bold mt-0.5 text-slate-800">
                          فرم رسمی مجوز انجام کار ایمن (PTW - Permit To Work)
                        </div>
                      </td>

                      {/* Document Stage Badge */}
                      <td className={`w-1/4 p-2 font-black text-xs ${
                        isColor 
                          ? activeSelectedPermit.status === 'ACTIVE' || activeSelectedPermit.status === 'EXTENDED'
                            ? 'bg-emerald-50 text-emerald-950'
                            : activeSelectedPermit.status === 'CLOSED'
                            ? 'bg-blue-50 text-blue-950'
                            : 'bg-amber-50 text-amber-950'
                          : 'bg-gray-100 text-black'
                      }`}>
                        <div>وضعیت پرمیت:</div>
                        <div className="text-[11px] font-black mt-0.5">
                          {getStatusBadge(activeSelectedPermit.status).text}
                        </div>
                      </td>
                    </tr>

                    {/* Metadata Sub-header */}
                    <tr className={`text-[10px] font-mono border-b ${isColor ? 'border-slate-700 bg-slate-50 text-slate-900' : 'border-black text-black'}`}>
                      <td className={`p-1.5 border-r font-bold ${isColor ? 'border-slate-700' : 'border-black'}`}>
                        کد فرم: {activeSelectedPermit.formCode || 'F-HS-04-00'}
                      </td>
                      <td className={`p-1.5 border-r font-bold ${isColor ? 'border-slate-700' : 'border-black'}`}>
                        شماره پرمیت: <span className="font-black text-red-700">{activeSelectedPermit.id}</span> | شماره سریال: {activeSelectedPermit.serialNumber || '---'}
                      </td>
                      <td className="p-1.5 font-bold">
                        ویرایش: ۰۳ | صفحه: ۱ از ۱
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Section 1: اطلاعات عمومی فعالیت */}
                <div className={`border mb-2.5 text-[11px] bg-white ${isColor ? 'border-slate-700' : 'border-black text-black'}`}>
                  <div className={`p-1.5 font-bold border-b text-right flex items-center justify-between ${
                    isColor 
                      ? 'bg-slate-100 border-slate-700 text-slate-950' 
                      : 'bg-gray-200 text-black border-black'
                  }`}>
                    <span className="font-black">۱. اطلاعات عمومی فعالیت و موقعیت استقرار:</span>
                    <span className="font-bold text-[10px]">
                      سابقه حادثه در فعالیت مشابه: {activeSelectedPermit.hasIncidentHistory ? 'بله ☒' : 'خیر ☐'} {activeSelectedPermit.incidentCause ? `(${activeSelectedPermit.incidentCause})` : ''}
                    </span>
                  </div>

                  <div className={`grid grid-cols-4 text-center border-b font-bold divide-x divide-x-reverse p-1.5 text-[10px] ${
                    isColor 
                      ? 'border-slate-300 divide-slate-300 bg-slate-50 text-slate-900' 
                      : 'border-black divide-black bg-white text-black'
                  }`}>
                    <div>ناحیه: {activeSelectedPermit.area || 'تولید اصلی'}</div>
                    <div>واحد: {activeSelectedPermit.unit || activeSelectedPermit.location}</div>
                    <div>قسمت: {activeSelectedPermit.section || '---'}</div>
                    <div>تجهیز / کد دستگاه: {activeSelectedPermit.equipmentCode || '---'}</div>
                  </div>

                  <div className={`p-2 border-b ${isColor ? 'border-slate-300 text-slate-950 bg-white' : 'border-black text-black'}`}>
                    <strong>عنوان کار:</strong> {activeSelectedPermit.title} | <strong>شرح دقیق فعالیت:</strong> {activeSelectedPermit.description}
                  </div>

                  <div className={`p-1.5 flex justify-between items-center text-[10px] font-bold ${
                    isColor ? 'bg-slate-50 text-slate-900' : 'text-black'
                  }`}>
                    <div><strong>واحد / پیمانکار مجری:</strong> {activeSelectedPermit.companyName || activeSelectedPermit.applicantDepartment || activeSelectedPermit.requestedBy}</div>
                    <div><strong>سرپرست کار:</strong> {activeSelectedPermit.requestedBy} (کد: {activeSelectedPermit.supervisorPersonnelCode || '---'})</div>
                    <div><strong>شماره دستور کار:</strong> {activeSelectedPermit.workOrderNumber || '---'}</div>
                  </div>
                </div>

                {/* Section 2: زمان‌بندی و اعتبار مجوز */}
                <div className={`border mb-2.5 bg-white ${isColor ? 'border-slate-700' : 'border-black text-black'}`}>
                  <div className={`p-1.5 font-bold border-b text-right text-[11px] ${
                    isColor 
                      ? 'bg-slate-100 border-slate-700 text-slate-950' 
                      : 'bg-gray-200 text-black border-black'
                  }`}>
                    <span className="font-black">۲. زمان‌بندی و اعتبار مجوز (تقویم خورشیدی):</span>
                  </div>
                  <div className={`p-2 flex justify-around text-xs font-mono font-bold ${
                    isColor ? 'bg-emerald-50/40 text-emerald-950' : 'text-black'
                  }`}>
                    <div>تاریخ صدور: {formatJalali(activeSelectedPermit.createdAt)}</div>
                    <div>از ساعت: {formatJalali(activeSelectedPermit.startTime)}</div>
                    <div>تا ساعت: {formatJalali(activeSelectedPermit.endTime)}</div>
                    {activeSelectedPermit.extendedUntil && (
                      <div className={`font-black ${isColor ? 'text-rose-800' : 'text-black'}`}>تمدید شده تا: {formatJalali(activeSelectedPermit.extendedUntil)}</div>
                    )}
                  </div>
                </div>

                {/* Section 3: نوع کار و مجوزهای ضمیمه */}
                <div className={`border mb-2.5 bg-white ${isColor ? 'border-slate-700' : 'border-black text-black'}`}>
                  <div className={`p-1.5 font-bold border-b text-right text-[11px] ${
                    isColor 
                      ? 'bg-slate-100 border-slate-700 text-slate-950' 
                      : 'bg-gray-200 text-black border-black'
                  }`}>
                    <span className="font-black">۳. نوع فعالیت و مجوزهای ضمیمه / اختصاصی:</span>
                  </div>
                  <div className="p-2 grid grid-cols-3 sm:grid-cols-4 gap-1.5 text-[10px]">
                    {[
                      { key: 'HOT_WORK', label: 'کار گرم و شعله‌باز (Hot Work)' },
                      { key: 'HEIGHT', label: 'کار در ارتفاع (Working at Height)' },
                      { key: 'CONFINED_SPACE', label: 'فضای بسته و مخازن (Confined Space)' },
                      { key: 'ELECTRICAL', label: 'کار برقی و ایزولاسیون الکتریکی' },
                      { key: 'EXCAVATION', label: 'حفاری و خاکبرداری (Excavation)' },
                      { key: 'RIGGING', label: 'باربرداری و جرثقیل (Rigging/Lifting)' },
                      { key: 'CHEMICALS', label: 'مواد شیمیایی و خطرناک' },
                      { key: 'RADIATION', label: 'پرتونگاری صنعتی (Radiography)' }
                    ].map((type) => {
                      const isSelected = activeSelectedPermit.subPermits?.includes(type.label) || 
                        activeSelectedPermit.subPermits?.includes(type.key) ||
                        activeSelectedPermit.workTypes?.includes(type.key) ||
                        activeSelectedPermit.workTypes?.includes(type.label);
                      return (
                        <div key={type.key} className={`p-1.5 border flex items-center gap-1.5 rounded-sm font-bold ${
                          isSelected
                            ? isColor ? 'bg-amber-100/70 border-amber-500 text-amber-950 font-black' : 'bg-gray-200 border-black text-black font-black'
                            : 'bg-white border-slate-300 text-slate-500'
                        }`}>
                          <span>{isSelected ? '☒' : '☐'}</span>
                          <span className="truncate">{type.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Section 4: مخاطرات و تجهیزات حفاظت فردی (PPE) */}
                <div className={`border mb-2.5 bg-white ${isColor ? 'border-slate-700' : 'border-black text-black'}`}>
                  <div className={`p-1.5 font-bold border-b text-right text-[11px] ${
                    isColor 
                      ? 'bg-slate-100 border-slate-700 text-slate-950' 
                      : 'bg-gray-200 text-black border-black'
                  }`}>
                    <span className="font-black">۴. مخاطرات شناسایی‌شده و تجهیزات حفاظت فردی الزامی (PPE):</span>
                  </div>

                  <div className={`p-2 border-b ${isColor ? 'border-slate-300' : 'border-black'}`}>
                    <div className="font-black mb-1.5 text-[10px] text-slate-900">مخاطرات شناسایی‌شده:</div>
                    <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                      {activeSelectedPermit.hazards && activeSelectedPermit.hazards.length > 0 ? (
                        activeSelectedPermit.hazards.map((h, i) => (
                          <div key={i} className={`p-1.5 border font-bold flex items-center gap-1 rounded-sm ${
                            isColor ? 'bg-amber-50 border-amber-300 text-amber-950' : 'bg-white border-black text-black'
                          }`}>
                            <span className="font-black text-emerald-700">✓</span> {h}
                          </div>
                        ))
                      ) : (
                        <div className="text-slate-500 font-medium">مخاطره ویژه‌ای علامت زده نشده است</div>
                      )}
                    </div>
                  </div>

                  <div className="p-2">
                    <div className="font-black mb-1.5 text-[10px] text-slate-900">تجهیزات ایمنی و حفاظت فردی الزامی (PPE):</div>
                    <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                      {activeSelectedPermit.ppe && activeSelectedPermit.ppe.length > 0 ? (
                        activeSelectedPermit.ppe.map((p, i) => (
                          <div key={i} className={`p-1.5 border font-bold flex items-center gap-1 rounded-sm ${
                            isColor ? 'bg-sky-50 border-sky-300 text-sky-950' : 'bg-white border-black text-black'
                          }`}>
                            <span className="font-black text-sky-700">✓</span> {p}
                          </div>
                        ))
                      ) : (
                        <div className="text-slate-500 font-medium">تجهیزات عمومی سایت (کلاه ایمنی، کفش ایمنی، لباس کار استاندارد)</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Section 5: ایزولاسیون و سیستم قفل و برچسب (LOTO) */}
                <div className={`border mb-2.5 bg-white ${isColor ? 'border-slate-700' : 'border-black text-black'}`}>
                  <div className={`p-1.5 font-bold border-b text-right text-[11px] flex justify-between items-center ${
                    isColor 
                      ? 'bg-slate-100 border-slate-700 text-slate-950' 
                      : 'bg-gray-200 text-black border-black'
                  }`}>
                    <span className="font-black">۵. ایزولاسیون انرژی و سیستم قفل و تگ ایمنی (LOTO):</span>
                    <span className="font-black text-[11px]">
                      {activeSelectedPermit.loto?.required ? 'نیازمند LOTO ☒' : 'بدون نیاز به LOTO ☐'}
                    </span>
                  </div>
                  {activeSelectedPermit.loto?.required ? (
                    <div className="p-2 text-[10px] space-y-1.5 font-bold">
                      <div className={`p-1.5 grid grid-cols-3 gap-2 border font-mono rounded-sm ${
                        isColor ? 'bg-red-50/70 border-red-200 text-red-950' : 'bg-white border-black text-black'
                      }`}>
                        <div>تجهیز تحت ایزولاسیون: {activeSelectedPermit.loto.equipment}</div>
                        <div>شماره قفل ایمنی: {activeSelectedPermit.loto.lockNumber}</div>
                        <div>وضعیت قفل: {activeSelectedPermit.loto.status === 'LOCKED' ? 'قفل شده و پلمپ' : 'باز شده'}</div>
                      </div>
                      {activeSelectedPermit.loto.isolationPoints && activeSelectedPermit.loto.isolationPoints.length > 0 && (
                        <div className="text-[10px]">
                          <strong>نقاط قطع انرژی:</strong> {activeSelectedPermit.loto.isolationPoints.join(' | ')}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-1.5 text-[10px] text-slate-600">
                      این فعالیت فاقد الزامات قطع انرژی با قفل و برچسب می‌باشد.
                    </div>
                  )}
                </div>

                {/* Section 6: گروه اجرایی و تعهد سرپرست */}
                <div className={`border mb-2.5 bg-white ${isColor ? 'border-slate-700' : 'border-black text-black'}`}>
                  <div className={`p-1.5 font-bold border-b text-right text-[11px] ${
                    isColor 
                      ? 'bg-slate-100 border-slate-700 text-slate-950' 
                      : 'bg-gray-200 text-black border-black'
                  }`}>
                    <span className="font-black">۶. اسامی و مشخصات اعضای گروه اجرایی:</span>
                  </div>
                  <div className="p-2">
                    <table className="w-full border text-center text-[10px] border-collapse border-slate-400">
                      <thead>
                        <tr className="bg-slate-100 font-black border-b border-slate-400">
                          <th className="p-1 border-r border-slate-400 w-10">ردیف</th>
                          <th className="p-1 border-r border-slate-400">نام و نام خانوادگی</th>
                          <th className="p-1 border-r border-slate-400">کد پرسنلی</th>
                          <th className="p-1 border-r border-slate-400">سمت / تخصص</th>
                          <th className="p-1">امضای تایید آموزش و ابلاغ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeSelectedPermit.workCrew && activeSelectedPermit.workCrew.length > 0 ? (
                          activeSelectedPermit.workCrew.map((member, idx) => (
                            <tr key={member.id || idx} className="border-b border-slate-300">
                              <td className="p-1 border-r border-slate-300 font-mono">{idx + 1}</td>
                              <td className="p-1 border-r border-slate-300 font-bold">{member.fullName}</td>
                              <td className="p-1 border-r border-slate-300 font-mono">{member.personnelCode || '---'}</td>
                              <td className="p-1 border-r border-slate-300">{member.phone ? `تماس: ${member.phone}` : 'عضو تیم اجرایی'}</td>
                              <td className="p-1 text-emerald-700 font-bold">تایید و ابلاغ شد ✓</td>
                            </tr>
                          ))
                        ) : (
                          <tr className="border-b border-slate-300">
                            <td className="p-1 border-r border-slate-300 font-mono">۱</td>
                            <td className="p-1 border-r border-slate-300 font-bold">{activeSelectedPermit.requestedBy}</td>
                            <td className="p-1 border-r border-slate-300 font-mono">{activeSelectedPermit.supervisorPersonnelCode || 'DS-2041'}</td>
                            <td className="p-1 border-r border-slate-300">سرپرست گروه اجرایی</td>
                            <td className="p-1 text-emerald-700 font-bold">تایید و ابلاغ شد ✓</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Section 7: گردش‌کار و امضاهای دیجیتال ۳ مرحله‌ای */}
                <div className={`border mb-2.5 p-2.5 bg-white ${isColor ? 'border-slate-700' : 'border-black text-black'}`}>
                  <div className={`text-[11px] font-black border-b pb-1.5 mb-2 text-right ${
                    isColor ? 'text-slate-950 border-slate-300' : 'text-black border-black'
                  }`}>
                    ۷. تایید نهایی، تعهدات و امضاهای دیجیتال مسئولین مربوطه (گردش‌کار صدور):
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-center text-xs">
                    {/* Stage 1: Applicant */}
                    <div className={`border-r pr-2 flex flex-col justify-between h-28 ${
                      isColor ? 'border-slate-300 text-slate-900' : 'border-black text-black'
                    }`}>
                      <div>
                        <div className="font-black text-[10px] text-slate-800">مرحله ۱: واحد متقاضی</div>
                        <div className="font-bold mt-0.5 text-[11px]">{activeSelectedPermit.applicantSignedBy || activeSelectedPermit.requestedBy}</div>
                        <div className="text-[9px] text-slate-500 font-mono">کد: {activeSelectedPermit.supervisorPersonnelCode || 'DS-2041'}</div>
                      </div>
                      <div className={`my-1 border-t border-dashed pt-1 ${isColor ? 'border-slate-300' : 'border-black'}`}>
                        {(activeSelectedPermit.applicantSignature || activeSelectedPermit.productionSignature) ? (
                          <div className="flex flex-col items-center">
                            <img
                              src={activeSelectedPermit.applicantSignature || activeSelectedPermit.productionSignature}
                              alt="امضاء متقاضی"
                              className="h-8 object-contain"
                            />
                            <span className="text-[8px] font-mono font-bold text-slate-600">{formatJalali(activeSelectedPermit.applicantSignedAt)}</span>
                          </div>
                        ) : (
                          <span className="text-[9px] font-bold text-amber-700">در انتظار امضای متقاضی</span>
                        )}
                      </div>
                    </div>

                    {/* Stage 2: HSE Safety Approval */}
                    <div className={`border-r pr-2 flex flex-col justify-between h-28 ${
                      isColor ? 'border-slate-300 text-slate-900' : 'border-black text-black'
                    }`}>
                      <div>
                        <div className="font-black text-[10px] text-emerald-900">مرحله ۲: واحد ایمنی و بهداشت (HSE)</div>
                        <div className="font-bold mt-0.5 text-[11px]">{activeSelectedPermit.hseApprovedBy || 'کارشناس ایمنی HSE'}</div>
                        <div className="text-[9px] text-slate-500 font-mono">داخلی: ۳۵۱۴</div>
                      </div>
                      <div className={`my-1 border-t border-dashed pt-1 ${isColor ? 'border-slate-300' : 'border-black'}`}>
                        {activeSelectedPermit.hseSignature ? (
                          <div className="flex flex-col items-center">
                            <img
                              src={activeSelectedPermit.hseSignature}
                              alt="امضاء HSE"
                              className="h-8 object-contain"
                            />
                            <span className="text-[8px] font-mono font-bold text-emerald-800">{formatJalali(activeSelectedPermit.hseApprovedAt)}</span>
                          </div>
                        ) : (
                          <span className="text-[9px] font-bold text-amber-700">در انتظار بررسی HSE</span>
                        )}
                      </div>
                    </div>

                    {/* Stage 3: Plant Operations / Shift Foreman Approval */}
                    <div className={`flex flex-col justify-between h-28 ${isColor ? 'text-slate-900' : 'text-black'}`}>
                      <div>
                        <div className="font-black text-[10px] text-indigo-900">مرحله ۳: تایید نهایی و صدور مجوز شروع کار</div>
                        <div className="font-bold mt-0.5 text-[11px]">{activeSelectedPermit.issuedBy || 'مسئول شیفت / سرپرست بهره‌برداری'}</div>
                        <div className="text-[9px] text-slate-500 font-mono">واحد بهره‌برداری</div>
                      </div>
                      <div className={`my-1 border-t border-dashed pt-1 ${isColor ? 'border-slate-300' : 'border-black'}`}>
                        {activeSelectedPermit.foremanSignature ? (
                          <div className="flex flex-col items-center">
                            <img
                              src={activeSelectedPermit.foremanSignature}
                              alt="امضاء مدیر/بهره‌برداری"
                              className="h-8 object-contain"
                            />
                            <span className="text-[8px] font-mono font-bold text-indigo-800">{formatJalali(activeSelectedPermit.foremanSignedAt)}</span>
                          </div>
                        ) : (
                          <span className="text-[9px] font-bold text-amber-700">در انتظار تایید بهره‌برداری</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 8: اختتام، تحویل کار و ابطال */}
                <div className={`border bg-white ${isColor ? 'border-slate-700' : 'border-black text-black'}`}>
                  <div className={`p-1.5 font-bold border-b text-right text-[11px] flex justify-between items-center ${
                    isColor 
                      ? 'bg-slate-100 border-slate-700 text-slate-950' 
                      : 'bg-gray-200 text-black border-black'
                  }`}>
                    <span className="font-black">۸. وضعیت اختتام، نظافت محیط و تحویل کار (Permit Closure):</span>
                    <span className="font-bold text-[10px]">
                      {activeSelectedPermit.status === 'CLOSED' ? 'مجوز رسماً مختومه شده است ☒' : 'درحال اجرا / هنوز مختومه نشده ☐'}
                    </span>
                  </div>

                  <div className="p-2 grid grid-cols-4 gap-2 text-[10px] border-b border-slate-300 font-bold">
                    <div>علت اختتام: {activeSelectedPermit.closureReason || (activeSelectedPermit.status === 'CLOSED' ? 'اتمام موفقیت‌آمیز فعالیت' : '---')}</div>
                    <div>نظافت محیط کار: {activeSelectedPermit.closureHousekeepingChecked ? 'تایید ☒' : '---'}</div>
                    <div>جمع‌آوری ابزارآلات: {activeSelectedPermit.closureToolsRemoved ? 'تایید ☒' : '---'}</div>
                    <div>بازگشایی قفل LOTO: {activeSelectedPermit.closureLotoRemoved ? 'انجام شد ☒' : (activeSelectedPermit.loto?.required ? 'در دست اقدام' : 'عدم نیاز')}</div>
                  </div>

                  {activeSelectedPermit.closureNotes && (
                    <div className="p-1.5 border-b border-slate-300 text-[10px] bg-slate-50">
                      <strong>توضیحات و گزارش تحویل:</strong> {activeSelectedPermit.closureNotes}
                    </div>
                  )}

                  {/* Closure Signatures */}
                  <div className="p-2 grid grid-cols-3 gap-2 text-center text-[10px]">
                    <div className="border-r border-slate-300 pr-1">
                      <div className="font-bold text-slate-800">تحویل‌دهنده (سرپرست متقاضی)</div>
                      <div className="text-[9px] text-slate-600">{activeSelectedPermit.closureApplicantSignedBy || activeSelectedPermit.requestedBy}</div>
                      {activeSelectedPermit.closureApplicantSignature ? (
                        <img src={activeSelectedPermit.closureApplicantSignature} alt="امضا" className="h-6 mx-auto object-contain mt-1" />
                      ) : (
                        <div className="text-slate-400 font-bold mt-1">امضا در زمان اختتام</div>
                      )}
                    </div>

                    <div className="border-r border-slate-300 pr-1">
                      <div className="font-bold text-slate-800">تحویل‌گیرنده (مسئول شیفت)</div>
                      <div className="text-[9px] text-slate-600">{activeSelectedPermit.closureForemanSignedBy || activeSelectedPermit.issuedBy}</div>
                      {activeSelectedPermit.closureForemanSignature ? (
                        <img src={activeSelectedPermit.closureForemanSignature} alt="امضا" className="h-6 mx-auto object-contain mt-1" />
                      ) : (
                        <div className="text-slate-400 font-bold mt-1">امضا در زمان اختتام</div>
                      )}
                    </div>

                    <div>
                      <div className="font-bold text-slate-800">تایید نهایی و بایگانی (HSE)</div>
                      <div className="text-[9px] text-slate-600">{activeSelectedPermit.closureHseSignedBy || activeSelectedPermit.hseApprovedBy}</div>
                      {activeSelectedPermit.closureHseSignature ? (
                        <img src={activeSelectedPermit.closureHseSignature} alt="امضا" className="h-6 mx-auto object-contain mt-1" />
                      ) : (
                        <div className="text-slate-400 font-bold mt-1">امضا در زمان اختتام</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer Note */}
                <div className={`mt-2.5 text-[9px] text-center font-vazir border-t pt-1.5 ${
                  isColor ? 'text-slate-500 border-slate-300' : 'text-gray-500 border-gray-400'
                }`}>
                  نسخه رسمی کاغذی پرمیت - صادر شده توسط سامانه یکپارچه مدیریت مجوزهای انجام کار (PTW) گروه صنعتی دانیال استیل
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
