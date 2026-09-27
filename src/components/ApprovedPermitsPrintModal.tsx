import React, { useState, useRef } from 'react';
import { Permit } from '../types';
import { X, Printer, Download, CheckCircle, ShieldCheck, Filter, FileText, Eye, Palette } from 'lucide-react';
import { formatJalali } from '../utils/dateUtils';
import { exportElementToPdf } from '../utils/pdfExport';
import { printElement } from '../utils/printHelper';
import UnifiedPermitDocument from './UnifiedPermitDocument';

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
    if (printAreaRef.current) {
      printElement(printAreaRef.current, `مجوز کار تایید شده - ${activeSelectedPermit?.id || 'PTW'}`);
    } else {
      window.print();
    }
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
                قالب کاملاً متحد با فرم رسمی دانیال استیل، چاپ تمیز و فیت ۱ صفحه‌ای A4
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

            {/* Formal Printable Document Layout - 100% Unified with BlankPermit */}
            {activeSelectedPermit ? (
              <div ref={printAreaRef} className="w-full flex justify-center">
                <UnifiedPermitDocument
                  permit={activeSelectedPermit}
                  isBlank={false}
                  colorMode={colorMode}
                />
              </div>
            ) : (
              <div className="p-12 text-center text-white/50 font-vazir">
                لطفاً یک پرمیت را از لیست سمت راست انتخاب نمایید.
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
