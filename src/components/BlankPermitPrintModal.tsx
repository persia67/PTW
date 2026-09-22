import React, { useRef, useState } from 'react';
import { X, Printer, Download, FileText, CheckCircle2, ShieldAlert, PhoneCall, Sparkles, HelpCircle, Layers, Eye, Palette } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas-pro';

interface BlankPermitPrintModalProps {
  onClose: () => void;
}

export default function BlankPermitPrintModal({ onClose }: BlankPermitPrintModalProps) {
  const printAreaRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [includeGuidelines, setIncludeGuidelines] = useState(false);
  const [blankFormCode, setBlankFormCode] = useState('F-HS-04-00');
  const [colorMode, setColorMode] = useState<'COLOR' | 'BW'>('COLOR');

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (!printAreaRef.current) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(printAreaRef.current, {
        scale: 2.5, // High resolution for crisp A4 print
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        onclone: (clonedDoc) => {
          // Replace modern CSS color spaces if any
          const styleElements = clonedDoc.querySelectorAll('style');
          styleElements.forEach((style) => {
            if (style.textContent) {
              style.textContent = style.textContent
                .replace(/oklch\([^)]+\)/gi, '#1e293b')
                .replace(/oklab\([^)]+\)/gi, '#1e293b');
            }
          });
          const allElements = clonedDoc.querySelectorAll('*');
          allElements.forEach((el) => {
            const htmlEl = el as HTMLElement;
            if (htmlEl.style) {
              const cssText = htmlEl.style.cssText;
              if (cssText) {
                htmlEl.style.cssText = cssText
                  .replace(/oklch\([^)]+\)/gi, '#1e293b')
                  .replace(/oklab\([^)]+\)/gi, '#1e293b');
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
      pdf.save(`DanialSteel-Blank-PTW-Form-${blankFormCode}-${colorMode}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('خطا در خروجی خودکار PDF. لطفاً از گزینه "چاپ نسخه A4" در مرورگر استفاده کرده و مقصد را Save as PDF قرار دهید.');
    } finally {
      setIsExporting(false);
    }
  };

  const isColor = colorMode === 'COLOR';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 dir-rtl animate-in fade-in duration-200">
      <div className="bg-[#141417] border border-white/20 rounded-xl w-full max-w-5xl max-h-[94vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-3.5 sm:p-4 bg-[#1a1a20] border-b border-white/10 flex items-center justify-between shrink-0 print:hidden">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#ff4d00]/15 border border-[#ff4d00]/40 rounded-lg text-[#ff4d00]">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-black text-white font-vazir">
                  فرم رسمی مجوز انجام کار (PTW & LOTO) - چاپ رنگی و استاندارد A4
                </h2>
                <span className="bg-[#ff4d00] text-black text-[0.65rem] font-mono px-2 py-0.5 rounded font-black">
                  A4 COLOR READY
                </span>
              </div>
              <p className="text-[0.7rem] text-white/60 font-vazir mt-0.5">
                طراحی شده ویژه پرینترهای رنگی با تفکیک بصری زون‌ها، علائم هشدار و کادربندی‌های حرفه‌ای صنعتی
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
                <span>چاپ تمام‌رنگی شکیل (پیش‌فرض)</span>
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
                <span>سیاه‌وسفید اکونومی</span>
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

            <label className="flex items-center gap-1.5 cursor-pointer select-none text-[0.7rem] text-white/70 hover:text-white">
              <input
                type="checkbox"
                checked={includeGuidelines}
                onChange={(e) => setIncludeGuidelines(e.target.checked)}
                className="accent-[#ff4d00] cursor-pointer rounded"
              />
              <span>راهنمای ایمنی زیر فرم</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded flex items-center gap-1.5 cursor-pointer shadow-md transition-all active:scale-95"
              title="چاپ فوری برگه A4 با چاپگر"
            >
              <Printer className="w-4 h-4" />
              <span>چاپ نسخه A4</span>
            </button>

            <button
              onClick={handleDownloadPDF}
              disabled={isExporting}
              className="px-3.5 py-1.5 bg-[#ff4d00] hover:bg-[#ff661a] text-black font-black rounded flex items-center gap-1.5 cursor-pointer shadow-md transition-all active:scale-95 disabled:opacity-50"
              title="دریافت فایل PDF با وضوح بالا"
            >
              <Download className="w-4 h-4" />
              <span>{isExporting ? 'آماده‌سازی...' : 'دانلود PDF رنگی'}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Preview Area */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 bg-[#1a1a20] flex justify-center print:p-0 print:bg-white print:overflow-visible">
          
          {/* Printable A4 Container */}
          <div
            ref={printAreaRef}
            className={`printable-area ${!isColor ? 'print-high-contrast' : ''} bg-white text-slate-950 font-vazir text-[9.5px] leading-tight border-2 border-slate-900 w-full max-w-[210mm] min-h-[297mm] p-4 sm:p-6 mx-auto shadow-2xl print:shadow-none print:border-none print:p-1.5 print:m-0 box-border select-text`}
            style={{ minHeight: '290mm' }}
          >
            {/* Top Official Header Table */}
            <table className="w-full border-2 border-slate-900 text-center mb-2 border-collapse bg-white">
              <tbody>
                <tr className="border-b-2 border-slate-900">
                  {/* Emergency Numbers Banner - Clean, high contrast, no dark block */}
                  <td className={`w-[28%] p-2 ${isColor ? 'bg-red-50/90 text-red-950 border-red-700' : 'bg-gray-50 text-black border-black'} border-r-2 border-slate-900 leading-normal text-right`}>
                    <div className="flex items-center justify-between border-b border-red-200 pb-1 mb-1">
                      <span className="font-black text-[10px] text-red-700 flex items-center gap-1">
                        <span>🚨</span>
                        <span>شماره‌های اضطراری کارخانه:</span>
                      </span>
                    </div>
                    <div className="text-[10px] font-mono font-black flex justify-between items-center text-slate-950 py-0.5">
                      <span>آتش‌نشانی: <strong className="text-red-700 text-[11px]">۱۲۵</strong></span>
                      <span className="text-slate-400">|</span>
                      <span>اورژانس: <strong className="text-red-700 text-[11px]">۱۱۵</strong></span>
                    </div>
                    <div className="text-[9.5px] font-black mt-1 bg-red-100/80 border border-red-300 text-red-950 rounded px-1.5 py-0.5 flex justify-between items-center">
                      <span>داخلی ایمنی (HSE):</span>
                      <strong className="font-mono text-[11px] text-red-900">۳۵۱۴</strong>
                    </div>
                  </td>

                  {/* Company & Title Header */}
                  <td className="w-[46%] p-2 border-r-2 border-slate-900 bg-white">
                    <div className="text-sm font-black text-slate-950">شرکت گروه صنعتی دانیال استیل</div>
                    <div className={`text-[12px] font-black mt-0.5 ${isColor ? 'text-slate-900' : 'text-black'}`}>
                      فرم رسمی مجوز انجام کار (Permit To Work - PTW)
                    </div>
                    <div className="flex items-center justify-center gap-1.5 mt-1">
                      <span className={`text-[9px] font-black ${isColor ? 'bg-blue-50 text-blue-900 px-2 py-0.5 rounded border border-blue-300' : 'text-black font-bold'}`}>
                        واحد بهداشت، ایمنی و محیط زیست (HSE)
                      </span>
                      <span className={`text-[8.5px] font-bold ${isColor ? 'text-emerald-800' : 'text-black'}`}>
                        • فرمت استاندارد A4
                      </span>
                    </div>
                  </td>

                  {/* Doc Code & Revision */}
                  <td className={`w-[26%] p-2 ${isColor ? 'bg-slate-50 text-slate-900' : 'bg-gray-50 text-black'} border-slate-900 font-bold text-[9.5px] text-right`}>
                    <div className="font-mono text-[10px] font-black text-slate-950 flex justify-between">
                      <span>کد سند:</span>
                      <span className="underline font-mono">{blankFormCode}</span>
                    </div>
                    <div className="text-[9px] mt-1 font-mono font-bold flex justify-between text-slate-700">
                      <span>ویرایش:</span>
                      <span>۰۳ (صنعتی)</span>
                    </div>
                    <div className="text-[8.5px] font-mono font-bold mt-1 flex justify-between text-slate-700">
                      <span>تاریخ بازنگری:</span>
                      <span>۱۴۰۳/۰۶/۰۱</span>
                    </div>
                  </td>
                </tr>

                {/* Sub-header meta bar */}
                <tr className={`text-[9.5px] font-mono border-b-2 border-slate-900 ${isColor ? 'bg-slate-100/70 text-slate-900' : 'bg-gray-100 text-black'}`}>
                  <td className="p-1.5 border-r border-slate-900 text-right font-vazir">
                    <strong className={isColor ? 'text-slate-900' : 'text-black'}>شماره پرمیت:</strong>{' '}
                    <span className="font-bold font-mono text-slate-950">DS-PTW-....................</span>
                  </td>
                  <td className="p-1.5 border-r border-slate-900 flex justify-between items-center px-2 font-vazir">
                    <span><strong>دستور کار (WO):</strong> ....................</span>
                    <span><strong>تاریخ صدور:</strong> <span className="font-mono font-bold">14.../...../....</span></span>
                    <span className="font-bold"><strong>شیفت:</strong> ☐ روز &nbsp;☐ شب &nbsp;☐ نوبتکاری</span>
                  </td>
                  <td className="p-1.5 text-center font-vazir font-bold">
                    <span>صفحه ۱ از ۱</span>
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Section 1: General Info */}
            <div className="border-2 border-slate-900 mb-1.5 text-[9.5px] bg-white">
              <div className={`${isColor ? 'bg-slate-100 text-slate-950' : 'bg-gray-100 text-black'} px-2 py-1 font-black border-b-2 border-slate-900 flex justify-between items-center`}>
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center text-[9px] font-black">۱</span>
                  <span className="text-[10px]">مشخصات عمومی و موقعیت استقرار فعالیت:</span>
                </span>
                <span className="text-[9px] font-black text-slate-900">
                  سابقه حادثه قبلی: ☐ بله (پیوست گزارش اقدام اصلاحی) &nbsp;&nbsp; ☐ خیر
                </span>
              </div>

              <div className="grid grid-cols-3 text-center border-b border-slate-900 font-bold divide-x divide-x-reverse divide-slate-400 bg-slate-50/50 p-1 text-slate-950">
                <div>واحد / خط تولید: ....................................</div>
                <div>قسمت: ....................................</div>
                <div>کد و نام تجهیز: ....................................</div>
              </div>

              <div className="p-1.5 border-b border-slate-300 grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <strong className="text-slate-950 font-black">عنوان مختصر فعالیت:</strong> ....................................................................................................
                </div>
                <div>
                  <strong className="text-slate-950 font-black">شرکت / واحد متقاضی:</strong> ....................................
                </div>
              </div>

              <div className="p-1.5 border-b border-slate-300">
                <strong className="text-slate-950 font-black">شرح دقیق فعالیت، روش اجرا و ابزارآلات مورد استفاده:</strong>
                <div className="mt-1 border-b border-dashed border-slate-400 h-4"></div>
                <div className="mt-1 border-b border-dashed border-slate-400 h-4"></div>
              </div>

              <div className="p-1 grid grid-cols-3 gap-1 bg-slate-50 text-slate-950 text-[9px] font-bold">
                <div><strong>سرپرست و ناظر کار:</strong> ....................................</div>
                <div><strong>شماره پرسنلی / ملی:</strong> ....................................</div>
                <div><strong>شماره تماس مستقیم:</strong> ....................................</div>
              </div>
            </div>

            {/* Section 2: Validity Period */}
            <div className="border-2 border-slate-900 mb-1.5 text-[9.5px] bg-white">
              <div className={`${isColor ? 'bg-slate-100 text-slate-950' : 'bg-gray-100 text-black'} px-2 py-1 font-black border-b-2 border-slate-900 flex justify-between items-center`}>
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center text-[9px] font-black">۲</span>
                  <span className="text-[10px]">زمان‌بندی و اعتبار مجوز کار (حداکثر یک شیفت کاری):</span>
                </span>
                <span className="text-[8.5px] text-slate-800 font-black">اعتبار منحصراً با تکمیل هر ۳ مرحله امضا معتبر است</span>
              </div>
              <div className="p-1.5 grid grid-cols-3 gap-2 text-center font-bold bg-white text-slate-950">
                <div className="border-r border-slate-300 pr-1">
                  شروع: مورخ <span className="font-mono font-bold">14.../...../....</span> ساعت <span className="font-mono font-bold">..... : .....</span>
                </div>
                <div className="border-r border-slate-300 pr-1">
                  خاتمه: مورخ <span className="font-mono font-bold">14.../...../....</span> ساعت <span className="font-mono font-bold">..... : .....</span>
                </div>
                <div>
                  تمدید اضطراری: تا ساعت <span className="font-mono font-bold">..... : .....</span> (امضای مجدد HSE: .............)
                </div>
              </div>
            </div>

            {/* Section 3: Work Types & Sub-permits */}
            <div className="border-2 border-slate-900 mb-1.5 text-[9.5px] bg-white">
              <div className={`${isColor ? 'bg-slate-100 text-slate-950' : 'bg-gray-100 text-black'} px-2 py-1 font-black border-b-2 border-slate-900`}>
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center text-[9px] font-black">۳</span>
                  <span className="text-[10px]">نوع فعالیت و مجوزهای ضمیمه الزامی (علامت‌گذاری موارد مربوطه):</span>
                </span>
              </div>
              <div className="p-1.5 grid grid-cols-4 gap-1.5 text-[9px] font-bold">
                <label className={`flex items-center gap-1.5 p-1 rounded border ${isColor ? 'bg-red-50/60 text-slate-950 border-red-300' : 'bg-white text-black border-black'}`}>
                  <span className="inline-block w-3.5 h-3.5 border-2 border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                  <span>🔥 کار گرم / برشکاری و جوشکاری</span>
                </label>
                <label className={`flex items-center gap-1.5 p-1 rounded border ${isColor ? 'bg-blue-50/60 text-slate-950 border-blue-300' : 'bg-white text-black border-black'}`}>
                  <span className="inline-block w-3.5 h-3.5 border-2 border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                  <span>🪜 کار در ارتفاع بالای ۲ متر</span>
                </label>
                <label className={`flex items-center gap-1.5 p-1 rounded border ${isColor ? 'bg-purple-50/60 text-slate-950 border-purple-300' : 'bg-white text-black border-black'}`}>
                  <span className="inline-block w-3.5 h-3.5 border-2 border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                  <span>🕳️ ورود به فضای بسته (مخازن)</span>
                </label>
                <label className={`flex items-center gap-1.5 p-1 rounded border ${isColor ? 'bg-amber-50/60 text-slate-950 border-amber-300' : 'bg-white text-black border-black'}`}>
                  <span className="inline-block w-3.5 h-3.5 border-2 border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                  <span>⚡ برق و تابلوهای فشار قوی</span>
                </label>
                <label className={`flex items-center gap-1.5 p-1 rounded border ${isColor ? 'bg-amber-50/40 text-slate-950 border-amber-300' : 'bg-white text-black border-black'}`}>
                  <span className="inline-block w-3.5 h-3.5 border-2 border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                  <span>🏗️ باربرداری سنگین / جرثقیل</span>
                </label>
                <label className={`flex items-center gap-1.5 p-1 rounded border ${isColor ? 'bg-teal-50/60 text-slate-950 border-teal-300' : 'bg-white text-black border-black'}`}>
                  <span className="inline-block w-3.5 h-3.5 border-2 border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                  <span>🧪 خطوط سیالات، اسید و بخار</span>
                </label>
                <label className={`flex items-center gap-1.5 p-1 rounded border ${isColor ? 'bg-slate-50 text-slate-950 border-slate-300' : 'bg-white text-black border-black'}`}>
                  <span className="inline-block w-3.5 h-3.5 border-2 border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                  <span>⚙️ تعمیرات خطوط تولید</span>
                </label>
                <label className={`flex items-center gap-1.5 p-1 rounded border ${isColor ? 'bg-slate-50 text-slate-950 border-slate-300' : 'bg-white text-black border-black'}`}>
                  <span className="inline-block w-3.5 h-3.5 border-2 border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                  <span>سایر: ....................................</span>
                </label>
              </div>
            </div>

            {/* Section 4: Hazards & PPE */}
            <div className="border-2 border-slate-900 mb-1.5 text-[9.5px] bg-white">
              <div className={`${isColor ? 'bg-slate-100 text-slate-950' : 'bg-gray-100 text-black'} px-2 py-1 font-black border-b-2 border-slate-900`}>
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center text-[9px] font-black">۴</span>
                  <span className="text-[10px]">ارزیابی مخاطرات محیطی و تجهیزات حفاظت فردی الزامی (PPE):</span>
                </span>
              </div>
              <div className="grid grid-cols-2 divide-x divide-x-reverse divide-slate-400">
                {/* Hazards Column */}
                <div className="p-1.5 bg-white text-slate-950">
                  <div className={`font-black mb-1 flex items-center gap-1 ${isColor ? 'text-red-800' : 'text-black'}`}>
                    <span>⚠️ الف) خطرات شناسایی شده محیط و تجهیز:</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-[9px] font-bold">
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 border border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                      <span>سقوط فرد یا اشیاء از ارتفاع</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 border border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                      <span>برق‌گرفتگی و شوک الکتریکی</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 border border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                      <span>حریق، جرقه و انفجار گازها</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 border border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                      <span>خفگی، کمبود اکسیژن / گاز سمی</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 border border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                      <span>برخورد با تجهیزات/لیفتراک</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 border border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                      <span>پاشش مذاب، پلیسه یا اسید</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 border border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                      <span>گیر افتادن در قطعات گردنده</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 border border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                      <span>سر و صدای بیش از حد مجاز</span>
                    </div>
                  </div>
                </div>

                {/* PPE Column */}
                <div className="p-1.5 bg-white text-slate-950">
                  <div className={`font-black mb-1 flex items-center gap-1 ${isColor ? 'text-blue-900' : 'text-black'}`}>
                    <span>🛡️ ب) تجهیزات حفاظت فردی الزامی (PPE):</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-[9px] font-bold">
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 border border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                      <span>کلاه ایمنی چانه‌دار استاندارد</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 border border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                      <span>کفش ایمنی پنجه فولادی/عایق</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 border border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                      <span>هارنس تمام‌بدن و لنیارد دوشاخه</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 border border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                      <span>عینک ایمنی / شیلد محافظ صورت</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 border border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                      <span>دستکش نسوز / عایق / ضداسید</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 border border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                      <span>کپسول اطفای حریق مستقر در محل</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 border border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                      <span>ماسک تنفسی فیلتردار / هوارسان</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 border border-slate-800 bg-white rounded-[2px] shrink-0"></span>
                      <span>ارتینگ موقت و اتصال زمین</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 5: LOTO & Energy Isolation */}
            <div className="border-2 border-slate-900 mb-1.5 text-[9.5px] bg-white">
              <div className={`${isColor ? 'bg-slate-100 text-slate-950' : 'bg-gray-100 text-black'} px-2 py-1 font-black border-b-2 border-slate-900 flex justify-between items-center`}>
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center text-[9px] font-black">۵</span>
                  <span className="text-[10px]">ایزولاسیون منابع انرژی و قفل و برچسب‌گذاری ایمنی (LOTO):</span>
                </span>
                <span className="font-black text-slate-900">
                  ☐ نیازمند ایزولاسیون و LOTO &nbsp;&nbsp;&nbsp;&nbsp; ☐ عدم نیاز به LOTO
                </span>
              </div>
              <table className="w-full text-center border-collapse text-[9px]">
                <thead>
                  <tr className={`${isColor ? 'bg-slate-50 font-black text-slate-950 border-b border-slate-400' : 'bg-gray-100 border-b border-black font-bold text-black'}`}>
                    <th className="p-1 border-r border-slate-400 w-8">ردیف</th>
                    <th className="p-1 border-r border-slate-400">منبع انرژی (برق / هیدرولیک / گاز / سیال)</th>
                    <th className="p-1 border-r border-slate-400">نقطه دقیق ایزولاسیون / تابلوی تغذیه</th>
                    <th className="p-1 border-r border-slate-400">شماره قفل و تگ (Lock #)</th>
                    <th className="p-1">نام و امضای مسئول ایزولاسیون (برق/مکانیک)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-300 h-5">
                    <td className="border-r border-slate-400 font-mono font-bold text-slate-900">۱</td>
                    <td className="border-r border-slate-400">....................................</td>
                    <td className="border-r border-slate-400">....................................</td>
                    <td className="border-r border-slate-400 font-mono font-bold">....................</td>
                    <td>........................................................</td>
                  </tr>
                  <tr className="h-5">
                    <td className="border-r border-slate-400 font-mono font-bold text-slate-900">۲</td>
                    <td className="border-r border-slate-400">....................................</td>
                    <td className="border-r border-slate-400">....................................</td>
                    <td className="border-r border-slate-400 font-mono font-bold">....................</td>
                    <td>........................................................</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Section 6: Atmosphere & Gas Testing (Brief Notice) */}
            <div className="border-2 border-slate-900 mb-1.5 text-[9.5px] bg-white">
              <div className={`${isColor ? 'bg-slate-100 text-slate-950' : 'bg-gray-100 text-black'} px-2 py-1 font-black border-b-2 border-slate-900 flex justify-between items-center`}>
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center text-[9px] font-black">۶</span>
                  <span className="text-[10px]">وضعیت اتمسفر و سنجش گازها (در صورت ورود به مخازن و کانال‌ها):</span>
                </span>
                <span className="font-black text-[9px] text-slate-900">
                  ☐ عدم نیاز &nbsp;&nbsp;&nbsp;&nbsp; ☐ سنجش گاز انجام شد و ورود مجاز است (امضای HSE: ............................)
                </span>
              </div>
            </div>

            {/* Section 7: Work Crew Table */}
            <div className="border-2 border-slate-900 mb-1.5 text-[9.5px] bg-white">
              <div className={`${isColor ? 'bg-slate-100 text-slate-950' : 'bg-gray-100 text-black'} px-2 py-1 font-black border-b-2 border-slate-900 flex justify-between items-center`}>
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center text-[9px] font-black">۷</span>
                  <span className="text-[10px]">اسامی و امضای اعضای گروه اجرایی (تعهد کامل به رعایت کلیه الزامات و دستورالعمل‌های ایمنی):</span>
                </span>
              </div>
              <table className="w-full text-center border-collapse text-[9px]">
                <thead>
                  <tr className={`${isColor ? 'bg-slate-50 font-black text-slate-950 border-b border-slate-400' : 'bg-gray-100 border-b border-black font-bold text-black'}`}>
                    <th className="p-1 border-r border-slate-400 w-8">ردیف</th>
                    <th className="p-1 border-r border-slate-400">نام و نام خانوادگی مجری</th>
                    <th className="p-1 border-r border-slate-400">شماره پرسنلی / کد ملی</th>
                    <th className="p-1 border-r border-slate-400">شغل / واحد اجرایی</th>
                    <th className="p-1">امضا و اثرانگشت مجری</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-300 h-5">
                    <td className="border-r border-slate-400 font-mono font-bold text-slate-900">۱</td>
                    <td className="border-r border-slate-400">................................................</td>
                    <td className="border-r border-slate-400 font-mono font-bold">....................</td>
                    <td className="border-r border-slate-400">................................</td>
                    <td>....................</td>
                  </tr>
                  <tr className="border-b border-slate-300 h-5">
                    <td className="border-r border-slate-400 font-mono font-bold text-slate-900">۲</td>
                    <td className="border-r border-slate-400">................................................</td>
                    <td className="border-r border-slate-400 font-mono font-bold">....................</td>
                    <td className="border-r border-slate-400">................................</td>
                    <td>....................</td>
                  </tr>
                  <tr className="border-b border-slate-300 h-5">
                    <td className="border-r border-slate-400 font-mono font-bold text-slate-900">۳</td>
                    <td className="border-r border-slate-400">................................................</td>
                    <td className="border-r border-slate-400 font-mono font-bold">....................</td>
                    <td className="border-r border-slate-400">................................</td>
                    <td>....................</td>
                  </tr>
                  <tr className="h-5">
                    <td className="border-r border-slate-400 font-mono font-bold text-slate-900">۴</td>
                    <td className="border-r border-slate-400">................................................</td>
                    <td className="border-r border-slate-400 font-mono font-bold">....................</td>
                    <td className="border-r border-slate-400">................................</td>
                    <td>....................</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Section 8: 3-Stage Official Workflow Issuance Signatures */}
            <div className="border-2 border-slate-900 bg-white p-1.5 mb-1.5 text-[9.5px]">
              <div className="text-[10px] font-black border-b-2 border-slate-900 pb-1 mb-1.5 flex justify-between items-center text-slate-950">
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center text-[9px] font-black">۸</span>
                  <span>تاییدیه و امضاهای ۳ مرحله‌ای صدور پرمیت (گردش کار رسمی):</span>
                </span>
                <span className={`text-[8.5px] font-black ${isColor ? 'text-red-800 bg-red-50 px-2 py-0.5 rounded border border-red-300' : 'text-black'}`}>
                  بدون تکمیل هر ۳ مرحله شروع کار تخلف محسوب می‌شود
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                {/* Stage 1: Applicant */}
                <div className={`border-2 ${isColor ? 'border-slate-800 bg-slate-50/50' : 'border-black bg-white'} rounded p-1 flex flex-col justify-between h-24`}>
                  <div className={`${isColor ? 'bg-slate-100 text-slate-950 border-b border-slate-400' : 'bg-gray-100 text-black border-b border-black'} py-0.5 rounded-t text-center`}>
                    <div className="font-black text-[9.5px]">مرحله ۱: درخواست واحد متقاضی</div>
                    <div className="text-[8px] text-slate-600 font-bold">سرپرست متقاضی (تولید / نت / برق / تاسیسات)</div>
                  </div>
                  <div className="text-[8.5px] text-right space-y-0.5 my-0.5 font-vazir font-bold text-slate-950">
                    <div>نام سرپرست: ................................</div>
                    <div>کد پرسنلی: ................................</div>
                    <div>تاریخ و ساعت: <span className="font-mono text-[8.5px]">14.../...../.... - ..... : .....</span></div>
                  </div>
                  <div className="border-t border-dashed border-slate-400 pt-0.5 text-[8px] font-black text-slate-800">
                    محل امضا و اثرانگشت سرپرست متقاضی
                  </div>
                </div>

                {/* Stage 2: HSE */}
                <div className={`border-2 ${isColor ? 'border-slate-800 bg-slate-50/50' : 'border-black bg-white'} rounded p-1 flex flex-col justify-between h-24`}>
                  <div className={`${isColor ? 'bg-slate-100 text-slate-950 border-b border-slate-400' : 'bg-gray-100 text-black border-b border-black'} py-0.5 rounded-t text-center`}>
                    <div className="font-black text-[9.5px]">مرحله ۲: تاییدیه ایمنی و صدور مجوز</div>
                    <div className="text-[8px] text-slate-600 font-bold">واحد بهداشت، ایمنی و محیط زیست (HSE)</div>
                  </div>
                  <div className="text-[8.5px] text-right space-y-0.5 my-0.5 font-vazir font-bold text-slate-950">
                    <div>نام کارشناس HSE: ................................</div>
                    <div>کد پرسنلی: ................................</div>
                    <div>تاریخ و ساعت: <span className="font-mono text-[8.5px]">14.../...../.... - ..... : .....</span></div>
                  </div>
                  <div className="border-t border-dashed border-slate-400 pt-0.5 text-[8px] font-black text-slate-800">
                    محل امضا و مهر کارشناس ایمنی (HSE)
                  </div>
                </div>

                {/* Stage 3: Plant Operations Manager */}
                <div className={`border-2 ${isColor ? 'border-slate-800 bg-slate-50/50' : 'border-black bg-white'} rounded p-1 flex flex-col justify-between h-24`}>
                  <div className={`${isColor ? 'bg-slate-100 text-slate-950 border-b border-slate-400' : 'bg-gray-100 text-black border-b border-black'} py-0.5 rounded-t text-center`}>
                    <div className="font-black text-[9.5px]">مرحله ۳: تایید نهایی و مجوز شروع کار</div>
                    <div className="text-[8px] text-slate-600 font-bold">سرپرست بهره‌برداری / مدیر کارخانه / معاونت</div>
                  </div>
                  <div className="text-[8.5px] text-right space-y-0.5 my-0.5 font-vazir font-bold text-slate-950">
                    <div>نام و سمت مسئول: ................................</div>
                    <div>کد پرسنلی: ................................</div>
                    <div>تاریخ و ساعت: <span className="font-mono text-[8.5px]">14.../...../.... - ..... : .....</span></div>
                  </div>
                  <div className="border-t border-dashed border-slate-400 pt-0.5 text-[8px] font-black text-slate-800">
                    محل امضا و تایید مدیر کارخانه / بهره‌برداری
                  </div>
                </div>
              </div>
            </div>

            {/* Section 9: Permit Closure & Handover */}
            <div className="border-2 border-slate-900 p-1.5 bg-white text-[9.5px]">
              <div className={`${isColor ? 'bg-slate-100 text-slate-950' : 'bg-gray-100 text-black'} px-2 py-1 font-black border-b-2 border-slate-900 flex justify-between items-center mb-1`}>
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center text-[9px] font-black">۹</span>
                  <span className="text-[10px]">بستن، نظافت، تحویل و اختتام مجوز کار (در پایان فعالیت یا شیفت):</span>
                </span>
                <span className="font-black text-[9px] text-slate-900">
                  ☐ نظافت کامل محیط &nbsp;&nbsp;&nbsp;&nbsp; ☐ جمع‌آوری ابزار &nbsp;&nbsp;&nbsp;&nbsp; ☐ بازگشایی قفل‌های LOTO
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="border-r border-slate-400 p-1 rounded flex flex-col justify-between h-16 text-[8.5px]">
                  <div>
                    <div className="font-black text-slate-950">تحویل‌دهنده (سرپرست متقاضی)</div>
                    <div className="text-slate-600 text-[8px] font-bold">اتمام فعالیت، نظافت و تحویل سالم محیط</div>
                  </div>
                  <div className="border-t border-dashed border-slate-400 pt-0.5 font-bold">
                    نام و امضا: .................... | تاریخ: <span className="font-mono">14.../...../....</span>
                  </div>
                </div>

                <div className="border-r border-slate-400 p-1 rounded flex flex-col justify-between h-16 text-[8.5px]">
                  <div>
                    <div className="font-black text-slate-950">تایید ایمنی و بازگشایی LOTO (HSE)</div>
                    <div className="text-slate-600 text-[8px] font-bold">بررسی ایمنی محیط و رفع موانع</div>
                  </div>
                  <div className="border-t border-dashed border-slate-400 pt-0.5 font-bold">
                    نام و امضا: .................... | تاریخ: <span className="font-mono">14.../...../....</span>
                  </div>
                </div>

                <div className="p-1 rounded flex flex-col justify-between h-16 text-[8.5px]">
                  <div>
                    <div className="font-black text-slate-950">تایید نهایی اختتام (مدیر کارخانه)</div>
                    <div className="text-slate-600 text-[8px] font-bold">تحویل خط و اجازه برق‌دار کردن و راه‌اندازی</div>
                  </div>
                  <div className="border-t border-dashed border-slate-400 pt-0.5 font-bold">
                    نام و امضا: .................... | تاریخ: <span className="font-mono">14.../...../....</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Optional Guidelines & Safety Rules Notice */}
            {includeGuidelines && (
              <div className="mt-1.5 p-1.5 border-2 border-slate-900 bg-slate-50 text-slate-950 text-[8.5px] leading-snug rounded">
                <strong className="flex items-center gap-1 text-slate-950 font-black">
                  <span>📌</span> راهنمای تکمیل دستی و الزامات اساسی ایمنی دانیال استیل:
                </strong>
                <ol className="list-decimal list-inside mt-0.5 space-y-0.5 font-bold text-slate-800">
                  <li>این برگه پرمیت اصلی است و باید در تمام مدت اجرای فعالیت در محل در دیدرس الصاق گردد.</li>
                  <li>در صورت بروز شرایط اضطراری، صدای آژیر خطر یا تغییر نامساعد شرایط جوی/محیطی، کار بلافاصله متوقف و پرمیت باطل می‌گردد.</li>
                  <li>هرگونه قلم‌خوردگی، دستکاری ساعت یا عدم وجود امضای هر یک از ۳ مرحله، مجوز را از درجه اعتبار ساقط می‌نماید.</li>
                </ol>
              </div>
            )}

            {/* Document Footnote */}
            <div className="mt-1 pt-1 border-t border-slate-400 flex justify-between items-center text-[7.5px] font-mono font-bold text-slate-700">
              <span>گروه صنعتی دانیال استیل • سیستم مدیریت سلامت، ایمنی و محیط زیست (HSE-MS)</span>
              <span>کد سند: {blankFormCode} | ویرایش ۰۳ | فرمت استاندارد برگه A4</span>
              <span>تلفن فوریت‌های پزشکی: ۱۱۵ | امداد و نجات: ۱۲۵</span>
            </div>

          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-3 bg-[#141417] border-t border-white/10 flex items-center justify-between shrink-0 print:hidden text-xs">
          <div className="flex items-center gap-2 text-white/70">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span className="text-[0.75rem] font-vazir">
              ابعاد خروجی استاندارد ۲۱۰ در ۲۹۷ میلی‌متر (A4 Portrait) سازگار با انواع چاپگرهای رنگی اداری و صنعتی
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded font-vazir text-xs cursor-pointer transition-colors"
            >
              بستن
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

