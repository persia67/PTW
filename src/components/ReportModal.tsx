import React, { useState } from 'react';
import { Permit } from '../types';
import { X, FileSpreadsheet, Download } from 'lucide-react';

interface ReportModalProps {
  permits: Permit[];
  onClose: () => void;
}

export default function ReportModal({ permits, onClose }: ReportModalProps) {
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
      const dateStr = new Intl.DateTimeFormat('fa-IR', { calendar: 'persian', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(p.createdAt));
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-md flex flex-col">
        <div className="flex justify-between items-center mb-6 border-b-2 border-slate-100 pb-4">
          <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-emerald-600" /> گزارش‌گیری و آمار
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-6 h-6 text-slate-500" />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-3">انتخاب بازه زمانی گزارش:</label>
            <div className="flex flex-col gap-3">
              <label className="flex items-center gap-3 p-3 border-2 border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
                <input 
                  type="radio" 
                  name="period" 
                  value="WEEKLY" 
                  checked={period === 'WEEKLY'} 
                  onChange={() => setPeriod('WEEKLY')} 
                  className="w-5 h-5 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="font-bold text-slate-700">هفتگی (۷ روز گذشته)</span>
              </label>
              
              <label className="flex items-center gap-3 p-3 border-2 border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
                <input 
                  type="radio" 
                  name="period" 
                  value="MONTHLY" 
                  checked={period === 'MONTHLY'} 
                  onChange={() => setPeriod('MONTHLY')} 
                  className="w-5 h-5 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="font-bold text-slate-700">ماهانه (۳۰ روز گذشته)</span>
              </label>
              
              <label className="flex items-center gap-3 p-3 border-2 border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
                <input 
                  type="radio" 
                  name="period" 
                  value="ALL" 
                  checked={period === 'ALL'} 
                  onChange={() => setPeriod('ALL')} 
                  className="w-5 h-5 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="font-bold text-slate-700">کل زمان‌ها</span>
              </label>
            </div>
          </div>

          <button 
            onClick={handleExportCSV}
            className="w-full flex items-center justify-center gap-2 py-4 bg-slate-900 text-white font-black rounded-xl hover:bg-slate-800 transition-colors uppercase tracking-widest shadow-lg shadow-slate-900/20"
          >
            <Download className="w-5 h-5" /> دریافت فایل CSV
          </button>
        </div>
      </div>
    </div>
  );
}
