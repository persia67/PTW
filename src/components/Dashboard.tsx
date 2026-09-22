import React, { useState, useRef } from 'react';
import { Permit, PermitStatus, DatabaseConfig } from '../types';
import { 
  PlusCircle, FileText, Search, Clock, CheckCircle, XCircle, Archive, 
  FileSpreadsheet, Lock, HardDrive, RefreshCw, Upload, Download, 
  ArrowLeftRight, ShieldCheck, Check, Layers, AlertCircle, FileCheck, Printer
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import ReportModal from './ReportModal';
import ApprovedPermitsPrintModal from './ApprovedPermitsPrintModal';
import BlankPermitPrintModal from './BlankPermitPrintModal';
import { formatJalali } from '../utils/dateUtils';

interface DashboardProps {
  permits: Permit[];
  dbConfig?: DatabaseConfig;
  onCreateNew: () => void;
  onViewPermit: (id: string) => void;
  onExportSharedDrive?: () => void;
  onImportSharedDrive?: (jsonContent: string) => { success: boolean; count?: number; error?: string };
}

const statusMap: Partial<Record<PermitStatus, { label: string, color: string, icon: React.ReactNode }>> = {
  draft: { label: 'پیش‌نویس اولیه', color: 'bg-white/5 text-white/70 border border-white/10', icon: <FileText className="w-3.5 h-3.5" /> },
  pending_supervisor: { label: 'در انتظار تایید سرپرست', color: 'bg-amber-500/10 text-amber-400 border border-amber-500/30', icon: <Clock className="w-3.5 h-3.5" /> },
  pending_hse: { label: 'در انتظار کارشناس HSE', color: 'bg-sky-500/10 text-sky-400 border border-sky-500/30', icon: <Clock className="w-3.5 h-3.5" /> },
  pending_area_owner: { label: 'در انتظار صاحب منطقه/مدیر', color: 'bg-purple-500/10 text-purple-300 border border-purple-500/30', icon: <Clock className="w-3.5 h-3.5" /> },
  approved: { label: 'تایید و صادر شده', color: 'bg-[#00ffaa]/10 text-[#00ffaa] border border-[#00ffaa]/30', icon: <CheckCircle className="w-3.5 h-3.5" /> },
  rejected: { label: 'رد / لغو شده', color: 'bg-rose-500/10 text-rose-400 border border-rose-500/30', icon: <XCircle className="w-3.5 h-3.5" /> },
  expired: { label: 'منقضی شده', color: 'bg-white/5 text-white/40 border border-white/10', icon: <Archive className="w-3.5 h-3.5" /> },
  DRAFT: { label: 'مرحله ۱: پیش‌نویس متقاضی', color: 'bg-white/5 text-white/70 border border-white/10', icon: <FileText className="w-3.5 h-3.5" /> },
  PENDING: { label: 'مرحله ۲ و ۳: در انتظار بررسی و صادرکننده', color: 'bg-amber-500/10 text-amber-400 border border-amber-500/30 shadow-[0_0_8px_rgba(245,158,11,0.15)]', icon: <Clock className="w-3.5 h-3.5" /> },
  PENDING_SUPERVISOR: { label: 'در انتظار سرپرست', color: 'bg-amber-500/10 text-amber-400 border border-amber-500/30', icon: <Clock className="w-3.5 h-3.5" /> },
  PENDING_HSE: { label: 'در انتظار HSE', color: 'bg-sky-500/10 text-sky-400 border border-sky-500/30', icon: <Clock className="w-3.5 h-3.5" /> },
  PENDING_AREA_OWNER: { label: 'در انتظار مدیریت', color: 'bg-purple-500/10 text-purple-300 border border-purple-500/30', icon: <Clock className="w-3.5 h-3.5" /> },
  APPROVED: { label: 'تایید نهایی / صادر شده', color: 'bg-[#00ffaa]/10 text-[#00ffaa] border border-[#00ffaa]/30', icon: <CheckCircle className="w-3.5 h-3.5" /> },
  REJECTED: { label: 'رد شده', color: 'bg-rose-500/10 text-rose-400 border border-rose-500/30', icon: <XCircle className="w-3.5 h-3.5" /> },
  EXPIRED: { label: 'منقضی شده', color: 'bg-white/5 text-white/40 border border-white/10', icon: <Archive className="w-3.5 h-3.5" /> },
  ACTIVE: { label: 'تایید نهایی / در حال اجرا', color: 'bg-[#00ffaa]/10 text-[#00ffaa] border border-[#00ffaa]/30 shadow-[0_0_10px_rgba(0,255,170,0.15)]', icon: <CheckCircle className="w-3.5 h-3.5" /> },
  EXTENDED: { label: 'تمدید شده', color: 'bg-sky-500/10 text-sky-400 border border-sky-500/30', icon: <Clock className="w-3.5 h-3.5" /> },
  CANCELLED: { label: 'ابطال شده', color: 'bg-[#ff4d00]/10 text-[#ff4d00] border border-[#ff4d00]/30', icon: <XCircle className="w-3.5 h-3.5" /> },
  CLOSED: { label: 'خاتمه یافته / بایگانی', color: 'bg-white/5 text-white/40 border border-white/10', icon: <Archive className="w-3.5 h-3.5" /> },
};

const getStatusBadge = (status?: string) => {
  const key = (status || 'DRAFT') as PermitStatus;
  return statusMap[key] || { label: status || 'نامشخص', color: 'bg-white/5 text-white/70 border border-white/10', icon: <FileText className="w-3.5 h-3.5" /> };
};

type CirculationStageFilter = 'ALL' | 'STAGE_1' | 'STAGE_2' | 'STAGE_3' | 'STAGE_4';

export default function Dashboard({ 
  permits, 
  dbConfig,
  onCreateNew, 
  onViewPermit,
  onExportSharedDrive,
  onImportSharedDrive
}: DashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<PermitStatus | 'ALL'>('ALL');
  const [stageFilter, setStageFilter] = useState<CirculationStageFilter>('ALL');
  const [showReportModal, setShowReportModal] = useState(false);
  const [showApprovedPrintModal, setShowApprovedPrintModal] = useState(false);
  const [showBlankPermitModal, setShowBlankPermitModal] = useState(false);
  const [importMessage, setImportMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to determine circulation stage of a permit
  const getPermitStage = (p: Permit): 1 | 2 | 3 | 4 => {
    if (p.status === 'CLOSED' || p.status === 'ACTIVE' || p.status === 'EXTENDED') return 4;
    if (p.foremanSignature || p.status === 'PENDING') {
      if (p.hseSignature) return 4;
      if (p.foremanSignature) return 3; // Awaiting HSE
      return 2; // Awaiting Foreman/Issuer
    }
    return 1; // Draft / Applicant
  };

  const filteredPermits = permits.filter((p) => {
    const matchesSearch = p.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.requestedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.workTypes.join(' ').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || p.status === filterStatus;

    let matchesStage = true;
    const stage = getPermitStage(p);
    if (stageFilter === 'STAGE_1') matchesStage = stage === 1;
    if (stageFilter === 'STAGE_2') matchesStage = stage === 2;
    if (stageFilter === 'STAGE_3') matchesStage = stage === 3;
    if (stageFilter === 'STAGE_4') matchesStage = stage === 4;

    return matchesSearch && matchesStatus && matchesStage;
  });

  const stage1Count = permits.filter(p => getPermitStage(p) === 1).length;
  const stage2Count = permits.filter(p => getPermitStage(p) === 2).length;
  const stage3Count = permits.filter(p => getPermitStage(p) === 3).length;
  const stage4Count = permits.filter(p => getPermitStage(p) === 4).length;

  const activeCount = permits.filter(p => p.status === 'ACTIVE' || p.status === 'EXTENDED' || p.status === 'approved').length;
  const closedCount = permits.filter(p => p.status === 'CLOSED' || p.status === 'CANCELLED').length;
  const pendingCount = permits.filter(p => p.status === 'PENDING' || p.status === 'DRAFT' || p.status === 'pending_supervisor' || p.status === 'pending_hse' || p.status === 'pending_area_owner').length;
  const lotoActiveCount = permits.filter(p => p.loto.required && p.loto.status === 'LOCKED').length;
  const expiredCount = permits.filter(p => {
    if (p.status === 'CLOSED' || p.status === 'CANCELLED') return false;
    if (p.status === 'EXPIRED' || p.status === 'expired') return true;
    const end = p.extendedUntil ? new Date(p.extendedUntil) : new Date(p.endTime);
    return new Date() > end;
  }).length;

  const padNum = (num: number) => num < 10 ? `0${num}` : `${num}`;

  const chartData = [
    { name: 'در حال اجرا', value: activeCount, color: 'var(--success)' },
    { name: 'در انتظار', value: pendingCount, color: 'var(--warning)' },
    { name: 'خاتمه یافته', value: closedCount, color: 'var(--ink-muted)' },
  ].filter(d => d.value > 0);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onImportSharedDrive) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const res = onImportSharedDrive(content);
      if (res.success) {
        setImportMessage({ type: 'success', text: `تعداد ${res.count} پرمیت با موفقیت از فایل درایو مشترک همگام‌سازی و بارگذاری شد.` });
      } else {
        setImportMessage({ type: 'error', text: res.error || 'خطا در خواندن فایل درایو مشترک.' });
      }
      setTimeout(() => setImportMessage(null), 5000);
    };
    reader.readAsText(file);
  };

  return (
    <div className="w-full flex flex-col gap-6 dir-rtl">
      
      {/* Shared Drive & Inter-Department Circulation Status Banner */}
      <div className="p-4 bg-[var(--surface)] border border-[var(--border)] rounded-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[var(--accent)]/15 border border-[var(--accent)]/30 rounded text-[var(--accent)] shrink-0">
            <HardDrive className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-[var(--ink)] font-vazir">
                درایو مشترک شبکه و گردش کار بین‌واحدی (Public Share Circulation)
              </h2>
              <span className="text-[0.6rem] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-bold">
                همگام‌سازی زنده فعال است
              </span>
            </div>
            <p className="text-[0.7rem] text-[var(--ink-muted)] mt-0.5 font-vazir leading-relaxed">
              فرم‌های ثبت‌شده توسط واحد متقاضی (تولید/نت) بلافاصله در درایو مشترک <code className="text-[var(--accent)] font-mono">{dbConfig?.sharedDrivePath || '\\\\HSE-SERVER\\PTW_ShareData\\permits.json'}</code> قرار گرفته و جهت بررسی و تایید توسط صادرکننده، واحد ایمنی HSE و مدیریت قابل مشاهده می‌باشند.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
          <button
            type="button"
            onClick={() => setShowBlankPermitModal(true)}
            className="px-3 py-1.5 bg-[#ff4d00]/15 hover:bg-[#ff4d00]/25 text-[#ff4d00] border border-[#ff4d00]/50 text-xs font-black flex items-center gap-1.5 rounded cursor-pointer transition-all shadow-sm active:scale-95"
            title="دانلود و چاپ برگه A4 فرم خام پرمیت کار جهت تکمیل دستی در سایت"
          >
            <FileText className="w-3.5 h-3.5 text-[#ff4d00]" />
            <span>دانلود / چاپ فرم خام پرمیت (A4)</span>
          </button>

          <button
            type="button"
            onClick={onExportSharedDrive}
            className="btn-outline px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 rounded cursor-pointer"
            title="ذخیره و به‌روزرسانی نسخه فرم‌ها در درایو مشترک شبکه"
          >
            <Download className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>خروجی درایو مشترک (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-primary px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 rounded cursor-pointer shadow-sm"
            title="بازخوانی فرم‌ها از درایو مشترک واحد ایمنی"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>بارگذاری از درایو مشترک</span>
          </button>
          
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            accept=".json" 
            className="hidden" 
          />
        </div>
      </div>

      {importMessage && (
        <div className={`p-3 rounded text-xs font-bold flex items-center gap-2 font-vazir ${
          importMessage.type === 'success' 
            ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300' 
            : 'bg-red-500/15 border border-red-500/30 text-red-300'
        }`}>
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{importMessage.text}</span>
        </div>
      )}

      {/* 4-Stage Circulation Filter Tabs */}
      <div className="bg-[var(--surface)] border border-[var(--border)] p-3 rounded-sm">
        <div className="text-xs font-bold text-[var(--ink-muted)] mb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[var(--accent)]">
            <Layers className="w-4 h-4" /> فیلتر بر اساس ۴ مرحله گردش کار پرمیت (Circulation Stages):
          </span>
          <span className="text-[0.65rem] font-mono">۴-STAGE INTER-DEPARTMENTAL WORKFLOW</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-vazir text-xs">
          <button
            type="button"
            onClick={() => setStageFilter('ALL')}
            className={`p-2 rounded text-center font-bold border cursor-pointer transition-colors ${
              stageFilter === 'ALL'
                ? 'bg-[var(--accent)] text-black border-[var(--accent)] font-black'
                : 'bg-[var(--bg)] text-[var(--ink-muted)] border-[var(--border)] hover:text-white'
            }`}
          >
            همه مراحل ({permits.length})
          </button>

          <button
            type="button"
            onClick={() => setStageFilter('STAGE_1')}
            className={`p-2 rounded text-right font-bold border cursor-pointer transition-colors flex flex-col justify-between ${
              stageFilter === 'STAGE_1'
                ? 'bg-amber-500/20 text-amber-300 border-amber-500'
                : 'bg-[var(--bg)] text-[var(--ink-muted)] border-[var(--border)] hover:text-white'
            }`}
          >
            <div className="text-[0.65rem] font-mono text-amber-400">مرحله ۱ (متقاضی)</div>
            <div className="text-xs font-bold text-white flex items-center justify-between mt-1">
              <span>درخواست اولیه</span>
              <span className="bg-amber-500/30 text-amber-300 px-1.5 py-0.2 rounded font-mono">{stage1Count}</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStageFilter('STAGE_2')}
            className={`p-2 rounded text-right font-bold border cursor-pointer transition-colors flex flex-col justify-between ${
              stageFilter === 'STAGE_2'
                ? 'bg-sky-500/20 text-sky-300 border-sky-500'
                : 'bg-[var(--bg)] text-[var(--ink-muted)] border-[var(--border)] hover:text-white'
            }`}
          >
            <div className="text-[0.65rem] font-mono text-sky-400">مرحله ۲ (صادرکننده/فورمن)</div>
            <div className="text-xs font-bold text-white flex items-center justify-between mt-1">
              <span>بررسی LOTO و فنی</span>
              <span className="bg-sky-500/30 text-sky-300 px-1.5 py-0.2 rounded font-mono">{stage2Count}</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStageFilter('STAGE_3')}
            className={`p-2 rounded text-right font-bold border cursor-pointer transition-colors flex flex-col justify-between ${
              stageFilter === 'STAGE_3'
                ? 'bg-purple-500/20 text-purple-300 border-purple-500'
                : 'bg-[var(--bg)] text-[var(--ink-muted)] border-[var(--border)] hover:text-white'
            }`}
          >
            <div className="text-[0.65rem] font-mono text-purple-400">مرحله ۳ (واحد HSE)</div>
            <div className="text-xs font-bold text-white flex items-center justify-between mt-1">
              <span>تاییدیه و سنجش گاز</span>
              <span className="bg-purple-500/30 text-purple-300 px-1.5 py-0.2 rounded font-mono">{stage3Count}</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStageFilter('STAGE_4')}
            className={`p-2 rounded text-right font-bold border cursor-pointer transition-colors flex flex-col justify-between ${
              stageFilter === 'STAGE_4'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500'
                : 'bg-[var(--bg)] text-[var(--ink-muted)] border-[var(--border)] hover:text-white'
            }`}
          >
            <div className="text-[0.65rem] font-mono text-emerald-400">مرحله ۴ (اجرا / اختتام)</div>
            <div className="text-xs font-bold text-white flex items-center justify-between mt-1">
              <span>تایید نهایی / خاتمه</span>
              <span className="bg-emerald-500/30 text-emerald-300 px-1.5 py-0.2 rounded font-mono">{stage4Count}</span>
            </div>
          </button>
        </div>
      </div>

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Sidebar: QUICK ACTIONS, CATEGORIES, DISTRIBUTION */}
        <aside className="lg:col-span-3 flex flex-col gap-6 order-2 lg:order-1 bg-[var(--surface)] p-5 border border-[var(--border)] rounded-sm">
          <div>
            <div className="section-label">01 // QUICK ACTIONS</div>
            <div className="flex flex-col gap-2.5">
              <button
                onClick={onCreateNew}
                className="btn-primary w-full p-3 rounded-sm text-center text-xs font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <PlusCircle className="w-4 h-4" />
                <span>صدور پرمیت جدید (PTW)</span>
              </button>

              <button
                onClick={() => setShowBlankPermitModal(true)}
                className="w-full p-2.5 bg-[#ff4d00]/15 hover:bg-[#ff4d00]/25 text-[#ff4d00] border border-[#ff4d00]/40 rounded-sm text-center text-xs font-black tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm"
                title="دانلود و چاپ فرم خام پرمیت در یک برگه A4 جهت پر کردن دستی در کارگاه"
              >
                <FileText className="w-4 h-4 text-[#ff4d00]" />
                <span>دانلود فرم خام پرمیت (A4)</span>
              </button>

              <button
                onClick={() => setShowApprovedPrintModal(true)}
                className="w-full p-2.5 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 rounded-sm text-center text-xs font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm"
                title="چاپ و دانلود نسخه کاغذی A4 پرمیتهای امضا شده جهت واحد HSE"
              >
                <Printer className="w-4 h-4 text-emerald-400" />
                <span>چاپ پرمیتهای تایید شده (HSE)</span>
              </button>

              <button
                onClick={() => setShowReportModal(true)}
                className="btn-outline w-full p-2.5 rounded-sm text-center text-xs font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-[var(--accent)]" />
                <span>خروجی اکسل / CSV</span>
              </button>
            </div>
          </div>

          <div>
            <div className="section-label">02 // CATEGORIES</div>
            <div className="flex flex-col gap-1 font-mono text-xs">
              <div
                onClick={() => setFilterStatus('ALL')}
                className={`flex justify-between items-center p-2.5 rounded-sm cursor-pointer transition-colors ${
                  filterStatus === 'ALL' ? 'bg-[var(--accent)]/10 text-[var(--accent)] font-bold border-r-2 border-[var(--accent)]' : 'hover:bg-[var(--ink-faint)] text-[var(--ink)]'
                }`}
              >
                <span>همه پرمیت‌ها</span>
                <span className="opacity-60">{permits.length}</span>
              </div>
              <div
                onClick={() => setFilterStatus('ACTIVE')}
                className={`flex justify-between items-center p-2.5 rounded-sm cursor-pointer transition-colors ${
                  filterStatus === 'ACTIVE' ? 'bg-[var(--success)]/10 text-[var(--success)] font-bold border-r-2 border-[var(--success)]' : 'hover:bg-[var(--ink-faint)] text-[var(--ink)]'
                }`}
              >
                <span>در حال اجرا</span>
                <span className="opacity-60">{activeCount}</span>
              </div>
              <div
                onClick={() => setFilterStatus('PENDING')}
                className={`flex justify-between items-center p-2.5 rounded-sm cursor-pointer transition-colors ${
                  filterStatus === 'PENDING' ? 'bg-[var(--warning)]/10 text-[var(--warning)] font-bold border-r-2 border-[var(--warning)]' : 'hover:bg-[var(--ink-faint)] text-[var(--ink)]'
                }`}
              >
                <span>در انتظار تایید</span>
                <span className="opacity-60">{pendingCount}</span>
              </div>
              <div
                onClick={() => setFilterStatus('CLOSED')}
                className={`flex justify-between items-center p-2.5 rounded-sm cursor-pointer transition-colors ${
                  filterStatus === 'CLOSED' ? 'bg-[var(--ink-muted)]/10 text-[var(--ink-muted)] font-bold border-r-2 border-[var(--ink-muted)]' : 'hover:bg-[var(--ink-faint)] text-[var(--ink)]'
                }`}
              >
                <span>خاتمه یافته</span>
                <span className="opacity-60">{closedCount}</span>
              </div>
            </div>
          </div>

          <div>
            <div className="section-label">03 // DISTRIBUTION</div>
            <div className="h-44 border border-[var(--border)] rounded-sm bg-[var(--bg)] flex items-center justify-center p-2">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={30}
                      outerRadius={50}
                      paddingAngle={4}
                      dataKey="value"
                      stroke="var(--bg)"
                      strokeWidth={2}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', borderRadius: '4px', fontSize: '11px', color: 'var(--ink)' }}
                      itemStyle={{ color: 'var(--ink)' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'JetBrains Mono' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <span className="font-mono text-[0.7rem] text-[var(--ink-muted)] uppercase">[ VECTOR_CHART_LAYER_01 ]</span>
              )}
            </div>
          </div>
        </aside>

        {/* Content Section: METRIC ROW, SEARCH BAR, TABLE */}
        <section className="lg:col-span-9 flex flex-col gap-6 order-1 lg:order-2">
          {/* Metric Row */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="metric-item">
              <span className="metric-title">کل پرمیت‌ها</span>
              <span className="metric-value">{padNum(permits.length)}</span>
            </div>
            <div className="metric-item">
              <span className="metric-title">پرمیت‌های فعال</span>
              <span className="metric-value" style={{ color: 'var(--success)' }}>{padNum(activeCount)}</span>
            </div>
            <div className="metric-item">
              <span className="metric-title">منقضی / نیازمند بستن</span>
              <span className="metric-value" style={{ color: expiredCount > 0 ? '#ff3366' : 'var(--ink-muted)' }}>{padNum(expiredCount)}</span>
            </div>
            <div className="metric-item">
              <span className="metric-title">قفل LOTO فعال</span>
              <span className="metric-value" style={{ color: 'var(--danger)' }}>{padNum(lotoActiveCount)}</span>
            </div>
            <div className="metric-item col-span-2 sm:col-span-1">
              <span className="metric-title">در انتظار بررسی</span>
              <span className="metric-value" style={{ color: 'var(--warning)' }}>{padNum(pendingCount)}</span>
            </div>
          </div>

          {/* Search Bar */}
          <div className="search-bar">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
            >
              <option value="ALL">// STATUS: ALL</option>
              {Object.entries(statusMap).map(([key, value]) => (
                <option key={key} value={key}>// STATUS: {value.label.toUpperCase()}</option>
              ))}
            </select>
            <input 
              type="text" 
              placeholder="جستجو در دیتابیس مجوزها (کد، عنوان، واحد، درخواست‌کننده...)" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Table Container */}
          <div className="table-container">
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--ink-muted)] font-mono text-[0.65rem] border-b border-[var(--border)] uppercase">
                    <th className="p-3.5 tracking-wider font-bold">ID_CODE</th>
                    <th className="p-3.5 tracking-wider font-bold">OPERATIONAL_TITLE</th>
                    <th className="p-3.5 tracking-wider font-bold">LOCATION_UNIT</th>
                    <th className="p-3.5 tracking-wider font-bold">CIRCULATION_STAGE</th>
                    <th className="p-3.5 tracking-wider font-bold">LOTO_TAG</th>
                    <th className="p-3.5 tracking-wider font-bold">STATUS</th>
                    <th className="p-3.5 tracking-wider font-bold text-right">تاریخ ثبت (شمسی)</th>
                    <th className="p-3.5 tracking-wider font-bold text-center">چاپ A4</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {filteredPermits.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-12 text-center text-[var(--ink-muted)] font-mono text-xs uppercase tracking-widest">
                        هیچ پرمیتی با شرایط فیلتر یا جستجو یافت نشد
                      </td>
                    </tr>
                  ) : (
                    filteredPermits.map((permit) => {
                      const statusInfo = statusMap[permit.status];
                      const stage = getPermitStage(permit);
                      return (
                        <tr 
                          key={permit.id} 
                          onClick={() => onViewPermit(permit.id)}
                          className="hover:bg-[var(--ink-faint)] cursor-pointer transition-colors group"
                        >
                          <td className="p-3.5 font-mono font-bold text-[var(--accent)]">
                            {permit.id}
                          </td>
                          <td className="p-3.5 font-bold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                            {permit.title}
                          </td>
                          <td className="p-3.5 text-[var(--ink-muted)] text-xs">
                            {permit.location}
                          </td>
                          <td className="p-3.5 font-vazir text-xs">
                            <span className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded text-[0.65rem] ${
                              stage === 1 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                              stage === 2 ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30' :
                              stage === 3 ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
                              'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            }`}>
                              <span>مرحله {stage}:</span>
                              <span>
                                {stage === 1 ? '۱. واحد متقاضی' :
                                 stage === 2 ? '۲. فورمن شیفت' :
                                 stage === 3 ? '۳. واحد HSE' : '۴. تایید/اجرا'}
                              </span>
                            </span>
                          </td>
                          <td className="p-3.5">
                            {permit.loto.required ? (
                              permit.loto.status === 'LOCKED' ? (
                                <span className="pill text-[var(--danger)] border-[var(--danger)]">
                                  <Lock className="w-3 h-3" /> LOCKED
                                </span>
                              ) : permit.loto.status === 'UNLOCKED' ? (
                                <span className="pill text-[var(--success)] border-[var(--success)]">
                                  UNLOCKED
                                </span>
                              ) : (
                                <span className="pill text-[var(--warning)] border-[var(--warning)]">
                                  REQUIRED
                                </span>
                              )
                            ) : (
                              <span className="pill text-[var(--ink-muted)] opacity-50">N/A</span>
                            )}
                          </td>
                          <td className="p-3.5">
                            {(() => {
                              const isClosed = permit.status === 'CLOSED' || permit.status === 'CANCELLED';
                              const end = permit.extendedUntil ? new Date(permit.extendedUntil) : new Date(permit.endTime);
                              const isOverdue = !isClosed && (new Date() > end || permit.status === 'EXPIRED' || permit.status === 'expired');
                              return (
                                <div className="flex flex-col gap-1 items-start">
                                  <span className={`pill ${statusInfo.color}`}>
                                    {statusInfo.label}
                                  </span>
                                  {isOverdue && (
                                    <span className="inline-flex items-center gap-1 text-[0.6rem] font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse">
                                      ⚠️ منقضی (بستن)
                                    </span>
                                  )}
                                </div>
                              );
                            })()}
                          </td>
                          <td className="p-3.5 text-[var(--ink-muted)] font-vazir text-xs dir-rtl text-right font-medium">
                            {formatJalali(permit.createdAt, { includeTime: true })}
                          </td>
                          <td className="p-3.5 text-center">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onViewPermit(permit.id);
                              }}
                              className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 rounded text-xs transition-colors cursor-pointer inline-flex items-center gap-1"
                              title="چاپ مستقیم این پرمیت"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span className="text-[0.65rem] font-bold">چاپ</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>

      {showReportModal && (
        <ReportModal 
          permits={permits}
          onClose={() => setShowReportModal(false)}
          onOpenPrintModal={() => setShowApprovedPrintModal(true)}
          onOpenBlankPrintModal={() => setShowBlankPermitModal(true)}
        />
      )}

      {showApprovedPrintModal && (
        <ApprovedPermitsPrintModal
          permits={permits}
          onClose={() => setShowApprovedPrintModal(false)}
          onSelectPermitForFullView={(id) => onViewPermit(id)}
        />
      )}

      {showBlankPermitModal && (
        <BlankPermitPrintModal
          onClose={() => setShowBlankPermitModal(false)}
        />
      )}
    </div>
  );
}

