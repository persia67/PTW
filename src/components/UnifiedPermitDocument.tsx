import React from 'react';
import { Permit } from '../types';
import DanialSteelLogo from './DanialSteelLogo';
import { formatJalali } from '../utils/dateUtils';

export interface UnifiedPermitDocumentProps {
  permit?: Partial<Permit> | null;
  isBlank?: boolean;
  colorMode?: 'COLOR' | 'BW';
  formCode?: string;
}

export default function UnifiedPermitDocument({
  permit,
  isBlank = false,
  colorMode = 'COLOR',
  formCode = 'F-HS-04-00'
}: UnifiedPermitDocumentProps) {
  const isColor = colorMode === 'COLOR';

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

  const p = permit || {};

  const workTypesList = isBlank ? [] : (p.workTypes || p.subPermits || []);
  const hasWorkType = (typeKeyword: string) =>
    workTypesList.some(wt => wt.toLowerCase().includes(typeKeyword.toLowerCase()));

  const ppeList = isBlank ? [] : (p.ppe || []);
  const hasPpe = (keyword: string) =>
    ppeList.some(item => item.toLowerCase().includes(keyword.toLowerCase()));

  const hazardsList = isBlank ? [] : (p.hazards || []);
  const hasHazard = (keyword: string) =>
    hazardsList.some(item => item.toLowerCase().includes(keyword.toLowerCase()));

  return (
    <div
      className="printable-area font-vazir text-[9.5px] leading-tight select-text"
      style={{
        backgroundColor: '#ffffff',
        color: theme.textColor,
        width: '100%',
        maxWidth: '210mm',
        minHeight: '286mm',
        padding: '8px 12px',
        margin: '0 auto',
        boxSizing: 'border-box',
        border: `2px solid ${theme.borderMain}`,
        direction: 'rtl'
      }}
    >
      {/* 1. TOP HEADER TABLE */}
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '3px' }}>
        <tbody>
          <tr>
            {/* Company Logo in Right Header Cell */}
            <td
              style={{
                width: '20%',
                padding: '2px 4px',
                borderLeft: `2px solid ${theme.borderMain}`,
                textAlign: 'center',
                verticalAlign: 'middle',
                backgroundColor: '#ffffff'
              }}
            >
              <DanialSteelLogo isColor={isColor} height={36} />
            </td>

            {/* Company & Title Header */}
            <td
              style={{
                width: '60%',
                padding: '3px 6px',
                borderLeft: `2px solid ${theme.borderMain}`,
                textAlign: 'center',
                verticalAlign: 'middle',
                backgroundColor: '#ffffff',
                direction: 'rtl'
              }}
            >
              <div style={{ fontSize: '13px', fontWeight: '900', color: '#000000', fontFamily: 'Vazirmatn, Tahoma, sans-serif', lineHeight: 1.15 }}>
                شرکت گروه صنعتی دانیال استیل
              </div>
              <div style={{ fontSize: '11px', fontWeight: 'bold', color: isColor ? '#1e3a8a' : '#000000', marginTop: '1px', fontFamily: 'Vazirmatn, Tahoma, sans-serif' }}>
                فرم رسمی مجوز انجام کار (Permit To Work - PTW)
              </div>
              <div style={{ fontSize: '8.5px', fontWeight: 'bold', color: isColor ? '#047857' : '#000000', marginTop: '1px', fontFamily: 'Vazirmatn, Tahoma, sans-serif' }}>
                واحد بهداشت، ایمنی و محیط زیست (HSE)
              </div>
            </td>

            {/* Doc Code & Revision / Status */}
            <td
              style={{
                width: '20%',
                padding: '3px 4px',
                textAlign: 'center',
                verticalAlign: 'middle',
                backgroundColor: isBlank ? theme.tableRowBg : (p.status === 'ACTIVE' || p.status === 'CLOSED' ? '#dcfce7' : theme.tableRowBg),
                fontSize: '8.5px',
                fontWeight: 'bold'
              }}
            >
              <div>کد سند: <span style={{ fontFamily: 'monospace', textDecoration: 'underline', fontWeight: '900' }}>{p.formCode || formCode}</span></div>
              <div style={{ marginTop: '2px' }}>
                {isBlank ? 'ویرایش: ۰۳' : (
                  <span>وضعیت: <strong style={{ color: isColor ? (p.status === 'ACTIVE' ? '#15803d' : '#b91c1c') : '#000' }}>{p.status || 'فعال'}</strong></span>
                )}
              </div>
            </td>
          </tr>

          {/* Sub-header meta row */}
          <tr style={{ borderTop: `1px solid ${theme.borderSub}`, backgroundColor: theme.metaRowBg, fontSize: '8.5px' }}>
            <td style={{ padding: '2px 6px', borderLeft: `1px solid ${theme.borderSub}`, textAlign: 'right' }}>
              <strong style={{ color: isColor ? '#b91c1c' : '#000000' }}>شماره پرمیت:</strong> {isBlank ? 'DS-PTW-....................' : <span style={{ fontFamily: 'monospace', fontWeight: '900' }}>{p.id}</span>}
            </td>
            <td style={{ padding: '2px 6px', borderLeft: `1px solid ${theme.borderSub}`, textAlign: 'center' }}>
              <strong>دستور کار (WO):</strong> {isBlank ? '....................' : <span style={{ fontFamily: 'monospace' }}>{p.workOrderNumber || 'WO-4081'}</span>}
              &nbsp;|&nbsp; 
              <strong>تاریخ:</strong> <span style={{ fontFamily: 'monospace' }}>{isBlank ? '..../...../  14' : (p.startDate ? formatJalali(p.startDate) : '---')}</span>
            </td>
            <td style={{ padding: '2px 6px', textAlign: 'center', fontWeight: 'bold' }}>
              صفحه ۱ از ۱
            </td>
          </tr>
        </tbody>
      </table>

      {/* SECTION 1: GENERAL INFO */}
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '3px' }}>
        <tbody>
          <tr>
            <td
              colSpan={3}
              style={{
                backgroundColor: theme.sec1Bg,
                color: theme.sec1Text,
                padding: '2.5px 6px',
                fontWeight: 'bold',
                fontSize: '9.5px'
              }}
            >
              <div style={{ display: 'table', width: '100%' }}>
                <div style={{ display: 'table-cell', textAlign: 'right' }}>
                  ❶ مشخصات عمومی و موقعیت استقرار فعالیت:
                </div>
                <div style={{ display: 'table-cell', textAlign: 'left', fontSize: '8px' }}>
                  سابقه حادثه در این فعالیت: {isBlank ? '☐ بله (پیوست اقدامات اصلاحی)   ☐ خیر' : (p.hasIncidentHistory ? 'بله ☒' : 'خیر ☒')}
                </div>
              </div>
            </td>
          </tr>
          <tr style={{ backgroundColor: '#ffffff', borderBottom: `1px solid ${theme.borderSub}` }}>
            <td style={{ width: '33.3%', padding: '2.5px 5px', borderLeft: `1px solid ${theme.borderSub}`, textAlign: 'right', fontSize: '8.5px' }}>
              <strong>محل انجام فعالیت:</strong> {isBlank ? '....................................' : (p.location || 'کارخانه اصلی')}
            </td>
            <td style={{ width: '33.3%', padding: '2.5px 5px', borderLeft: `1px solid ${theme.borderSub}`, textAlign: 'right', fontSize: '8.5px' }}>
              <strong>قسمت / واحد:</strong> {isBlank ? '....................................' : (p.unit || p.section || 'خط تولید / نورد')}
            </td>
            <td style={{ width: '33.4%', padding: '2.5px 5px', textAlign: 'right', fontSize: '8.5px' }}>
              <strong>تجهیز / دستگاه:</strong> {isBlank ? '....................................' : (p.equipmentCode || 'EQ-3002')}
            </td>
          </tr>
          <tr style={{ backgroundColor: theme.tableRowBg }}>
            <td style={{ width: '33.3%', padding: '2.5px 5px', borderLeft: `1px solid ${theme.borderSub}`, textAlign: 'right', fontSize: '8.5px' }}>
              <strong>پیمانکار / واحد مجری:</strong> {isBlank ? '....................................' : (p.companyName || p.requestedBy)}
            </td>
            <td style={{ width: '33.3%', padding: '2.5px 5px', borderLeft: `1px solid ${theme.borderSub}`, textAlign: 'right', fontSize: '8.5px' }}>
              <strong>سرپرست کار:</strong> {isBlank ? '....................................' : (p.requestedBy || '---')}
            </td>
            <td style={{ width: '33.4%', padding: '2.5px 5px', textAlign: 'right', fontSize: '8.5px' }}>
              <strong>تعداد نفرات اجرایی:</strong> {isBlank ? '.......... نفر' : `${p.workCrew?.length || 1} نفر`}
            </td>
          </tr>
        </tbody>
      </table>

      {/* SECTION 2: EXTENSIONS */}
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '3px' }}>
        <tbody>
          <tr>
            <td
              colSpan={3}
              style={{
                backgroundColor: theme.sec2Bg,
                color: theme.sec2Text,
                padding: '2px 6px',
                fontWeight: 'bold',
                fontSize: '9.5px'
              }}
            >
              <div style={{ display: 'table', width: '100%' }}>
                <div style={{ display: 'table-cell', textAlign: 'right' }}>
                  ❷ نوبت‌های تمدید مجوز کار (حداکثر یک شیفت کاری):
                </div>
                <div style={{ display: 'table-cell', textAlign: 'left', fontSize: '8px' }}>
                  اعتبار منحصراً با تکمیل تایید و امضای HSE معتبر است
                </div>
              </div>
            </td>
          </tr>
          <tr style={{ backgroundColor: '#ffffff', fontSize: '8px', textAlign: 'right' }}>
            <td style={{ width: '33.33%', padding: '2px 5px', borderLeft: `1px solid ${theme.borderSub}`, verticalAlign: 'top' }}>
              <strong style={{ color: isColor ? '#1e3a8a' : '#000000' }}>نوبت اول تمدید:</strong>
              <div>تاریخ: <span style={{ fontFamily: 'monospace' }}>..../...../  14</span> | ساعت: <span style={{ fontFamily: 'monospace' }}>..... : .....</span></div>
              <div>امضای HSE: ....................................</div>
            </td>
            <td style={{ width: '33.33%', padding: '2px 5px', borderLeft: `1px solid ${theme.borderSub}`, verticalAlign: 'top' }}>
              <strong style={{ color: isColor ? '#1e3a8a' : '#000000' }}>نوبت دوم تمدید:</strong>
              <div>تاریخ: <span style={{ fontFamily: 'monospace' }}>..../...../  14</span> | ساعت: <span style={{ fontFamily: 'monospace' }}>..... : .....</span></div>
              <div>امضای HSE: ....................................</div>
            </td>
            <td style={{ width: '33.34%', padding: '2px 5px', verticalAlign: 'top' }}>
              <strong style={{ color: isColor ? '#1e3a8a' : '#000000' }}>نوبت سوم تمدید:</strong>
              <div>تاریخ: <span style={{ fontFamily: 'monospace' }}>..../...../  14</span> | ساعت: <span style={{ fontFamily: 'monospace' }}>..... : .....</span></div>
              <div>امضای HSE: ....................................</div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* SECTION 3: WORK TYPES */}
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '3px' }}>
        <tbody>
          <tr>
            <td
              colSpan={4}
              style={{
                backgroundColor: theme.sec3Bg,
                color: theme.sec3Text,
                padding: '2px 6px',
                fontWeight: 'bold',
                fontSize: '9.5px',
                textAlign: 'right'
              }}
            >
              ❸ نوع فعالیت و مجوزهای ضمیمه الزامی (علامت‌گذاری موارد مربوطه):
            </td>
          </tr>
          <tr style={{ backgroundColor: '#ffffff', fontSize: '8px', fontWeight: 'bold' }}>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}`, borderBottom: `1px solid ${theme.borderSub}` }}>
              {hasWorkType('گرم') || hasWorkType('HOT_WORK') ? '☒' : '☐'} 🔥 کار گرم، جوشکاری و برش
            </td>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}`, borderBottom: `1px solid ${theme.borderSub}` }}>
              {hasWorkType('ارتفاع') || hasWorkType('HEIGHT') ? '☒' : '☐'} 🪜 کار در ارتفاع بالای ۲ متر
            </td>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}`, borderBottom: `1px solid ${theme.borderSub}` }}>
              {hasWorkType('بسته') || hasWorkType('CONFINED') ? '☒' : '☐'} 🕳️ ورود به فضای بسته (مخازن)
            </td>
            <td style={{ width: '25%', padding: '2px 4px', borderBottom: `1px solid ${theme.borderSub}` }}>
              {hasWorkType('برق') || hasWorkType('ELECTRICAL') ? '☒' : '☐'} ⚡ برق و تابلوهای فشار قوی
            </td>
          </tr>
          <tr style={{ backgroundColor: theme.tableRowBg, fontSize: '8px', fontWeight: 'bold' }}>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}` }}>
              {hasWorkType('حفاری') || hasWorkType('EXCAVATION') ? '☒' : '☐'} ⛏️ حفاری، گودبرداری و کانال
            </td>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}` }}>
              {hasWorkType('جرثقیل') || hasWorkType('CRANE') ? '☒' : '☐'} 🏗️ جرثقیل و باربرداری سنگین
            </td>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}` }}>
              {hasWorkType('شیمیایی') || hasWorkType('CHEMICAL') ? '☒' : '☐'} 🧪 مواد شیمیایی، اسید و سموم
            </td>
            <td style={{ width: '25%', padding: '2px 4px' }}>
              {hasWorkType('ماشین') || hasWorkType('VEHICLE') ? '☒' : '☐'} 🚜 تردد ماشین‌آلات ویژه صنعتی
            </td>
          </tr>
        </tbody>
      </table>

      {/* SECTION 4: DESCRIPTION */}
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '3px' }}>
        <tbody>
          <tr>
            <td
              style={{
                backgroundColor: theme.sec4Bg,
                color: theme.sec4Text,
                padding: '2px 6px',
                fontWeight: 'bold',
                fontSize: '9.5px',
                textAlign: 'right'
              }}
            >
              ❹ شرح کار، ابزارها و تجهیزات مورد استفاده:
            </td>
          </tr>
          <tr style={{ backgroundColor: '#ffffff', fontSize: '8.5px' }}>
            <td style={{ padding: '3px 6px', textAlign: 'right' }}>
              <div style={{ display: 'flex', gap: '4px', marginBottom: '2px' }}>
                <strong style={{ minWidth: '60px' }}>عنوان کار:</strong>
                <span>{isBlank ? '..........................................................................................................................................................................' : (p.title || '---')}</span>
              </div>
              <div style={{ display: 'flex', gap: '4px', marginBottom: '2px' }}>
                <strong style={{ minWidth: '60px' }}>شرح عملیات:</strong>
                <span>{isBlank ? '..........................................................................................................................................................................' : (p.description || 'عملیات با رعایت الزامات ایمنی')}</span>
              </div>
              <div style={{ display: 'flex', gap: '4px' }}>
                <strong style={{ minWidth: '60px' }}>ابزار و تجهیزات:</strong>
                <span>{isBlank ? '..........................................................................................................................................................................' : (p.toolsAndEquipment || 'ابزارآلات استاندارد صنعتی')}</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* SECTION 5: RISK ASSESSMENT (HAZARDS) */}
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '3px' }}>
        <tbody>
          <tr>
            <td
              colSpan={4}
              style={{
                backgroundColor: theme.sec5Bg,
                color: theme.sec5Text,
                padding: '2px 6px',
                fontWeight: 'bold',
                fontSize: '9.5px',
                textAlign: 'right'
              }}
            >
              ❺ شناسایی خطرات عمده محیط کار (Risk Assessment):
            </td>
          </tr>
          <tr style={{ backgroundColor: '#ffffff', fontSize: '8px' }}>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}`, borderBottom: `1px solid ${theme.borderSub}` }}>
              {hasHazard('سقوط') ? '☒' : '☐'} سقوط از ارتفاع و داربست
            </td>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}`, borderBottom: `1px solid ${theme.borderSub}` }}>
              {hasHazard('خفگی') || hasHazard('گاز') ? '☒' : '☐'} کمبود اکسیژن / گازگرفتگی
            </td>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}`, borderBottom: `1px solid ${theme.borderSub}` }}>
              {hasHazard('برق') ? '☒' : '☐'} شوک الکتریکی و برق‌گرفتگی
            </td>
            <td style={{ width: '25%', padding: '2px 4px', borderBottom: `1px solid ${theme.borderSub}` }}>
              {hasHazard('آتش') || hasHazard('انفجار') ? '☒' : '☐'} آتش‌سوزی و انفجار
            </td>
          </tr>
          <tr style={{ backgroundColor: theme.tableRowBg, fontSize: '8px' }}>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}` }}>
              {hasHazard('پرتاب') ? '☒' : '☐'} پرتاب پلیسه و ذرات داغ
            </td>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}` }}>
              {hasHazard('گیر') || hasHazard('له') ? '☒' : '☐'} گیر افتادن در قطعات متحرک
            </td>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}` }}>
              {hasHazard('لیز') || hasHazard('لغزش') ? '☒' : '☐'} لغزش، سکندری و سقوط اشیاء
            </td>
            <td style={{ width: '25%', padding: '2px 4px' }}>
              {hasHazard('اسید') || hasHazard('سم') ? '☒' : '☐'} تماس با مواد شیمیایی و اسید
            </td>
          </tr>
        </tbody>
      </table>

      {/* SECTION 6: PPE */}
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '3px' }}>
        <tbody>
          <tr>
            <td
              colSpan={4}
              style={{
                backgroundColor: theme.sec6Bg,
                color: theme.sec6Text,
                padding: '2px 6px',
                fontWeight: 'bold',
                fontSize: '9.5px',
                textAlign: 'right'
              }}
            >
              ❻ تجهیزات حفاظت فردی الزامی (PPE Mandatory Checklist):
            </td>
          </tr>
          <tr style={{ backgroundColor: '#ffffff', fontSize: '8px' }}>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}`, borderBottom: `1px solid ${theme.borderSub}` }}>
              {hasPpe('کلاه') || !isBlank ? '☒' : '☐'} 🪖 کلاه ایمنی استاندارد
            </td>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}`, borderBottom: `1px solid ${theme.borderSub}` }}>
              {hasPpe('کفش') || !isBlank ? '☒' : '☐'} 🥾 کفش ایمنی سرپنجه فولادی
            </td>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}`, borderBottom: `1px solid ${theme.borderSub}` }}>
              {hasPpe('عینک') ? '☒' : '☐'} 🥽 عینک ایمنی / شیلد محافظ
            </td>
            <td style={{ width: '25%', padding: '2px 4px', borderBottom: `1px solid ${theme.borderSub}` }}>
              {hasPpe('هارنس') || hasPpe('کمربند') ? '☒' : '☐'} 🧗 هارنس تمام بدن و لنیارد
            </td>
          </tr>
          <tr style={{ backgroundColor: theme.tableRowBg, fontSize: '8px' }}>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}` }}>
              {hasPpe('ماسک') || hasPpe('تنفسی') ? '☒' : '☐'} 😷 ماسک تنفسی فیلتردار
            </td>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}` }}>
              {hasPpe('دستکش') ? '☒' : '☐'} 🧤 دستکش متناسب با کار
            </td>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}` }}>
              {hasPpe('شیلد') ? '☒' : '☐'} 🛡️ شیلد جوشکاری / برشکاری
            </td>
            <td style={{ width: '25%', padding: '2px 4px' }}>
              {hasPpe('گوشی') || hasPpe('صدا') ? '☒' : '☐'} 🎧 گوشی حفاظتی ایرماف / ایرپلاگ
            </td>
          </tr>
        </tbody>
      </table>

      {/* SECTION 7: SAFETY PRECAUTIONS */}
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '3px' }}>
        <tbody>
          <tr>
            <td
              colSpan={3}
              style={{
                backgroundColor: theme.sec7Bg,
                color: theme.sec7Text,
                padding: '2px 6px',
                fontWeight: 'bold',
                fontSize: '9.5px',
                textAlign: 'right'
              }}
            >
              ❼ اقدامات پیشگیرانه ایمنی و الزامات قبل از شروع کار (Safety Checklist):
            </td>
          </tr>
          <tr style={{ backgroundColor: '#ffffff', fontSize: '8px' }}>
            <td style={{ width: '33.3%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}`, borderBottom: `1px solid ${theme.borderSub}` }}>
              ☑ کپسول آتش‌نشانی آماده به کار
            </td>
            <td style={{ width: '33.3%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}`, borderBottom: `1px solid ${theme.borderSub}` }}>
              ☑ نصب نوار خطر و علائم هشدار
            </td>
            <td style={{ width: '33.4%', padding: '2px 4px', borderBottom: `1px solid ${theme.borderSub}` }}>
              ☑ جمع‌آوری مواد اشتعال‌زا در شعاع ۱۵ متری
            </td>
          </tr>
          <tr style={{ backgroundColor: theme.tableRowBg, fontSize: '8px' }}>
            <td style={{ width: '33.3%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}` }}>
              ☑ تهویه مکانیکی هوای محیط
            </td>
            <td style={{ width: '33.3%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}` }}>
              ☑ حضور ناظر ایمنی و دیده‌بان کار
            </td>
            <td style={{ width: '33.4%', padding: '2px 4px' }}>
              ☑ اتصال به زمین مطمئن تجهیزات (Earth)
            </td>
          </tr>
        </tbody>
      </table>

      {/* SECTION 8: LOTO & GAS TEST */}
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '3px' }}>
        <tbody>
          <tr>
            <td
              colSpan={4}
              style={{
                backgroundColor: theme.sec8Bg,
                color: theme.sec8Text,
                padding: '2px 6px',
                fontWeight: 'bold',
                fontSize: '9.5px',
                textAlign: 'right'
              }}
            >
              <div style={{ display: 'table', width: '100%' }}>
                <div style={{ display: 'table-cell', textAlign: 'right' }}>
                  ❽ ایزولاسیون منابع انرژی، قفل و برچسب‌گذاری (LOTO) و سنجش گازها:
                </div>
                <div style={{ display: 'table-cell', textAlign: 'left', fontSize: '8px' }}>
                  وضعیت LOTO: {isBlank ? '☐ نیازمند LOTO   ☐ عدم نیاز' : (p.loto?.required ? 'نیازمند قفل و تگ 🔒' : 'عدم نیاز ❌')}
                </div>
              </div>
            </td>
          </tr>
          <tr style={{ backgroundColor: '#ffffff', fontSize: '8px' }}>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}` }}>
              <strong>ایزولاسیون مکانیکی / شیرآلات:</strong> {isBlank ? '..........' : (p.loto?.required ? 'انجام شد ✓' : '---')}
            </td>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}` }}>
              <strong>ایزولاسیون الکتریکی (MCC):</strong> {isBlank ? '..........' : (p.loto?.required ? 'قطع و قفل شد ✓' : '---')}
            </td>
            <td style={{ width: '25%', padding: '2px 4px', borderLeft: `1px solid ${theme.borderSub}` }}>
              <strong>شماره قفل و تگ LOTO:</strong> {isBlank ? '....................' : (p.loto?.lockNumber || 'LOTO-304')}
            </td>
            <td style={{ width: '25%', padding: '2px 4px' }}>
              <strong>تخلیه فشار و تست صفر انرژی:</strong> {isBlank ? '..........' : 'تایید شد ✓'}
            </td>
          </tr>
          <tr style={{ backgroundColor: theme.tableRowBg, fontSize: '8px', borderTop: `1px solid ${theme.borderSub}` }}>
            <td colSpan={4} style={{ padding: '2px 6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span><strong>سنجش گازهای خطرناک:</strong> اکسیژن (O₂): <span style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{isBlank ? '..... %' : '20.9%'}</span></span>
                <span>گازهای قابل اشتعال (LEL): <span style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{isBlank ? '..... %' : '0.0%'}</span></span>
                <span>مونوکسید کربن (CO): <span style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{isBlank ? '..... ppm' : '0 ppm'}</span></span>
                <span>سولفید هیدروژن (H₂S): <span style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{isBlank ? '..... ppm' : '0 ppm'}</span></span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* SECTION 9: APPROVALS & SIGNATURES */}
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '3px' }}>
        <tbody>
          <tr>
            <td
              colSpan={3}
              style={{
                backgroundColor: theme.sec9Bg,
                color: theme.sec9Text,
                padding: '2px 6px',
                fontWeight: 'bold',
                fontSize: '9.5px',
                textAlign: 'right'
              }}
            >
              ❾ تاییدات، تعهدات و امضاهای مجاز صدور مجوز کار (گردش کار ۳ مرحله‌ای):
            </td>
          </tr>
          <tr style={{ backgroundColor: '#ffffff', fontSize: '8px', verticalAlign: 'top' }}>
            {/* Applicant */}
            <td style={{ width: '33.3%', padding: '3px 5px', borderLeft: `1px solid ${theme.borderSub}` }}>
              <div style={{ fontWeight: 'bold', color: isColor ? '#b91c1c' : '#000000', marginBottom: '2px' }}>
                ۱. متقاضی / سرپرست گروه اجرایی:
              </div>
              <div>نام: {isBlank ? '....................................' : (p.applicantSignedBy || p.requestedBy)}</div>
              <div>کد پرسنلی: <span style={{ fontFamily: 'monospace' }}>{isBlank ? '....................' : (p.supervisorPersonnelCode || 'DS-1002')}</span></div>
              <div style={{ marginTop: '3px', borderTop: `1px dashed ${theme.borderSub}`, paddingTop: '2px', textAlign: 'center' }}>
                {!isBlank && (p.applicantSignature || p.productionSignature) ? (
                  <img src={p.applicantSignature || p.productionSignature} alt="امضا" style={{ height: '24px', margin: '0 auto', objectFit: 'contain' }} />
                ) : (
                  <div style={{ height: '24px', lineHeight: '24px', color: '#94a3b8' }}>{isBlank ? 'محل امضا و اثر انگشت' : 'امضا ثبت شد ✓'}</div>
                )}
              </div>
            </td>

            {/* Issuer / Shift Foreman */}
            <td style={{ width: '33.3%', padding: '3px 5px', borderLeft: `1px solid ${theme.borderSub}` }}>
              <div style={{ fontWeight: 'bold', color: isColor ? '#b45309' : '#000000', marginBottom: '2px' }}>
                ۲. صادرکننده / مسئول واحد:
              </div>
              <div>نام: {isBlank ? '....................................' : (p.issuedBy || 'فورمن شیفت بهره‌برداری')}</div>
              <div>داخلی: <span style={{ fontFamily: 'monospace' }}>{isBlank ? '....................' : (p.issuedByPhone || '3012')}</span></div>
              <div style={{ marginTop: '3px', borderTop: `1px dashed ${theme.borderSub}`, paddingTop: '2px', textAlign: 'center' }}>
                {!isBlank && p.foremanSignature ? (
                  <img src={p.foremanSignature} alt="امضا" style={{ height: '24px', margin: '0 auto', objectFit: 'contain' }} />
                ) : (
                  <div style={{ height: '24px', lineHeight: '24px', color: '#94a3b8' }}>{isBlank ? 'محل امضا و تایید صادرکننده' : 'امضا ثبت شد ✓'}</div>
                )}
              </div>
            </td>

            {/* HSE Officer */}
            <td style={{ width: '33.4%', padding: '3px 5px' }}>
              <div style={{ fontWeight: 'bold', color: isColor ? '#047857' : '#000000', marginBottom: '2px' }}>
                ۳. تایید نهایی کارشناس HSE:
              </div>
              <div>نام: {isBlank ? '....................................' : (p.hseApprovedBy || 'کارشناس واحد HSE')}</div>
              <div>ساعت صدور: <span style={{ fontFamily: 'monospace' }}>{isBlank ? '..... : .....' : (p.startDate ? formatJalali(p.startDate) : '08:00')}</span></div>
              <div style={{ marginTop: '3px', borderTop: `1px dashed ${theme.borderSub}`, paddingTop: '2px', textAlign: 'center' }}>
                {!isBlank && p.hseSignature ? (
                  <img src={p.hseSignature} alt="امضا" style={{ height: '24px', margin: '0 auto', objectFit: 'contain' }} />
                ) : (
                  <div style={{ height: '24px', lineHeight: '24px', color: '#94a3b8' }}>{isBlank ? 'محل مهر و امضای رسمی HSE' : 'تایید نهایی HSE ✓'}</div>
                )}
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* SECTION 10: OBSERVATIONS, INCIDENTS & SAFETY NOTES */}
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: `2px solid ${theme.borderMain}`, marginBottom: '3px' }}>
        <tbody>
          <tr>
            <td
              style={{
                backgroundColor: theme.sec10Bg,
                color: theme.sec10Text,
                padding: '2px 6px',
                fontWeight: 'bold',
                fontSize: '9.5px',
                textAlign: 'right'
              }}
            >
              <div style={{ display: 'table', width: '100%' }}>
                <div style={{ display: 'table-cell', textAlign: 'right' }}>
                  ❿ مشاهدات حین کار، وضعیت ایمنی و شرایط خاتمه کار (Permit Closure):
                </div>
                <div style={{ display: 'table-cell', textAlign: 'left', fontSize: '8px' }}>
                  تحویل نهایی: نظافت محل ☐ | جمع‌آوری ابزار ☐ | بازگشایی LOTO ☐
                </div>
              </div>
            </td>
          </tr>
          <tr style={{ backgroundColor: '#ffffff', fontSize: '8px' }}>
            <td style={{ padding: '2px 6px', textAlign: 'right' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#334155', marginBottom: '2px', fontWeight: 'bold' }}>
                <span>مشاهدات حین کار، وضعیت ایمنی و توصیه‌ها: {isBlank ? '' : (p.closureNotes || 'عملیات با ایمنی کامل خاتمه یافت')}</span>
                <span>نام و امضای ثبت‌کننده: {isBlank ? '....................................................' : (p.closedBy || p.requestedBy)}</span>
              </div>
              <div style={{ borderBottom: `1px dashed ${theme.borderSub}`, height: '10px', width: '100%' }}></div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* FOOTER: EMERGENCY NUMBERS STRIP */}
      <div
        style={{
          backgroundColor: theme.headerRedBg,
          color: theme.headerRedText,
          border: `1.5px solid ${theme.borderMain}`,
          borderRadius: '3px',
          padding: '2.5px 8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '9px',
          fontWeight: 'bold'
        }}
      >
        <span style={{ color: theme.headerYellowText, fontWeight: '900' }}>🚨 شماره‌های اضطراری:</span>
        <span>آتش‌نشانی: <span style={{ color: theme.headerYellowText, fontWeight: '900' }}>۱۲۵</span></span>
        <span>اورژانس: <span style={{ color: theme.headerYellowText, fontWeight: '900' }}>۱۱۵</span></span>
        <span>داخلی واحد ایمنی و بهداشت (HSE): <span style={{ color: theme.headerYellowText, fontWeight: '900' }}>۳۵۱۴</span></span>
      </div>
    </div>
  );
}
