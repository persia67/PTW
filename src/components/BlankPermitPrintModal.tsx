import React, { useRef, useState } from 'react';
import { X, Printer, Download, FileText, Palette } from 'lucide-react';
import { exportElementToPdf } from '../utils/pdfExport';

interface BlankPermitPrintModalProps {
  onClose: () => void;
}

export default function BlankPermitPrintModal({ onClose }: BlankPermitPrintModalProps) {
  const printAreaRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [blankFormCode, setBlankFormCode] = useState('F-HS-04-00');
  const [colorMode, setColorMode] = useState<'COLOR' | 'BW'>('COLOR');

  const handlePrint = () => {
    window.print();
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

  // Palette variables for 100% stable inline rendering
  const theme = isColor
    ? {
        borderMain: '#0f172a',
        borderSub: '#cbd5e1',
        headerRedBg: '#dc2626',
        headerRedText: '#ffffff',
        headerYellowText: '#fef08a',
        bannerHseBg: 'rgba(255,255,255,0.2)',
        sec1Bg: '#1e293b',
        sec1Text: '#ffffff',
        sec2Bg: '#d97706',
        sec2Text: '#ffffff',
        sec3Bg: '#312e81',
        sec3Text: '#ffffff',
        sec4Bg: '#1e293b',
        sec4Text: '#ffffff',
        sec5Bg: '#b45309',
        sec5Text: '#ffffff',
        sec6Bg: '#0f766e',
        sec6Text: '#ffffff',
        sec7Bg: '#1e293b',
        sec7Text: '#ffffff',
        sec8Bg: '#dc2626',
        sec8Text: '#ffffff',
        sec9Bg: '#1e293b',
        sec9Text: '#ffffff',
        sec10Bg: '#334155',
        sec10Text: '#ffffff',
        cardHazardBg: '#fff1f2',
        cardHazardBorder: '#fecdd3',
        cardHazardText: '#881337',
        cardPpeBg: '#f0f9ff',
        cardPpeBorder: '#bae6fd',
        cardPpeText: '#075985',
        tableRowBg: '#f8fafc',
        metaRowBg: '#fefce8',
        boxBg: '#ffffff',
        textColor: '#0f172a'
      }
    : {
        borderMain: '#000000',
        borderSub: '#000000',
        headerRedBg: '#f1f5f9',
        headerRedText: '#000000',
        headerYellowText: '#000000',
        bannerHseBg: '#e2e8f0',
        sec1Bg: '#e2e8f0',
        sec1Text: '#000000',
        sec2Bg: '#e2e8f0',
        sec2Text: '#000000',
        sec3Bg: '#e2e8f0',
        sec3Text: '#000000',
        sec4Bg: '#e2e8f0',
        sec4Text: '#000000',
        sec5Bg: '#e2e8f0',
        sec5Text: '#000000',
        sec6Bg: '#e2e8f0',
        sec6Text: '#000000',
        sec7Bg: '#e2e8f0',
        sec7Text: '#000000',
        sec8Bg: '#e2e8f0',
        sec8Text: '#000000',
        sec9Bg: '#e2e8f0',
        sec9Text: '#000000',
        sec10Bg: '#e2e8f0',
        sec10Text: '#000000',
        cardHazardBg: '#ffffff',
        cardHazardBorder: '#000000',
        cardHazardText: '#000000',
        cardPpeBg: '#ffffff',
        cardPpeBorder: '#000000',
        cardPpeText: '#000000',
        tableRowBg: '#ffffff',
        metaRowBg: '#ffffff',
        boxBg: '#ffffff',
        textColor: '#000000'
      };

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
                فونت‌های خوانا، ابعاد درشت‌تر و متناسب با ابعاد کاغذ ۲۹۷×۲۱۰ میلی‌متر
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
          
          {/* Printable A4 Container using 100% Table Architecture - Upscaled for perfect A4 fit */}
          <div
            ref={printAreaRef}
            className="printable-area font-vazir text-[10px] leading-snug select-text"
            style={{
              backgroundColor: '#ffffff',
              color: theme.textColor,
              width: '100%',
              maxWidth: '210mm',
              minHeight: '292mm',
              padding: '12px 16px',
              margin: '0 auto',
              boxSizing: 'border-box',
              border: `2px solid ${theme.borderMain}`,
              direction: 'rtl'
            }}
          >
            {/* 1. TOP HEADER TABLE */}
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '5px' }}>
              <tbody>
                <tr>
                  {/* Emergency Numbers Banner */}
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
                    <div style={{ color: theme.headerYellowText, fontWeight: 'bold', fontSize: '10.5px' }}>🚨 شماره‌های اضطراری کارخانه:</div>
                    <div style={{ fontSize: '11px', marginTop: '3px', fontWeight: '900' }}>
                      آتش‌نشانی: <span style={{ color: theme.headerYellowText }}>۱۲۵</span> | اورژانس: <span style={{ color: theme.headerYellowText }}>۱۱۵</span>
                    </div>
                    <div
                      style={{
                        backgroundColor: theme.bannerHseBg,
                        color: theme.headerRedText,
                        fontSize: '9.5px',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        marginTop: '4px',
                        display: 'inline-block'
                      }}
                    >
                      داخلی HSE: <span style={{ color: theme.headerYellowText, fontWeight: '900' }}>۳۵۱۴</span>
                    </div>
                  </td>

                  {/* Company & Title Header */}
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
                      فرم رسمی مجوز انجام کار (Permit To Work - PTW)
                    </div>
                    <div style={{ fontSize: '9px', fontWeight: 'bold', color: isColor ? '#047857' : '#000000', marginTop: '3px' }}>
                      واحد بهداشت، ایمنی و محیط زیست (HSE) • نسخه رسمی تک‌برگی
                    </div>
                  </td>

                  {/* Doc Code & Revision */}
                  <td
                    style={{
                      width: '26%',
                      padding: '6px 8px',
                      textAlign: 'center',
                      verticalAlign: 'middle',
                      backgroundColor: theme.tableRowBg,
                      fontSize: '9.5px',
                      fontWeight: 'bold'
                    }}
                  >
                    <div>کد سند: <span style={{ fontFamily: 'monospace', textDecoration: 'underline', fontWeight: '900' }}>{blankFormCode}</span></div>
                    <div style={{ marginTop: '3px' }}>ویرایش: ۰۳ (صنعتی)</div>
                    <div style={{ marginTop: '3px' }}>تاریخ: <span style={{ fontFamily: 'monospace' }}>..../...../&nbsp;&nbsp;14</span></div>
                  </td>
                </tr>

                {/* Sub-header meta row */}
                <tr style={{ borderTop: `1px solid ${theme.borderSub}`, backgroundColor: theme.metaRowBg, fontSize: '9.5px' }}>
                  <td style={{ padding: '4px 8px', borderLeft: `1px solid ${theme.borderSub}`, textAlign: 'right' }}>
                    <strong style={{ color: isColor ? '#b91c1c' : '#000000' }}>شماره پرمیت:</strong> DS-PTW-....................
                  </td>
                  <td style={{ padding: '4px 8px', borderLeft: `1px solid ${theme.borderSub}`, textAlign: 'center' }}>
                    <strong>دستور کار (WO):</strong> .................... &nbsp;|&nbsp; <strong>تاریخ:</strong> <span style={{ fontFamily: 'monospace' }}>..../...../&nbsp;&nbsp;14</span> &nbsp;|&nbsp; <strong>شیفت:</strong> ☐ روز &nbsp;☐ شب
                  </td>
                  <td style={{ padding: '4px 8px', textAlign: 'center', fontWeight: 'bold' }}>
                    صفحه ۱ از ۱
                  </td>
                </tr>
              </tbody>
            </table>

            {/* SECTION 1: GENERAL INFO */}
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '4px' }}>
              <tbody>
                <tr>
                  <td
                    colSpan={3}
                    style={{
                      backgroundColor: theme.sec1Bg,
                      color: theme.sec1Text,
                      padding: '2.5px 6px',
                      fontWeight: 'bold',
                      fontSize: '10px'
                    }}
                  >
                    <div style={{ display: 'table', width: '100%' }}>
                      <div style={{ display: 'table-cell', textAlign: 'right' }}>
                        ❶ مشخصات عمومی و موقعیت استقرار فعالیت:
                      </div>
                      <div style={{ display: 'table-cell', textAlign: 'left', fontSize: '8.5px' }}>
                        سابقه حادثه در این فعالیت: ☐ بله (پیوست اقدامات اصلاحی) &nbsp; ☐ خیر
                      </div>
                    </div>
                  </td>
                </tr>
                <tr style={{ backgroundColor: '#ffffff', borderBottom: `1px solid ${theme.borderSub}` }}>
                  <td style={{ width: '33.3%', padding: '3px 6px', borderLeft: `1px solid ${theme.borderSub}`, textAlign: 'right', fontSize: '9px' }}>
                    <strong>محل انجام فعالیت:</strong> ....................................
                  </td>
                  <td style={{ width: '33.3%', padding: '3px 6px', borderLeft: `1px solid ${theme.borderSub}`, textAlign: 'right', fontSize: '9px' }}>
                    <strong>قسمت:</strong> ....................................
                  </td>
                  <td style={{ width: '33.4%', padding: '3px 6px', textAlign: 'right', fontSize: '9px' }}>
                    <strong>کد و نام تجهیز:</strong> ....................................
                  </td>
                </tr>
                <tr style={{ backgroundColor: '#ffffff', borderBottom: `1px solid ${theme.borderSub}` }}>
                  <td colSpan={2} style={{ padding: '3px 6px', borderLeft: `1px solid ${theme.borderSub}`, textAlign: 'right', fontSize: '9px' }}>
                    <strong style={{ color: isColor ? '#1e3a8a' : '#000000' }}>عنوان مختصر فعالیت:</strong> ....................................................................................................
                  </td>
                  <td style={{ padding: '3px 6px', textAlign: 'right', fontSize: '9px' }}>
                    <strong style={{ color: isColor ? '#1e3a8a' : '#000000' }}>شرکت / واحد متقاضی:</strong> ....................................
                  </td>
                </tr>
                <tr style={{ backgroundColor: '#ffffff', borderBottom: `1px solid ${theme.borderSub}` }}>
                  <td colSpan={3} style={{ padding: '3px 6px', textAlign: 'right', fontSize: '9px' }}>
                    <strong>شرح دقیق فعالیت، روش اجرا و ابزارآلات مورد استفاده:</strong>
                    <div style={{ borderBottom: `1px dashed ${theme.borderSub}`, height: '12px', marginTop: '2px' }}></div>
                  </td>
                </tr>
                <tr style={{ backgroundColor: theme.tableRowBg, fontSize: '8.5px' }}>
                  <td style={{ padding: '2.5px 6px', borderLeft: `1px solid ${theme.borderSub}`, textAlign: 'right' }}>
                    <strong>سرپرست و ناظر کار:</strong> ....................................
                  </td>
                  <td style={{ padding: '2.5px 6px', borderLeft: `1px solid ${theme.borderSub}`, textAlign: 'right' }}>
                    <strong>شماره پرسنلی / ملی:</strong> ....................................
                  </td>
                  <td style={{ padding: '2.5px 6px', textAlign: 'right' }}>
                    <strong>شماره تماس مستقیم:</strong> ....................................
                  </td>
                </tr>
              </tbody>
            </table>

            {/* SECTION 2: TIME & VALIDITY */}
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '4px' }}>
              <tbody>
                <tr>
                  <td
                    colSpan={3}
                    style={{
                      backgroundColor: theme.sec2Bg,
                      color: theme.sec2Text,
                      padding: '2.5px 6px',
                      fontWeight: 'bold',
                      fontSize: '10px'
                    }}
                  >
                    <div style={{ display: 'table', width: '100%' }}>
                      <div style={{ display: 'table-cell', textAlign: 'right' }}>
                        ❷ زمان‌بندی و اعتبار مجوز کار (حداکثر یک شیفت کاری):
                      </div>
                      <div style={{ display: 'table-cell', textAlign: 'left', fontSize: '8.5px' }}>
                        اعتبار منحصراً با تکمیل ۳ مرحله امضا معتبر است
                      </div>
                    </div>
                  </td>
                </tr>
                <tr style={{ backgroundColor: isColor ? '#fffbeb' : '#ffffff', fontSize: '8.5px', textAlign: 'center', fontWeight: 'bold', borderBottom: `1px solid ${theme.borderSub}` }}>
                  <td style={{ width: '33.3%', padding: '2.5px 5px', borderLeft: `1px solid ${theme.borderSub}` }}>
                    شروع: مورخ <span style={{ fontFamily: 'monospace' }}>..../...../&nbsp;&nbsp;14</span> ساعت <span style={{ fontFamily: 'monospace' }}>..... : .....</span>
                  </td>
                  <td style={{ width: '33.3%', padding: '2.5px 5px', borderLeft: `1px solid ${theme.borderSub}` }}>
                    خاتمه: مورخ <span style={{ fontFamily: 'monospace' }}>..../...../&nbsp;&nbsp;14</span> ساعت <span style={{ fontFamily: 'monospace' }}>..... : .....</span>
                  </td>
                  <td style={{ width: '33.4%', padding: '2.5px 5px' }}>
                    تمدید نوبت اول: تا ساعت <span style={{ fontFamily: 'monospace' }}>..... : .....</span> (امضای HSE: .............)
                  </td>
                </tr>
                <tr style={{ backgroundColor: isColor ? '#fffbeb' : '#ffffff', fontSize: '8.5px', textAlign: 'center', fontWeight: 'bold' }}>
                  <td style={{ width: '33.3%', padding: '2.5px 5px', borderLeft: `1px solid ${theme.borderSub}` }}>
                    تمدید نوبت دوم: تا ساعت <span style={{ fontFamily: 'monospace' }}>..... : .....</span> (امضای HSE: .............)
                  </td>
                  <td style={{ width: '33.3%', padding: '2.5px 5px', borderLeft: `1px solid ${theme.borderSub}` }}>
                    علت تمدید: ....................................
                  </td>
                  <td style={{ width: '33.4%', padding: '2.5px 5px' }}>
                    تایید و امضای مجدد HSE: ............................
                  </td>
                </tr>
              </tbody>
            </table>

            {/* SECTION 3: WORK TYPES */}
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '4px' }}>
              <tbody>
                <tr>
                  <td
                    colSpan={4}
                    style={{
                      backgroundColor: theme.sec3Bg,
                      color: theme.sec3Text,
                      padding: '2.5px 6px',
                      fontWeight: 'bold',
                      fontSize: '10px',
                      textAlign: 'right'
                    }}
                  >
                    ❸ نوع فعالیت و مجوزهای ضمیمه الزامی (علامت‌گذاری موارد مربوطه):
                  </td>
                </tr>
                <tr style={{ backgroundColor: '#ffffff', fontSize: '8.5px', fontWeight: 'bold' }}>
                  <td style={{ width: '25%', padding: '3px 5px', borderLeft: `1px solid ${theme.borderSub}`, borderBottom: `1px solid ${theme.borderSub}` }}>
                    ☐ 🔥 کار گرم، جوشکاری و برش
                  </td>
                  <td style={{ width: '25%', padding: '3px 5px', borderLeft: `1px solid ${theme.borderSub}`, borderBottom: `1px solid ${theme.borderSub}` }}>
                    ☐ 🪜 کار در ارتفاع بالای ۲ متر
                  </td>
                  <td style={{ width: '25%', padding: '3px 5px', borderLeft: `1px solid ${theme.borderSub}`, borderBottom: `1px solid ${theme.borderSub}` }}>
                    ☐ 🕳️ ورود به فضای بسته (مخازن)
                  </td>
                  <td style={{ width: '25%', padding: '3px 5px', borderBottom: `1px solid ${theme.borderSub}` }}>
                    ☐ ⚡ برق و تابلوهای فشار قوی
                  </td>
                </tr>
                <tr style={{ backgroundColor: '#ffffff', fontSize: '8.5px', fontWeight: 'bold' }}>
                  <td style={{ width: '25%', padding: '3px 5px', borderLeft: `1px solid ${theme.borderSub}` }}>
                    ☐ 🏗️ باربرداری سنگین / جرثقیل
                  </td>
                  <td style={{ width: '25%', padding: '3px 5px', borderLeft: `1px solid ${theme.borderSub}` }}>
                    ☐ 🧪 خطوط سیالات، اسید و بخار
                  </td>
                  <td style={{ width: '25%', padding: '3px 5px', borderLeft: `1px solid ${theme.borderSub}` }}>
                    ☐ ⚙️ تعمیرات خطوط تولید
                  </td>
                  <td style={{ width: '25%', padding: '3px 5px' }}>
                    ☐ سایر: ....................................
                  </td>
                </tr>
              </tbody>
            </table>

            {/* SECTION 4: HAZARDS & PPE */}
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '4px' }}>
              <tbody>
                <tr>
                  <td
                    colSpan={2}
                    style={{
                      backgroundColor: theme.sec4Bg,
                      color: theme.sec4Text,
                      padding: '2.5px 6px',
                      fontWeight: 'bold',
                      fontSize: '10px',
                      textAlign: 'right'
                    }}
                  >
                    ❹ ارزیابی مخاطرات محیطی و تجهیزات حفاظت فردی الزامی (PPE):
                  </td>
                </tr>
                <tr>
                  {/* Hazards Column */}
                  <td
                    style={{
                      width: '50%',
                      padding: '4px 6px',
                      borderLeft: `2px solid ${theme.borderMain}`,
                      backgroundColor: theme.cardHazardBg,
                      color: theme.cardHazardText,
                      verticalAlign: 'top',
                      fontSize: '8.5px'
                    }}
                  >
                    <div style={{ fontWeight: 'bold', marginBottom: '3px', fontSize: '9px', color: isColor ? '#be123c' : '#000000' }}>
                      ⚠️ الف) خطرات شناسایی شده محیط و تجهیز:
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', fontSize: '8.5px', fontWeight: 'bold' }}>
                      <tbody>
                        <tr>
                          <td style={{ width: '50%', padding: '1.5px 0' }}>☐ سقوط فرد یا اشیاء از ارتفاع</td>
                          <td style={{ width: '50%', padding: '1.5px 0' }}>☐ برق‌گرفتگی و شوک الکتریکی</td>
                        </tr>
                        <tr>
                          <td style={{ padding: '1.5px 0' }}>☐ حریق، جرقه و انفجار گازها</td>
                          <td style={{ padding: '1.5px 0' }}>☐ خفگی / گازهای سمی / کمبود اکسیژن</td>
                        </tr>
                        <tr>
                          <td style={{ padding: '1.5px 0' }}>☐ برخورد با تجهیزات / لیفتراک</td>
                          <td style={{ padding: '1.5px 0' }}>☐ پاشش مذاب، پلیسه یا اسید</td>
                        </tr>
                        <tr>
                          <td style={{ padding: '1.5px 0' }}>☐ گیر افتادن در قطعات گردنده</td>
                          <td style={{ padding: '1.5px 0' }}>☐ سر و صدای بیش از حد مجاز</td>
                        </tr>
                      </tbody>
                    </table>
                  </td>

                  {/* PPE Column */}
                  <td
                    style={{
                      width: '50%',
                      padding: '4px 6px',
                      backgroundColor: theme.cardPpeBg,
                      color: theme.cardPpeText,
                      verticalAlign: 'top',
                      fontSize: '8.5px'
                    }}
                  >
                    <div style={{ fontWeight: 'bold', marginBottom: '3px', fontSize: '9px', color: isColor ? '#0284c7' : '#000000' }}>
                      🛡️ ب) تجهیزات حفاظت فردی الزامی (PPE):
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', fontSize: '8.5px', fontWeight: 'bold' }}>
                      <tbody>
                        <tr>
                          <td style={{ width: '50%', padding: '1.5px 0' }}>☐ کلاه ایمنی چانه‌دار استاندارد</td>
                          <td style={{ width: '50%', padding: '1.5px 0' }}>☐ کفش ایمنی پنجه فولادی</td>
                        </tr>
                        <tr>
                          <td style={{ padding: '1.5px 0' }}>☐ هارنس تمام‌بدن و لنیارد</td>
                          <td style={{ padding: '1.5px 0' }}>☐ عینک ایمنی / شیلد محافظ صورت</td>
                        </tr>
                        <tr>
                          <td style={{ padding: '1.5px 0' }}>☐ دستکش نسوز / عایق / ضداسید</td>
                          <td style={{ padding: '1.5px 0' }}>☐ کپسول اطفای حریق مستقر در محل</td>
                        </tr>
                        <tr>
                          <td style={{ padding: '1.5px 0' }}>☐ ماسک تنفسی فیلتردار / هوارسان</td>
                          <td style={{ padding: '1.5px 0' }}>☐ ارتینگ موقت و اتصال زمین</td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>
              </tbody>
            </table>

            {/* SECTION 5: LOTO */}
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '4px' }}>
              <tbody>
                <tr>
                  <td
                    colSpan={5}
                    style={{
                      backgroundColor: theme.sec5Bg,
                      color: theme.sec5Text,
                      padding: '2.5px 6px',
                      fontWeight: 'bold',
                      fontSize: '10px'
                    }}
                  >
                    <div style={{ display: 'table', width: '100%' }}>
                      <div style={{ display: 'table-cell', textAlign: 'right' }}>
                        ❺ ایزولاسیون منابع انرژی و قفل و برچسب‌گذاری ایمنی (LOTO):
                      </div>
                      <div style={{ display: 'table-cell', textAlign: 'left', fontSize: '8.5px' }}>
                        ☐ نیازمند ایزولاسیون و LOTO &nbsp;&nbsp;&nbsp;&nbsp; ☐ عدم نیاز به LOTO
                      </div>
                    </div>
                  </td>
                </tr>
                <tr style={{ backgroundColor: theme.tableRowBg, fontSize: '8.5px', fontWeight: 'bold', textAlign: 'center', borderBottom: `1px solid ${theme.borderSub}` }}>
                  <td style={{ width: '6%', padding: '2.5px 3px', borderLeft: `1px solid ${theme.borderSub}` }}>ردیف</td>
                  <td style={{ width: '28%', padding: '2.5px 3px', borderLeft: `1px solid ${theme.borderSub}` }}>منبع انرژی (برق / هیدرولیک / گاز / سیال)</td>
                  <td style={{ width: '28%', padding: '2.5px 3px', borderLeft: `1px solid ${theme.borderSub}` }}>نقطه دقیق ایزولاسیون / تابلوی تغذیه</td>
                  <td style={{ width: '16%', padding: '2.5px 3px', borderLeft: `1px solid ${theme.borderSub}` }}>شماره قفل و تگ (Lock #)</td>
                  <td style={{ width: '22%', padding: '2.5px 3px' }}>نام و امضای مسئول ایزولاسیون</td>
                </tr>
                <tr style={{ backgroundColor: '#ffffff', fontSize: '8.5px', textAlign: 'center', height: '19px' }}>
                  <td style={{ padding: '2px', borderLeft: `1px solid ${theme.borderSub}`, fontFamily: 'monospace', fontWeight: 'bold' }}>۱</td>
                  <td style={{ padding: '2px', borderLeft: `1px solid ${theme.borderSub}` }}>....................................</td>
                  <td style={{ padding: '2px', borderLeft: `1px solid ${theme.borderSub}` }}>....................................</td>
                  <td style={{ padding: '2px', borderLeft: `1px solid ${theme.borderSub}`, fontFamily: 'monospace' }}>....................</td>
                  <td style={{ padding: '2px' }}>....................................</td>
                </tr>
              </tbody>
            </table>

            {/* SECTION 6: ATMOSPHERE TESTING */}
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '4px' }}>
              <tbody>
                <tr>
                  <td
                    style={{
                      backgroundColor: theme.sec6Bg,
                      color: theme.sec6Text,
                      padding: '2.5px 6px',
                      fontWeight: 'bold',
                      fontSize: '10px'
                    }}
                  >
                    <div style={{ display: 'table', width: '100%' }}>
                      <div style={{ display: 'table-cell', textAlign: 'right' }}>
                        ❻ وضعیت اتمسفر و سنجش گازها (در صورت ورود به مخازن و کانال‌ها):
                      </div>
                      <div style={{ display: 'table-cell', textAlign: 'left', fontSize: '8.5px' }}>
                        ☐ عدم نیاز &nbsp;&nbsp;&nbsp;&nbsp; ☐ سنجش گاز انجام شد و ورود مجاز است (امضای HSE: ............................)
                      </div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            {/* SECTION 7: WORK CREW */}
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '4px' }}>
              <tbody>
                <tr>
                  <td
                    colSpan={5}
                    style={{
                      backgroundColor: theme.sec7Bg,
                      color: theme.sec7Text,
                      padding: '2.5px 6px',
                      fontWeight: 'bold',
                      fontSize: '10px',
                      textAlign: 'right'
                    }}
                  >
                    ❼ اسامی و امضای اعضای گروه اجرایی (تعهد کامل به رعایت کلیه الزامات و دستورالعمل‌های ایمنی):
                  </td>
                </tr>
                <tr style={{ backgroundColor: theme.tableRowBg, fontSize: '8.5px', fontWeight: 'bold', textAlign: 'center', borderBottom: `1px solid ${theme.borderSub}` }}>
                  <td style={{ width: '6%', padding: '2.5px 2px', borderLeft: `1px solid ${theme.borderSub}` }}>ردیف</td>
                  <td style={{ width: '32%', padding: '2.5px 2px', borderLeft: `1px solid ${theme.borderSub}` }}>نام و نام خانوادگی مجری</td>
                  <td style={{ width: '22%', padding: '2.5px 2px', borderLeft: `1px solid ${theme.borderSub}` }}>شماره پرسنلی / کد ملی</td>
                  <td style={{ width: '20%', padding: '2.5px 2px', borderLeft: `1px solid ${theme.borderSub}` }}>شغل / واحد اجرایی</td>
                  <td style={{ width: '20%', padding: '2.5px 2px' }}>امضا و اثرانگشت</td>
                </tr>
                {[1, 2, 3, 4, 5, 6].map((row) => (
                  <tr key={row} style={{ backgroundColor: '#ffffff', fontSize: '8.5px', textAlign: 'center', height: '18px', borderBottom: row < 6 ? `1px solid ${theme.borderSub}` : 'none' }}>
                    <td style={{ padding: '1px', borderLeft: `1px solid ${theme.borderSub}`, fontFamily: 'monospace', fontWeight: 'bold' }}>{row}</td>
                    <td style={{ padding: '1px', borderLeft: `1px solid ${theme.borderSub}` }}>................................................</td>
                    <td style={{ padding: '1px', borderLeft: `1px solid ${theme.borderSub}`, fontFamily: 'monospace' }}>....................</td>
                    <td style={{ padding: '1px', borderLeft: `1px solid ${theme.borderSub}` }}>................................</td>
                    <td style={{ padding: '1px' }}>....................</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* SECTION 8: 3-STAGE ISSUANCE SIGNATURES */}
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '4px' }}>
              <tbody>
                <tr>
                  <td
                    colSpan={3}
                    style={{
                      backgroundColor: theme.sec8Bg,
                      color: theme.sec8Text,
                      padding: '2.5px 6px',
                      fontWeight: 'bold',
                      fontSize: '10px'
                    }}
                  >
                    <div style={{ display: 'table', width: '100%' }}>
                      <div style={{ display: 'table-cell', textAlign: 'right' }}>
                        ❽ تاییدیه و امضاهای صدور پرمیت و اعلام بلامانع بودن:
                      </div>
                      <div style={{ display: 'table-cell', textAlign: 'left', fontSize: '8.5px', color: theme.headerYellowText }}>
                        شروع فعالیت منوط به اعلام بلامانع بودن ایمنی و تایید نهایی است
                      </div>
                    </div>
                  </td>
                </tr>
                <tr style={{ backgroundColor: '#ffffff' }}>
                  {/* Stage 1: Applicant */}
                  <td
                    style={{
                      width: '33.3%',
                      padding: '4px 6px',
                      borderLeft: `1px solid ${theme.borderSub}`,
                      verticalAlign: 'top',
                      backgroundColor: isColor ? '#fff1f2' : '#ffffff'
                    }}
                  >
                    <div style={{ backgroundColor: isColor ? '#e11d48' : '#e2e8f0', color: isColor ? '#ffffff' : '#000000', padding: '2px 4px', textAlign: 'center', fontWeight: 'bold', fontSize: '9px', borderRadius: '3px' }}>
                      مرحله ۱: درخواست واحد متقاضی
                    </div>
                    <div style={{ fontSize: '8px', marginTop: '3px', lineHeight: '1.4', textAlign: 'right' }}>
                      <div>نام سرپرست: ................................</div>
                      <div>کد پرسنلی: ................................</div>
                      <div>تاریخ و ساعت: <span style={{ fontFamily: 'monospace' }}>..../...../&nbsp;&nbsp;14</span> - ..... : .....</div>
                    </div>
                    <div style={{ borderTop: `1px dashed ${theme.borderSub}`, marginTop: '4px', paddingTop: '3px', textAlign: 'center', fontSize: '8px', fontWeight: 'bold', color: isColor ? '#e11d48' : '#000000', minHeight: '26px' }}>
                      امضا و اثرانگشت سرپرست متقاضی
                    </div>
                  </td>

                  {/* HSE Clearance - Not a stage number, simply 'بلامانع بودن ایمنی' */}
                  <td
                    style={{
                      width: '33.3%',
                      padding: '4px 6px',
                      borderLeft: `1px solid ${theme.borderSub}`,
                      verticalAlign: 'top',
                      backgroundColor: isColor ? '#f0fdf4' : '#ffffff'
                    }}
                  >
                    <div style={{ backgroundColor: isColor ? '#059669' : '#e2e8f0', color: isColor ? '#ffffff' : '#000000', padding: '2px 4px', textAlign: 'center', fontWeight: 'bold', fontSize: '9px', borderRadius: '3px' }}>
                      نظریه ایمنی و HSE (اعلام بلامانع بودن)
                    </div>
                    <div style={{ fontSize: '8px', marginTop: '3px', lineHeight: '1.4', textAlign: 'right' }}>
                      <div>کارشناس HSE: ................................</div>
                      <div>نظریه: ☑ بلامانع است ☐ با شروط ایمنی</div>
                      <div>تاریخ و ساعت: <span style={{ fontFamily: 'monospace' }}>..../...../&nbsp;&nbsp;14</span> - ..... : .....</div>
                    </div>
                    <div style={{ borderTop: `1px dashed ${theme.borderSub}`, marginTop: '4px', paddingTop: '3px', textAlign: 'center', fontSize: '8px', fontWeight: 'bold', color: isColor ? '#059669' : '#000000', minHeight: '26px' }}>
                      امضا و مهر کارشناس ایمنی (بلامانع)
                    </div>
                  </td>

                  {/* Stage 2 / Final Approval */}
                  <td
                    style={{
                      width: '33.4%',
                      padding: '4px 6px',
                      verticalAlign: 'top',
                      backgroundColor: isColor ? '#eff6ff' : '#ffffff'
                    }}
                  >
                    <div style={{ backgroundColor: isColor ? '#2563eb' : '#e2e8f0', color: isColor ? '#ffffff' : '#000000', padding: '2px 4px', textAlign: 'center', fontWeight: 'bold', fontSize: '9px', borderRadius: '3px' }}>
                      مرحله ۲: تایید نهایی و صدور مجوز شروع کار
                    </div>
                    <div style={{ fontSize: '8px', marginTop: '3px', lineHeight: '1.4', textAlign: 'right' }}>
                      <div>نام و سمت مسئول: ................................</div>
                      <div>کد پرسنلی: ................................</div>
                      <div>تاریخ و ساعت: <span style={{ fontFamily: 'monospace' }}>..../...../&nbsp;&nbsp;14</span> - ..... : .....</div>
                    </div>
                    <div style={{ borderTop: `1px dashed ${theme.borderSub}`, marginTop: '4px', paddingTop: '3px', textAlign: 'center', fontSize: '8px', fontWeight: 'bold', color: isColor ? '#2563eb' : '#000000', minHeight: '26px' }}>
                      امضا و تایید مدیر کارخانه / بهره‌برداری
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            {/* SECTION 9: PERMIT CLOSURE */}
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '4px' }}>
              <tbody>
                <tr>
                  <td
                    colSpan={3}
                    style={{
                      backgroundColor: theme.sec9Bg,
                      color: theme.sec9Text,
                      padding: '2.5px 6px',
                      fontWeight: 'bold',
                      fontSize: '10px'
                    }}
                  >
                    <div style={{ display: 'table', width: '100%' }}>
                      <div style={{ display: 'table-cell', textAlign: 'right' }}>
                        ❾ بستن، نظافت، تحویل و اختتام مجوز کار (در پایان فعالیت یا شیفت):
                      </div>
                      <div style={{ display: 'table-cell', textAlign: 'left', fontSize: '8.5px' }}>
                        ☐ نظافت کامل محیط &nbsp;&nbsp; ☐ جمع‌آوری ابزار &nbsp;&nbsp; ☐ بازگشایی LOTO
                      </div>
                    </div>
                  </td>
                </tr>
                <tr style={{ backgroundColor: '#ffffff', fontSize: '8px' }}>
                  <td style={{ width: '33.3%', padding: '3px 6px', borderLeft: `1px solid ${theme.borderSub}`, textAlign: 'right' }}>
                    <strong>الف) تحویل کار توسط مجری:</strong>
                    <div style={{ marginTop: '1px' }}>عملیات به پایان رسید و محل پاکسازی شد.</div>
                    <div style={{ marginTop: '2px' }}>نام و امضا: .................... ساعت: .....:.....</div>
                  </td>
                  <td style={{ width: '33.3%', padding: '3px 6px', borderLeft: `1px solid ${theme.borderSub}`, textAlign: 'right' }}>
                    <strong>ب) تایید سرپرست بهره‌برداری:</strong>
                    <div style={{ marginTop: '1px' }}>تجهیز تست و تحویل واحد گردید.</div>
                    <div style={{ marginTop: '2px' }}>نام و امضا: .................... ساعت: .....:.....</div>
                  </td>
                  <td style={{ width: '33.4%', padding: '3px 6px', textAlign: 'right' }}>
                    <strong>ج) ابطال نهایی پرمیت توسط HSE:</strong>
                    <div style={{ marginTop: '1px' }}>پرمیت باطل و در سوابق بایگانی شد.</div>
                    <div style={{ marginTop: '2px' }}>نام و امضا: .................... تاریخ: <span style={{ fontFamily: 'monospace' }}>..../...../&nbsp;&nbsp;14</span></div>
                  </td>
                </tr>
              </tbody>
            </table>

            {/* SECTION 10: OBSERVATIONS, INCIDENTS & SAFETY NOTES */}
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}` }}>
              <tbody>
                <tr>
                  <td
                    style={{
                      backgroundColor: theme.sec10Bg,
                      color: theme.sec10Text,
                      padding: '2.5px 6px',
                      fontWeight: 'bold',
                      fontSize: '10px'
                    }}
                  >
                    <div style={{ display: 'table', width: '100%' }}>
                      <div style={{ display: 'table-cell', textAlign: 'right' }}>
                        ❿ ثبت مشاهدات، رویدادها، شبه‌حوادث و توضیحات تکمیلی (واحد ایمنی / سرپرست):
                      </div>
                      <div style={{ display: 'table-cell', textAlign: 'left', fontSize: '8.5px' }}>
                        وقوع رویداد/شبه‌حادثه: ☐ بله (پیوست گزارش) &nbsp; ☐ خیر
                      </div>
                    </div>
                  </td>
                </tr>
                <tr style={{ backgroundColor: '#ffffff', fontSize: '8.5px' }}>
                  <td style={{ padding: '4px 8px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#334155', fontSize: '8.5px', marginBottom: '3px', fontWeight: 'bold' }}>
                      <span>مشاهدات حین کار، وضعیت ایمنی، شرایط ناایمن و توصیه‌های ایمنی:</span>
                      <span>نام، سمت و امضای ثبت‌کننده / کارشناس HSE: ....................................................</span>
                    </div>
                    <div style={{ borderBottom: `1px dashed ${theme.borderSub}`, height: '16px', width: '100%' }}></div>
                    <div style={{ borderBottom: `1px dashed ${theme.borderSub}`, height: '16px', width: '100%', marginTop: '3px' }}></div>
                    <div style={{ borderBottom: `1px dashed ${theme.borderSub}`, height: '16px', width: '100%', marginTop: '3px' }}></div>
                  </td>
                </tr>
              </tbody>
            </table>

          </div>
        </div>

      </div>
    </div>
  );
}
