import React, { useRef, useState } from 'react';
import { X, Printer, Download, FileText, Palette } from 'lucide-react';
import { exportElementToPdf } from '../utils/pdfExport';
import { printElement } from '../utils/printHelper';
import UnifiedPermitDocument from './UnifiedPermitDocument';

interface BlankPermitPrintModalProps {
  onClose: () => void;
}

export default function BlankPermitPrintModal({ onClose }: BlankPermitPrintModalProps) {
  const printAreaRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [blankFormCode, setBlankFormCode] = useState('F-HS-04-00');
  const [colorMode, setColorMode] = useState<'COLOR' | 'BW'>('COLOR');

  const handlePrint = () => {
    if (printAreaRef.current) {
      printElement(printAreaRef.current, `فرم خام مجوز انجام کار - ${blankFormCode}`);
    } else {
      window.print();
    }
  };

  const handleDownloadPDF = async () => {
    if (!printAreaRef.current) return;
    setIsExporting(true);
    try {
      await exportElementToPdf(printAreaRef.current, {
        fileName: `DanialSteel-Blank-PTW-Form-${blankFormCode}-${colorMode}.pdf`,
        scale: 2.5
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('خطا در ایجاد خودکار PDF. لطفاً از گزینه "چاپ نسخه A4" در مرورگر استفاده کرده و مقصد را Save as PDF قرار دهید.');
    } finally {
      setIsExporting(false);
    }
  };

  const isColor = colorMode === 'COLOR';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 dir-rtl animate-in fade-in duration-200">
      <div className="bg-[#141417] border border-white/20 rounded-xl w-full max-w-5xl max-h-[95vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-3.5 sm:p-4 bg-[#1a1a20] border-b border-white/10 flex items-center justify-between shrink-0 print:hidden">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#ff4d00]/15 border border-[#ff4d00]/40 rounded-lg text-[#ff4d00]">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-black text-white font-vazir">
                  فرم رسمی مجوز انجام کار (PTW & LOTO) - چاپ استاندارد A4 (فیت کامل)
                </h2>
                <span className="bg-[#ff4d00] text-black text-[0.65rem] font-mono px-2 py-0.5 rounded font-black">
                  A4 FULL FIT
                </span>
              </div>
              <p className="text-[0.7rem] text-white/60 font-vazir mt-0.5">
                فونت‌های استاندارد فارسی، نشان رسمی شرکت دانیال استیل و فیت ۱ صفحه‌ای A4
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-white/10 text-white/70 hover:text-white rounded-lg transition-colors cursor-pointer"
              title="بستن پنجره"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toolbar & Action Bar */}
        <div className="p-3 bg-[#0e0e11] border-b border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0 print:hidden text-xs">
          <div className="flex flex-wrap items-center gap-3 text-white/80">
            {/* Color Mode Selector */}
            <div className="flex items-center bg-black/60 p-0.5 rounded-lg border border-white/15">
              <button
                type="button"
                onClick={() => setColorMode('COLOR')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-[0.72rem] font-bold font-vazir transition-all cursor-pointer ${
                  colorMode === 'COLOR'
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
                  colorMode === 'BW'
                    ? 'bg-white/20 text-white shadow'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <Printer className="w-3.5 h-3.5" />
                <span>سیاه‌وسفید صنعتی (اکونومی)</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[0.7rem] text-white/50 font-vazir">کد فرم:</span>
              <input
                type="text"
                value={blankFormCode}
                onChange={(e) => setBlankFormCode(e.target.value)}
                className="bg-black/50 border border-white/20 text-white px-2 py-1 rounded text-xs font-mono w-24 text-center outline-none focus:border-[#ff4d00]"
                placeholder="F-HS-04-00"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded flex items-center gap-1.5 cursor-pointer shadow-md transition-all active:scale-95"
              title="چاپ فوری برگه A4 با چاپگر مرورگر"
            >
              <Printer className="w-4 h-4" />
              <span>چاپ نسخه A4 (مرورگر)</span>
            </button>

            <button
              onClick={handleDownloadPDF}
              disabled={isExporting}
              className="px-3.5 py-1.5 bg-[#ff4d00] hover:bg-[#ff661a] text-black font-black rounded flex items-center gap-1.5 cursor-pointer shadow-md transition-all active:scale-95 disabled:opacity-50"
              title="دریافت مستقیم فایل PDF"
            >
              <Download className="w-4 h-4" />
              <span>{isExporting ? 'درحال ساخت PDF...' : isColor ? 'دانلود PDF رنگی' : 'دانلود PDF سیاه‌وسفید'}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Preview Area */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 bg-[#1a1a20] flex justify-center print:p-0 print:bg-white print:overflow-visible">
          <div ref={printAreaRef} className="w-full flex justify-center">
            <UnifiedPermitDocument
              isBlank={true}
              colorMode={colorMode}
              formCode={blankFormCode}
            />
          </div>
        </div>

      </div>
    </div>
  );
}
