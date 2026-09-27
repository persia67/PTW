import React, { useState, useRef } from 'react';
import { Permit } from '../types';
import { X, Printer, Download, CheckCircle, ShieldCheck, Filter, FileText, Eye, Palette } from 'lucide-react';
import { formatJalali } from '../utils/dateUtils';
import { exportElementToPdf } from '../utils/pdfExport';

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
  const [statusFilter, setStatusFilter] = useState<'APPROVED_ONLY' | 'ACTIVE' | 'CLOSED' | 'ALL'>('APPROVED_ONLY');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPermitId, setSelectedPermitId] = useState<string | null>(null);
  const [colorMode, setColorMode] = useState<'COLOR' | 'BW'>('COLOR');
  const [isExporting, setIsExporting] = useState(false);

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
    setIsExporting(true);
    try {
      await exportElementToPdf(printAreaRef.current, {
        fileName: `HSE-Approved-Permit-${activeSelectedPermit?.id || 'doc'}-${colorMode}.pdf`,
        scale: 2.5
      });
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('خطا در دانلود خودکار PDF. لطفاً از دکمه "چاپ نسخه A4" در مرورگر استفاده فرمایید.');
    } finally {
      setIsExporting(false);
    }
  };

  const isColor = colorMode === 'COLOR';

  const theme = isColor
    ? {
        borderMain: '#0f172a',
        borderSub: '#cbd5e1',
        headerRedBg: '#dc2626',
        headerRedText: '#ffffff',
        headerYellowText: '#fef08a',
        bannerHseBg: 'rgba(255,255,255,0.2)',
        secBg: '#1e293b',
        secText: '#ffffff',
        tableRowBg: '#f8fafc',
        metaRowBg: '#fefce8',
        boxBg: '#ffffff',
        textColor: '#0f172a',
        badgeSuccessBg: '#ecfdf5',
        badgeSuccessText: '#065f46',
        cardHazardBg: '#fff1f2',
        cardHazardText: '#881337',
        cardPpeBg: '#f0f9ff',
        cardPpeText: '#075985'
      }
    : {
        borderMain: '#000000',
        borderSub: '#000000',
        headerRedBg: '#f1f5f9',
        headerRedText: '#000000',
        headerYellowText: '#000000',
        bannerHseBg: '#e2e8f0',
        secBg: '#e2e8f0',
        secText: '#000000',
        tableRowBg: '#ffffff',
        metaRowBg: '#ffffff',
        boxBg: '#ffffff',
        textColor: '#000000',
        badgeSuccessBg: '#f1f5f9',
        badgeSuccessText: '#000000',
        cardHazardBg: '#ffffff',
        cardHazardText: '#000000',
        cardPpeBg: '#ffffff',
        cardPpeText: '#000000'
      };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 dir-rtl animate-in fade-in duration-200">
      <div className="bg-[#141417] border border-white/20 rounded-xl w-full max-w-6xl max-h-[95vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-4 bg-[#1a1a20] border-b border-white/10 flex items-center justify-between shrink-0 print:hidden">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/20 border border-emerald-500/40 rounded text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-vazir flex items-center gap-2">
                <span>چاپ و خروجی PDF پرمیتهای تایید شده (فیت برگه A4)</span>
                <span className="text-[0.65rem] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-mono font-bold">
                  A4 FIT
                </span>
              </h2>
              <p className="text-xs text-white/60 font-vazir mt-0.5">
                تولید سند فیزیکی با ابعاد متناسب، خوانایی بالا و چک‌لیست امضاها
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
          
          {/* Right Panel: Permit Selector List */}
          <div className="lg:col-span-4 border-l border-white/10 p-4 flex flex-col gap-3 bg-[#0c0c0e] overflow-y-auto print:hidden">
            <div className="text-xs font-bold text-white/70 flex items-center justify-between font-vazir">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <Filter className="w-4 h-4" /> انتخاب پرمیت:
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
                بایگانی شده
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

          {/* Left Panel: Preview & Actions */}
          <div className="lg:col-span-8 p-4 sm:p-6 bg-[#18181c] flex flex-col overflow-y-auto print:p-0 print:bg-white print:overflow-visible">
            
            {/* Action Controls */}
            {activeSelectedPermit && (
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4 p-3 bg-[#141417] border border-white/10 rounded-lg print:hidden shrink-0">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold text-white font-vazir">
                      پرمیت: <span className="text-[#ff4d00] font-mono">{activeSelectedPermit.id}</span>
                    </span>
                  </div>

                  {/* Color Mode Selector Toggle */}
                  <div className="flex items-center bg-black/60 p-0.5 rounded-lg border border-white/15">
                    <button
                      type="button"
                      onClick={() => setColorMode('COLOR')}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-[0.72rem] font-bold font-vazir transition-all cursor-pointer ${
                        isColor
                          ? 'bg-gradient-to-r from-red-600 to-amber-600 text-white shadow'
                          : 'text-white/60 hover:text-white'
                      }`}
                    >
                      <Palette className="w-3.5 h-3.5" />
                      <span>چاپ تمام‌رنگی شکیل</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setColorMode('BW')}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-[0.72rem] font-bold font-vazir transition-all cursor-pointer ${
                        !isColor
                          ? 'bg-white/20 text-white shadow'
                          : 'text-white/60 hover:text-white'
                      }`}
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>سیاه‌وسفید صنعتی</span>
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
                      <span>مشاهده جزئیات</span>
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
                    className="bg-[#ff4d00] hover:bg-[#ff661a] text-black px-4 py-1.5 text-xs font-black rounded flex items-center gap-1.5 cursor-pointer shadow-lg transition-all"
                  >
                    <Printer className="w-4 h-4" />
                    <span>چاپ نسخه کاغذی (A4)</span>
                  </button>
                </div>
              </div>
            )}

            {/* Formal Printable Document Layout - Upscaled for perfect A4 fit */}
            {activeSelectedPermit ? (
              <div
                ref={printAreaRef}
                className="printable-area font-vazir text-[10px] leading-snug select-text"
                style={{
                  backgroundColor: '#ffffff',
                  color: theme.textColor,
                  width: '100%',
                  maxWidth: '210mm',
                  minHeight: '292mm',
                  padding: '16px 20px',
                  margin: '0 auto',
                  boxSizing: 'border-box',
                  border: `2px solid ${theme.borderMain}`,
                  direction: 'rtl'
                }}
              >
                {/* 1. Header Table */}
                <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '5px' }}>
                  <tbody>
                    <tr>
                      <td
                        style={{
                          width: '28%',
                          padding: '6px 8px',
                          backgroundColor: theme.headerRedBg,
                          color: theme.headerRedText,
                          borderLeft: `2px solid ${theme.borderMain}`,
                          textAlign: 'center',
                          verticalAlign: 'middle',
                          fontWeight: 'bold',
                          fontSize: '10px'
                        }}
                      >
                        <div style={{ color: theme.headerYellowText, fontWeight: 'bold' }}>آتش‌نشانی: ۱۲۵ | اورژانس: ۱۱۵</div>
                        <div style={{ fontSize: '10px', marginTop: '3px', fontWeight: 'bold' }}>
                          داخلی ایمنی و بهداشت (HSE): <span style={{ color: theme.headerYellowText }}>۳۵۱۴</span>
                        </div>
                      </td>
                      <td
                        style={{
                          width: '46%',
                          padding: '6px 8px',
                          borderLeft: `2px solid ${theme.borderMain}`,
                          textAlign: 'center',
                          verticalAlign: 'middle',
                          backgroundColor: '#ffffff'
                        }}
                      >
                        <div style={{ fontSize: '14px', fontWeight: '900', color: '#000000' }}>شرکت گروه صنعتی دانیال استیل</div>
                        <div style={{ fontSize: '12px', fontWeight: 'bold', color: isColor ? '#1e3a8a' : '#000000', marginTop: '3px' }}>
                          فرم رسمی مجوز انجام کار (PTW) - نسخه واحد HSE
                        </div>
                      </td>
                      <td
                        style={{
                          width: '26%',
                          padding: '6px 8px',
                          textAlign: 'center',
                          verticalAlign: 'middle',
                          backgroundColor: theme.badgeSuccessBg,
                          color: theme.badgeSuccessText,
                          fontWeight: 'bold',
                          fontSize: '10.5px'
                        }}
                      >
                        تاییدیه ایمنی HSE ✅
                      </td>
                    </tr>
                    <tr style={{ borderTop: `1px solid ${theme.borderSub}`, backgroundColor: theme.metaRowBg, fontSize: '9.5px', textAlign: 'center' }}>
                      <td style={{ padding: '4px 8px', borderLeft: `1px solid ${theme.borderSub}`, textAlign: 'right' }}>
                        کد فرم: <span style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{activeSelectedPermit.formCode || 'F-HS-04-00'}</span>
                      </td>
                      <td style={{ padding: '4px 8px', borderLeft: `1px solid ${theme.borderSub}` }}>
                        شماره پرمیت: <strong style={{ color: isColor ? '#dc2626' : '#000000', fontFamily: 'monospace' }}>{activeSelectedPermit.id}</strong> | سریال: <span style={{ fontFamily: 'monospace' }}>{activeSelectedPermit.serialNumber || 'DS-9001'}</span>
                      </td>
                      <td style={{ padding: '4px 8px', fontWeight: 'bold' }}>
                        وضعیت: <span style={{ color: isColor ? '#047857' : '#000000' }}>{activeSelectedPermit.status}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* 2. General Information Table */}
                <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '5px' }}>
                  <tbody>
                    <tr>
                      <td
                        colSpan={4}
                        style={{
                          backgroundColor: theme.secBg,
                          color: theme.secText,
                          padding: '3.5px 8px',
                          fontWeight: 'bold',
                          fontSize: '10.5px'
                        }}
                      >
                        <div style={{ display: 'table', width: '100%' }}>
                          <div style={{ display: 'table-cell', textAlign: 'right' }}>
                            ❶ اطلاعات عمومی فعالیت و تجهیز:
                          </div>
                          <div style={{ display: 'table-cell', textAlign: 'left', fontSize: '9px' }}>
                            سابقه حادثه قبلی: {activeSelectedPermit.hasIncidentHistory ? 'بله ☒' : 'خیر ☐'}
                          </div>
                        </div>
                      </td>
                    </tr>
                    <tr style={{ backgroundColor: theme.tableRowBg, fontSize: '9px', fontWeight: 'bold', textAlign: 'center', borderBottom: `1px solid ${theme.borderSub}` }}>
                      <td style={{ width: '25%', padding: '4px', borderLeft: `1px solid ${theme.borderSub}` }}>ناحیه: {activeSelectedPermit.area || 'تولید اصلی'}</td>
                      <td style={{ width: '25%', padding: '4px', borderLeft: `1px solid ${theme.borderSub}` }}>واحد: {activeSelectedPermit.unit || activeSelectedPermit.location}</td>
                      <td style={{ width: '25%', padding: '4px', borderLeft: `1px solid ${theme.borderSub}` }}>قسمت: {activeSelectedPermit.section || 'خط نورد/پرس'}</td>
                      <td style={{ width: '25%', padding: '4px' }}>تجهیز: {activeSelectedPermit.equipmentCode || 'EQ-4001'}</td>
                    </tr>
                    <tr style={{ backgroundColor: '#ffffff', fontSize: '9.5px', borderBottom: `1px solid ${theme.borderSub}` }}>
                      <td colSpan={4} style={{ padding: '5px 8px', textAlign: 'right' }}>
                        <strong style={{ color: isColor ? '#1e3a8a' : '#000000' }}>عنوان کار:</strong> {activeSelectedPermit.title}
                        <div style={{ marginTop: '3px' }}>
                          <strong style={{ color: isColor ? '#1e3a8a' : '#000000' }}>شرح دقیق فعالیت:</strong> {activeSelectedPermit.description}
                        </div>
                      </td>
                    </tr>
                    <tr style={{ backgroundColor: theme.tableRowBg, fontSize: '9px' }}>
                      <td colSpan={2} style={{ padding: '4px 8px', borderLeft: `1px solid ${theme.borderSub}`, textAlign: 'right' }}>
                        <strong>واحد / شرکت متقاضی:</strong> {activeSelectedPermit.companyName || activeSelectedPermit.requestedBy}
                      </td>
                      <td colSpan={2} style={{ padding: '4px 8px', textAlign: 'right' }}>
                        <strong>سرپرست کار:</strong> {activeSelectedPermit.requestedBy}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* 3. Validity & Time Schedule */}
                <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '5px' }}>
                  <tbody>
                    <tr>
                      <td
                        colSpan={3}
                        style={{
                          backgroundColor: theme.secBg,
                          color: theme.secText,
                          padding: '3.5px 8px',
                          fontWeight: 'bold',
                          fontSize: '10.5px',
                          textAlign: 'right'
                        }}
                      >
                        ❷ اعتبار و زمان‌بندی مجوز (تقویم رسمی):
                      </td>
                    </tr>
                    <tr style={{ backgroundColor: isColor ? '#ecfdf5' : '#ffffff', fontSize: '9.5px', fontWeight: 'bold', textAlign: 'center' }}>
                      <td style={{ width: '33.3%', padding: '5px 8px', borderLeft: `1px solid ${theme.borderSub}` }}>
                        تاریخ ایجاد: {formatJalali(activeSelectedPermit.createdAt)}
                      </td>
                      <td style={{ width: '33.3%', padding: '5px 8px', borderLeft: `1px solid ${theme.borderSub}` }}>
                        از ساعت: {formatJalali(activeSelectedPermit.startTime)}
                      </td>
                      <td style={{ width: '33.4%', padding: '5px 8px' }}>
                        تا ساعت: {formatJalali(activeSelectedPermit.endTime)}
                        {activeSelectedPermit.extendedUntil && (
                          <span style={{ color: isColor ? '#dc2626' : '#000000', marginRight: '4px' }}>(تمدید: {formatJalali(activeSelectedPermit.extendedUntil)})</span>
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* 4. Hazards and PPE Table */}
                <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '5px' }}>
                  <tbody>
                    <tr>
                      <td
                        colSpan={2}
                        style={{
                          backgroundColor: theme.secBg,
                          color: theme.secText,
                          padding: '3.5px 8px',
                          fontWeight: 'bold',
                          fontSize: '10.5px',
                          textAlign: 'right'
                        }}
                      >
                        ❸ چک‌لیست مخاطرات شناسایی شده و تجهیزات حفاظت فردی (PPE):
                      </td>
                    </tr>
                    <tr>
                      {/* Hazards */}
                      <td
                        style={{
                          width: '50%',
                          padding: '6px 8px',
                          borderLeft: `2px solid ${theme.borderMain}`,
                          backgroundColor: theme.cardHazardBg,
                          color: theme.cardHazardText,
                          verticalAlign: 'top',
                          fontSize: '9px'
                        }}
                      >
                        <div style={{ fontWeight: 'bold', marginBottom: '3px', fontSize: '9.5px', color: isColor ? '#9a3412' : '#000000' }}>
                          ⚠️ خطرات شناسایی شده فعالیت:
                        </div>
                        <div style={{ lineHeight: '1.5', fontWeight: 'bold' }}>
                          {activeSelectedPermit.hazards && activeSelectedPermit.hazards.length > 0 ? (
                            activeSelectedPermit.hazards.map((h, i) => (
                              <span key={i} style={{ display: 'inline-block', marginLeft: '8px' }}>
                                ✓ {h}
                              </span>
                            ))
                          ) : (
                            <span>مخاطره ویژه‌ای ثبت نشده است.</span>
                          )}
                        </div>
                      </td>

                      {/* PPE */}
                      <td
                        style={{
                          width: '50%',
                          padding: '6px 8px',
                          backgroundColor: theme.cardPpeBg,
                          color: theme.cardPpeText,
                          verticalAlign: 'top',
                          fontSize: '9px'
                        }}
                      >
                        <div style={{ fontWeight: 'bold', marginBottom: '3px', fontSize: '9.5px', color: isColor ? '#0369a1' : '#000000' }}>
                          🛡️ تجهیزات حفاظت فردی الزامی (PPE):
                        </div>
                        <div style={{ lineHeight: '1.5', fontWeight: 'bold' }}>
                          {activeSelectedPermit.ppe && activeSelectedPermit.ppe.length > 0 ? (
                            activeSelectedPermit.ppe.map((p, i) => (
                              <span key={i} style={{ display: 'inline-block', marginLeft: '8px' }}>
                                ✓ {p}
                              </span>
                            ))
                          ) : (
                            <span>تجهیزات عمومی سایت</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* 5. LOTO Table */}
                <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '5px' }}>
                  <tbody>
                    <tr>
                      <td
                        style={{
                          backgroundColor: theme.secBg,
                          color: theme.secText,
                          padding: '3.5px 8px',
                          fontWeight: 'bold',
                          fontSize: '10.5px'
                        }}
                      >
                        <div style={{ display: 'table', width: '100%' }}>
                          <div style={{ display: 'table-cell', textAlign: 'right' }}>
                            ❹ ایزولاسیون و قفل‌های ایمنی (LOTO):
                          </div>
                          <div style={{ display: 'table-cell', textAlign: 'left', fontSize: '9px' }}>
                            {activeSelectedPermit.loto?.required ? 'نیازمند LOTO ☑' : 'بدون نیاز به LOTO ☐'}
                          </div>
                        </div>
                      </td>
                    </tr>
                    {activeSelectedPermit.loto?.required && (
                      <tr style={{ backgroundColor: isColor ? '#fff1f2' : '#ffffff', fontSize: '9px', textAlign: 'center', fontWeight: 'bold' }}>
                        <td style={{ padding: '4px 8px' }}>
                          تجهیز: {activeSelectedPermit.loto.equipment} &nbsp;|&nbsp; شماره قفل: {activeSelectedPermit.loto.lockNumber} &nbsp;|&nbsp; وضعیت: {activeSelectedPermit.loto.status}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                {/* 6. Multi-Stage Digital Signatures Table */}
                <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '5px' }}>
                  <tbody>
                    <tr>
                      <td
                        colSpan={3}
                        style={{
                          backgroundColor: theme.secBg,
                          color: theme.secText,
                          padding: '3.5px 8px',
                          fontWeight: 'bold',
                          fontSize: '10.5px',
                          textAlign: 'right'
                        }}
                      >
                        ❺ تایید نهایی، تعهدات و امضاهای دیجیتال مسئولین مربوطه:
                      </td>
                    </tr>
                    <tr style={{ backgroundColor: '#ffffff' }}>
                      {/* Stage 1: Applicant */}
                      <td
                        style={{
                          width: '33.3%',
                          padding: '6px',
                          borderLeft: `1px solid ${theme.borderSub}`,
                          verticalAlign: 'top',
                          textAlign: 'center'
                        }}
                      >
                        <div style={{ fontWeight: 'bold', fontSize: '9.5px', color: isColor ? '#e11d48' : '#000000' }}>
                          مرحله ۱: درخواست واحد متقاضی
                        </div>
                        <div style={{ fontSize: '9px', fontWeight: 'bold', marginTop: '3px' }}>
                          {activeSelectedPermit.applicantSignedBy || activeSelectedPermit.requestedBy}
                        </div>
                        <div style={{ borderTop: `1px dashed ${theme.borderSub}`, marginTop: '5px', paddingTop: '3px', minHeight: '44px' }}>
                          {(activeSelectedPermit.applicantSignature || activeSelectedPermit.productionSignature) ? (
                            <div>
                              <img
                                src={activeSelectedPermit.applicantSignature || activeSelectedPermit.productionSignature}
                                alt="امضاء متقاضی"
                                style={{ maxHeight: '34px', margin: '0 auto', display: 'block' }}
                              />
                              <div style={{ fontSize: '7.5px', fontFamily: 'monospace', color: '#64748b', marginTop: '2px' }}>
                                {formatJalali(activeSelectedPermit.applicantSignedAt)}
                              </div>
                            </div>
                          ) : (
                            <span style={{ fontSize: '8.5px', color: '#94a3b8' }}>امضا نشده</span>
                          )}
                        </div>
                      </td>

                      {/* HSE Clearance */}
                      <td
                        style={{
                          width: '33.3%',
                          padding: '6px',
                          borderLeft: `1px solid ${theme.borderSub}`,
                          verticalAlign: 'top',
                          textAlign: 'center'
                        }}
                      >
                        <div style={{ fontWeight: 'bold', fontSize: '9.5px', color: isColor ? '#059669' : '#000000' }}>
                          نظریه ایمنی و HSE (اعلام بلامانع بودن)
                        </div>
                        <div style={{ fontSize: '9px', fontWeight: 'bold', marginTop: '3px' }}>
                          {activeSelectedPermit.hseApprovedBy || 'کارشناس ایمنی HSE'}
                        </div>
                        <div style={{ borderTop: `1px dashed ${theme.borderSub}`, marginTop: '5px', paddingTop: '3px', minHeight: '44px' }}>
                          {activeSelectedPermit.hseSignature ? (
                            <div>
                              <img
                                src={activeSelectedPermit.hseSignature}
                                alt="امضاء HSE"
                                style={{ maxHeight: '34px', margin: '0 auto', display: 'block' }}
                              />
                              <div style={{ fontSize: '7.5px', fontFamily: 'monospace', color: isColor ? '#047857' : '#000000', marginTop: '2px' }}>
                                {formatJalali(activeSelectedPermit.hseApprovedAt)}
                              </div>
                            </div>
                          ) : (
                            <span style={{ fontSize: '8.5px', color: '#94a3b8' }}>امضا نشده</span>
                          )}
                        </div>
                      </td>

                      {/* Stage 2 / Final Approval */}
                      <td
                        style={{
                          width: '33.4%',
                          padding: '6px',
                          verticalAlign: 'top',
                          textAlign: 'center'
                        }}
                      >
                        <div style={{ fontWeight: 'bold', fontSize: '9.5px', color: isColor ? '#2563eb' : '#000000' }}>
                          مرحله ۲: تایید نهایی و شروع کار
                        </div>
                        <div style={{ fontSize: '9px', fontWeight: 'bold', marginTop: '3px' }}>
                          {activeSelectedPermit.issuedBy || 'سرپرست بهره‌برداری / مدیر کارخانه'}
                        </div>
                        <div style={{ borderTop: `1px dashed ${theme.borderSub}`, marginTop: '5px', paddingTop: '3px', minHeight: '44px' }}>
                          {activeSelectedPermit.foremanSignature ? (
                            <div>
                              <img
                                src={activeSelectedPermit.foremanSignature}
                                alt="امضاء مدیر"
                                style={{ maxHeight: '34px', margin: '0 auto', display: 'block' }}
                              />
                              <div style={{ fontSize: '7.5px', fontFamily: 'monospace', color: isColor ? '#2563eb' : '#000000', marginTop: '2px' }}>
                                {formatJalali(activeSelectedPermit.foremanSignedAt)}
                              </div>
                            </div>
                          ) : (
                            <span style={{ fontSize: '8.5px', color: '#94a3b8' }}>امضا نشده</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Footer note */}
                <div style={{ marginTop: '5px', textAlign: 'center', fontSize: '9px', color: '#64748b' }}>
                  سامانه مدیریت یکپارچه مجوزهای انجام کار (PTW & LOTO) - شرکت گروه صنعتی دانیال استیل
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
