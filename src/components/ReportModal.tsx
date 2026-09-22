import React, { useState } from 'react';
import { Permit } from '../types';
import { X, FileSpreadsheet, Download, Printer, ShieldCheck } from 'lucide-react';
import { formatJalali } from '../utils/dateUtils';

interface ReportModalProps {
  permits: Permit[];
  onClose: () => void;
  onOpenPrintModal?: () => void;
  onOpenBlankPrintModal?: () => void;
}

export default function ReportModal({ permits, onClose, onOpenPrintModal, onOpenBlankPrintModal }: ReportModalProps) {
  const [period, setPeriod] = useState<'WEEKLY' | 'MONTHLY' | 'ALL'>('MONTHLY');

  const handleExportCSV = () => {
    // 1. Filter permits by time period
    const now = new Date();
    const filteredPermits = permits.filter(p => {
      if (period === 'ALL') return true;
      const createdAt = new Date(p.createdAt);
      const diffTime = Math.abs(now.getTime() - createdAt.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (period === 'WEEKLY') return diffDays <= 7;
      if (period === 'MONTHLY') return diffDays <= 30;
      return true;
    });

    // 2. Aggregate by work type
    const stats: Record<string, number> = {};
    filteredPermits.forEach(p => {
      p.workTypes.forEach(wt => {
        stats[wt] = (stats[wt] || 0) + 1;
      });
    });

    // 3. Generate CSV content
    // We add BOM (Byte Order Mark) for UTF-8 so Excel opens Persian text correctly
    const BOM = '\uFEFF';
    let csvContent = BOM + 'نوع کار,تعداد مجوز صادر شده\n';
    
    Object.entries(stats).forEach(([workType, count]) => {
      csvContent += `"${workType}",${count}\n`;
    });

    csvContent += '\n';
    csvContent += 'لیست مجوزهای صادر شده\n';
    csvContent += 'شماره پرمیت,عنوان کار,متقاضی,مکان,تاریخ ایجاد,وضعیت,انواع کار\n';
    
    filteredPermits.forEach(p => {
      const dateStr = formatJalali(p.createdAt);
      const types = p.workTypes.join(' - ');
      csvContent += `"${p.id}","${p.title}","${p.requestedBy}","${p.location}","${dateStr}","${p.status}","${types}"\n`;
    });

    // 4. Trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    const periodLabel = period === 'WEEKLY' ? 'هفتگی' : period === 'MONTHLY' ? 'ماهانه' : 'کل';
    link.download = `گزارش-پرمیت-${periodLabel}.csv`;
    link.click();
    
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-[#141417] border border-white/15 rounded-xl p-6 w-full max-w-md flex flex-col shadow-2xl">
        <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
          <h3 className="text-lg font-bold text-white uppercase tracking-tight flex items-center gap-2 font-vazir">
            <FileSpreadsheet className="w-5 h-5 text-[#ff4d00]" /> گزارش‌گیری و خروجی آمار
          </h3>
          <button onClick={onClose} className="p-1.5 hover:bg-white/10 rounded-md transition-colors text-white border border-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block font-mono text-xs text-[#ff4d00] font-bold uppercase tracking-wider mb-3">// انتخاب بازه زمانی گزارش:</label>
            <div className="flex flex-col gap-2.5">
              <label className={`flex items-center gap-3 p-3.5 rounded-lg border cursor-pointer transition-all ${period === 'WEEKLY' ? 'border-[#ff4d00] bg-[#ff4d00]/10 text-white shadow-[0_0_10px_rgba(255,77,0,0.15)]' : 'border-white/10 bg-[#0c0c0e] hover:border-white/30 text-white/80'}`}>
                <input 
                  type="radio" 
                  name="period" 
                  value="WEEKLY" 
                  checked={period === 'WEEKLY'} 
                  onChange={() => setPeriod('WEEKLY')} 
                  className="accent-[#ff4d00] w-4 h-4 cursor-pointer"
                />
                <span className="text-sm font-bold">هفتگی (۷ روز گذشته)</span>
              </label>
              
              <label className={`flex items-center gap-3 p-3.5 rounded-lg border cursor-pointer transition-all ${period === 'MONTHLY' ? 'border-[#ff4d00] bg-[#ff4d00]/10 text-white shadow-[0_0_10px_rgba(255,77,0,0.15)]' : 'border-white/10 bg-[#0c0c0e] hover:border-white/30 text-white/80'}`}>
                <input 
                  type="radio" 
                  name="period" 
                  value="MONTHLY" 
                  checked={period === 'MONTHLY'} 
                  onChange={() => setPeriod('MONTHLY')} 
                  className="accent-[#ff4d00] w-4 h-4 cursor-pointer"
                />
                <span className="text-sm font-bold">ماهانه (۳۰ روز گذشته)</span>
              </label>
              
              <label className={`flex items-center gap-3 p-3.5 rounded-lg border cursor-pointer transition-all ${period === 'ALL' ? 'border-[#ff4d00] bg-[#ff4d00]/10 text-white shadow-[0_0_10px_rgba(255,77,0,0.15)]' : 'border-white/10 bg-[#0c0c0e] hover:border-white/30 text-white/80'}`}>
                <input 
                  type="radio" 
                  name="period" 
                  value="ALL" 
                  checked={period === 'ALL'} 
                  onChange={() => setPeriod('ALL')} 
                  className="accent-[#ff4d00] w-4 h-4 cursor-pointer"
                />
                <span className="text-sm font-bold">کل زمان‌ها</span>
              </label>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <button 
              onClick={handleExportCSV}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-black tracking-wider cursor-pointer shadow-lg hover:shadow-[0_0_15px_rgba(255,77,0,0.4)]"
            >
              <Download className="w-4 h-4" /> دریافت فایل اکسل / CSV
            </button>

            {onOpenBlankPrintModal && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenBlankPrintModal();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#ff4d00]/15 hover:bg-[#ff4d00]/25 text-[#ff4d00] border border-[#ff4d00]/40 rounded-lg text-xs font-black transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 text-[#ff4d00]" />
                <span>دانلود و چاپ فرم خام پرمیت (A4)</span>
              </button>
            )}

            {onOpenPrintModal && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPrintModal();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 text-emerald-400" />
                <span>چاپ نسخه‌های A4 پرمیتهای تایید شده (HSE)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
