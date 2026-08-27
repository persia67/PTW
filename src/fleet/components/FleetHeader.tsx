import React from 'react';
import { 
  Server, 
  Activity, 
  Layers, 
  DownloadCloud, 
  Terminal, 
  FileSpreadsheet, 
  ShieldCheck, 
  Cpu, 
  RefreshCw, 
  ArrowLeftRight, 
  Radio
} from 'lucide-react';
import { FleetSummaryMetrics } from '../types';

interface FleetHeaderProps {
  currentTab: 'overview' | 'nodes' | 'updates' | 'logs' | 'reports' | 'commands';
  onSelectTab: (tab: 'overview' | 'nodes' | 'updates' | 'logs' | 'reports' | 'commands') => void;
  metrics: FleetSummaryMetrics;
  onRefresh: () => void;
  onSwitchToPtwClient: () => void;
  isRefreshing?: boolean;
}

export default function FleetHeader({
  currentTab,
  onSelectTab,
  metrics,
  onRefresh,
  onSwitchToPtwClient,
  isRefreshing
}: FleetHeaderProps) {
  return (
    <header className="bg-[#0f1117] border-b border-white/10 text-white sticky top-0 z-40 shadow-xl font-vazir">
      {/* Top Banner */}
      <div className="px-4 md:px-8 py-3 border-b border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div className="flex items-center gap-3.5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#ff4d00] text-black font-black rounded font-mono text-sm tracking-wider flex items-center gap-1.5 shadow-lg shadow-[#ff4d00]/20">
              <Server className="w-4 h-4" />
              <span>FLEET // COMMAND</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm md:text-base font-black text-white">
                  سامانه فرماندهی و مدیریت متمرکز نرم‌افزارهای پرمیت (PTW Fleet Manager)
                </h1>
                <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[0.65rem] font-mono px-2 py-0.5 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  MASTER V3.0
                </span>
              </div>
              <p className="text-[0.65rem] text-white/50 font-mono">
                DANIAL STEEL INDUSTRIAL COMPLEX • REMOTE CLIENT CONTROLLER & TELEMETRY HUB
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls & Mode Switcher */}
        <div className="flex items-center gap-2.5 w-full md:w-auto justify-between md:justify-end">
          {/* Quick Fleet Metrics Pills */}
          <div className="hidden lg:flex items-center gap-2 bg-black/40 border border-white/10 px-3 py-1.5 rounded text-[0.7rem] font-mono">
            <span className="text-emerald-400 flex items-center gap-1">
              <Radio className="w-3 h-3 text-emerald-400" />
              {metrics.onlineNodes} کلاینت آنلاین
            </span>
            <span className="text-white/30">|</span>
            <span className="text-amber-400">
              {metrics.activePermitsAcrossFleet} پرمیت فعال
            </span>
            <span className="text-white/30">|</span>
            <span className={metrics.criticalErrorsCount > 0 ? 'text-rose-400 animate-pulse font-bold' : 'text-white/60'}>
              {metrics.criticalErrorsCount} خطای بررسی‌نشده
            </span>
          </div>

          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded text-white/80 hover:text-white cursor-pointer transition-colors"
            title="به‌روزرسانی داده‌های تله‌متری کلاینت‌ها"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#ff4d00]' : ''}`} />
          </button>

          {/* Switch to PTW Client App Button */}
          <button
            onClick={onSwitchToPtwClient}
            className="px-3 py-1.5 bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-300 text-xs font-bold rounded cursor-pointer transition-all flex items-center gap-1.5"
            title="بازگشت به محیط کلاینت صدور مجوز کار دانیال استیل"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-sky-400" />
            <span>سوئیچ به «نرم‌افزار صدور پرمیت»</span>
          </button>
        </div>
      </div>

      {/* Tabs Navigation Bar */}
      <div className="px-4 md:px-8 flex items-center gap-1 overflow-x-auto py-1.5 scrollbar-none bg-[#090a0d]">
        <button
          onClick={() => onSelectTab('overview')}
          className={`px-4 py-2 rounded text-xs font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            currentTab === 'overview'
              ? 'bg-[#ff4d00] text-black shadow-md'
              : 'text-white/70 hover:text-white hover:bg-white/5'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>داشبورد فرماندهی (Overview)</span>
        </button>

        <button
          onClick={() => onSelectTab('nodes')}
          className={`px-4 py-2 rounded text-xs font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            currentTab === 'nodes'
              ? 'bg-[#ff4d00] text-black shadow-md'
              : 'text-white/70 hover:text-white hover:bg-white/5'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>مدیریت کلاینت‌ها و سریال‌ها ({metrics.totalNodes})</span>
        </button>

        <button
          onClick={() => onSelectTab('updates')}
          className={`px-4 py-2 rounded text-xs font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            currentTab === 'updates'
              ? 'bg-[#ff4d00] text-black shadow-md'
              : 'text-white/70 hover:text-white hover:bg-white/5'
          }`}
        >
          <DownloadCloud className="w-4 h-4" />
          <span>مرکز انتشار و ارسال آپدیت (OTA)</span>
          {metrics.pendingUpdatesCount > 0 && (
            <span className="px-1.5 py-0.2 text-[0.6rem] bg-amber-400 text-black font-bold rounded-full">
              {metrics.pendingUpdatesCount}
            </span>
          )}
        </button>

        <button
          onClick={() => onSelectTab('logs')}
          className={`px-4 py-2 rounded text-xs font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            currentTab === 'logs'
              ? 'bg-[#ff4d00] text-black shadow-md'
              : 'text-white/70 hover:text-white hover:bg-white/5'
          }`}
        >
          <Terminal className="w-4 h-4" />
          <span>لاگ‌ها و خطاهای کلاینت‌ها (Diagnostics)</span>
          {metrics.criticalErrorsCount > 0 && (
            <span className="px-1.5 py-0.2 text-[0.6rem] bg-rose-500 text-white font-bold rounded-full animate-pulse">
              {metrics.criticalErrorsCount}
            </span>
          )}
        </button>

        <button
          onClick={() => onSelectTab('reports')}
          className={`px-4 py-2 rounded text-xs font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            currentTab === 'reports'
              ? 'bg-[#ff4d00] text-black shadow-md'
              : 'text-white/70 hover:text-white hover:bg-white/5'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>گزارش‌گیری متمرکز و تبادل داده</span>
        </button>

        <button
          onClick={() => onSelectTab('commands')}
          className={`px-4 py-2 rounded text-xs font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            currentTab === 'commands'
              ? 'bg-[#ff4d00] text-black shadow-md'
              : 'text-white/70 hover:text-white hover:bg-white/5'
          }`}
        >
          <Cpu className="w-4 h-4" />
          <span>فرامین و کنترل از راه دور</span>
        </button>
      </div>
    </header>
  );
}
