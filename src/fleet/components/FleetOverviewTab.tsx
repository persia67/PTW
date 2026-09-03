import React from 'react';
import { 
  Server, 
  Wifi, 
  WifiOff, 
  Radio, 
  Cpu, 
  HardDrive, 
  ShieldCheck, 
  Lock, 
  AlertTriangle, 
  DownloadCloud, 
  Terminal, 
  Clock, 
  Send, 
  CheckCircle2, 
  ChevronRight,
  TrendingUp,
  Zap,
  RefreshCw
} from 'lucide-react';
import { ClientNode, ClientLog, UpdatePackage, FleetSummaryMetrics } from '../types';

interface FleetOverviewTabProps {
  nodes: ClientNode[];
  logs: ClientLog[];
  updates: UpdatePackage[];
  metrics: FleetSummaryMetrics;
  onNavigateToTab: (tab: 'nodes' | 'updates' | 'logs' | 'reports' | 'commands') => void;
  onSelectNode: (node: ClientNode) => void;
  onTriggerQuickAction: (actionType: string) => void;
}

export default function FleetOverviewTab({
  nodes,
  logs,
  updates,
  metrics,
  onNavigateToTab,
  onSelectNode,
  onTriggerQuickAction
}: FleetOverviewTabProps) {
  const activeUpdate = updates.find(u => u.rolloutStatus === 'ROLLING_OUT' || u.rolloutStatus === 'PUBLISHED');
  const recentErrors = logs.filter(l => l.level === 'ERROR' || l.level === 'WARN' || l.level === 'FATAL').slice(0, 4);

  return (
    <div className="space-y-6 font-vazir">
      {/* 1. Hero KPI Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
        {/* Total Nodes */}
        <div className="bg-[#12141c] border border-white/10 p-4 rounded-md shadow-lg relative overflow-hidden group hover:border-[#ff4d00]/50 transition-all">
          <div className="flex items-center justify-between text-white/50 text-xs mb-2">
            <span>کل کلاینت‌های مستقر</span>
            <Server className="w-4 h-4 text-[#ff4d00]" />
          </div>
          <div className="text-2xl font-black text-white font-mono">{metrics.totalNodes}</div>
          <div className="text-[0.65rem] text-emerald-400 mt-1 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>{metrics.onlineNodes} کلاینت آنلاین و پاسخگو</span>
          </div>
        </div>

        {/* Online / Offline Status */}
        <div className="bg-[#12141c] border border-white/10 p-4 rounded-md shadow-lg relative overflow-hidden group hover:border-emerald-500/50 transition-all">
          <div className="flex items-center justify-between text-white/50 text-xs mb-2">
            <span>وضعیت ارتباط شبکه</span>
            <Radio className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono">
            {Math.round((metrics.onlineNodes / (metrics.totalNodes || 1)) * 100)}%
          </div>
          <div className="text-[0.65rem] text-white/60 mt-1">
            {metrics.offlineNodes > 0 ? (
              <span className="text-rose-400 font-bold">⚠️ {metrics.offlineNodes} ایستگاه قطع ارتباط</span>
            ) : (
              'کلیه ایستگاه‌ها متصل'
            )}
          </div>
        </div>

        {/* Active Permits in Plant */}
        <div className="bg-[#12141c] border border-white/10 p-4 rounded-md shadow-lg relative overflow-hidden group hover:border-sky-500/50 transition-all">
          <div className="flex items-center justify-between text-white/50 text-xs mb-2">
            <span>پرمیت‌های فعال کارخانه</span>
            <ShieldCheck className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-black text-sky-400 font-mono">{metrics.activePermitsAcrossFleet}</div>
          <div className="text-[0.65rem] text-white/60 mt-1">
            در حال اجرا در خطوط مختلف
          </div>
        </div>

        {/* LOTO Locks Active */}
        <div className="bg-[#12141c] border border-white/10 p-4 rounded-md shadow-lg relative overflow-hidden group hover:border-amber-500/50 transition-all">
          <div className="flex items-center justify-between text-white/50 text-xs mb-2">
            <span>قفل‌های LOTO فعال</span>
            <Lock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono">{metrics.activeLotoLocksAcrossFleet}</div>
          <div className="text-[0.65rem] text-amber-300/80 mt-1">
            ایزولاسیون مکانیکی/برقی
          </div>
        </div>

        {/* Updates Pending */}
        <div className="bg-[#12141c] border border-white/10 p-4 rounded-md shadow-lg relative overflow-hidden group hover:border-indigo-500/50 transition-all cursor-pointer"
             onClick={() => onNavigateToTab('updates')}>
          <div className="flex items-center justify-between text-white/50 text-xs mb-2">
            <span>آپدیت‌های در انتظار</span>
            <DownloadCloud className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-indigo-300 font-mono">{metrics.pendingUpdatesCount}</div>
          <div className="text-[0.65rem] text-indigo-400/80 mt-1">
            {metrics.pendingUpdatesCount > 0 ? 'نیاز به ارتقا به v3.2.0' : 'تمام کلاینت‌ها به‌روز'}
          </div>
        </div>

        {/* Critical Errors / Logs */}
        <div className="bg-[#12141c] border border-white/10 p-4 rounded-md shadow-lg relative overflow-hidden group hover:border-rose-500/50 transition-all cursor-pointer"
             onClick={() => onNavigateToTab('logs')}>
          <div className="flex items-center justify-between text-white/50 text-xs mb-2">
            <span>خطاهای لاگ شده</span>
            <Terminal className="w-4 h-4 text-rose-400" />
          </div>
          <div className={`text-2xl font-black font-mono ${metrics.criticalErrorsCount > 0 ? 'text-rose-400 animate-pulse' : 'text-white/60'}`}>
            {metrics.criticalErrorsCount}
          </div>
          <div className="text-[0.65rem] text-rose-300/80 mt-1">
            {metrics.criticalErrorsCount > 0 ? 'نیازمند بررسی عیب‌یابی' : 'سیستم در شرایط نرمال'}
          </div>
        </div>
      </div>

      {/* 2. Quick Central Dispatch Bar */}
      <div className="p-4 bg-gradient-to-r from-[#171a26] to-[#10121a] border border-[#ff4d00]/30 rounded-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#ff4d00]/20 border border-[#ff4d00]/40 text-[#ff4d00] rounded">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-black text-white flex items-center gap-2">
              <span>فرماندهی سریع ناوگان (Quick Fleet Command Center)</span>
              <span className="text-[0.65rem] font-mono bg-white/10 px-2 py-0.5 rounded text-white/80">
                SERIAL-TARGETED REMOTE DISPATCH
              </span>
            </div>
            <p className="text-xs text-white/60 mt-0.5">
              ارسال فوری پچ آپدیت، همگام‌سازی اجباری پایگاه داده، یا مخابره هشدارهای ایمنی به کلیه پایانه‌های کارگاهی فعال.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <button
            onClick={() => onTriggerQuickAction('PUSH_UPDATE_ALL')}
            className="px-3 py-2 bg-[#ff4d00] hover:bg-[#ff661a] text-black text-xs font-black rounded cursor-pointer transition-transform active:scale-95 flex items-center gap-1.5 shadow-md"
          >
            <DownloadCloud className="w-3.5 h-3.5" />
            <span>ارسال پچ v3.2.0 به همه</span>
          </button>

          <button
            onClick={() => onTriggerQuickAction('FORCE_SYNC_ALL')}
            className="px-3 py-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold rounded cursor-pointer transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5 text-sky-400" />
            <span>سینک اجباری SQL همه</span>
          </button>

          <button
            onClick={() => onTriggerQuickAction('BROADCAST_ALERT')}
            className="px-3 py-2 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-xs font-bold rounded cursor-pointer transition-colors flex items-center gap-1.5"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
            <span>اعلان سراسری ایمنی</span>
          </button>
        </div>
      </div>

      {/* 3. Main Grid: Workstations Status vs Live Telemetry & Error Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 8 Cols: Real-time Workstation Matrix */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Server className="w-4 h-4 text-[#ff4d00]" />
              <span>ماتریس ایستگاه‌ها و پایانه‌های مستقر در مجتمع فولاد دانیال</span>
              <span className="text-xs text-white/50 font-mono">({nodes.length} WORKSTATIONS)</span>
            </div>
            <button
              onClick={() => onNavigateToTab('nodes')}
              className="text-xs text-[#ff4d00] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>مشاهده و مدیریت کامل سریال‌ها</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {nodes.map(node => {
              const isOnline = node.status === 'ONLINE' || node.status === 'BUSY';
              const needsUpdate = node.targetVersion && node.targetVersion !== node.appVersion;
              return (
                <div
                  key={node.id}
                  onClick={() => onSelectNode(node)}
                  className="bg-[#12141c] border border-white/10 hover:border-[#ff4d00] p-4 rounded-md transition-all cursor-pointer relative group flex flex-col justify-between"
                >
                  {/* Card Header */}
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${
                            node.status === 'ONLINE' ? 'bg-emerald-400 animate-pulse shadow-[0_0_8px_#10b981]' :
                            node.status === 'BUSY' ? 'bg-amber-400' :
                            node.status === 'UPDATING' ? 'bg-sky-400 animate-spin' :
                            node.status === 'ERROR' ? 'bg-rose-500' : 'bg-white/30'
                          }`}></span>
                          <h3 className="text-xs md:text-sm font-bold text-white group-hover:text-[#ff4d00] transition-colors">
                            {node.name}
                          </h3>
                        </div>
                        <div className="text-[0.65rem] text-white/50 font-mono mt-0.5">
                          {node.installedLocation}
                        </div>
                      </div>

                      {/* Serial Pill */}
                      <span className="font-mono text-[0.65rem] bg-black/60 border border-white/20 text-[#ff4d00] px-2 py-0.5 rounded font-bold">
                        {node.serialNumber}
                      </span>
                    </div>

                    {/* Department & OS */}
                    <div className="mt-3 flex items-center justify-between text-[0.7rem] text-white/70">
                      <span>بخش: <strong className="text-white">{node.department}</strong></span>
                      <span className="font-mono text-white/50">{node.os.split(' ')[0]}</span>
                    </div>

                    {/* Telemetry Bars */}
                    <div className="mt-3 pt-2.5 border-t border-white/5 grid grid-cols-3 gap-2 text-[0.65rem] font-mono">
                      {/* CPU */}
                      <div className="bg-black/30 p-1.5 rounded border border-white/5">
                        <div className="text-white/50 flex items-center justify-between">
                          <span>CPU</span>
                          <span className={node.telemetry.cpuUsagePercent > 70 ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                            {node.telemetry.cpuUsagePercent}%
                          </span>
                        </div>
                        <div className="w-full bg-white/10 h-1 rounded-full mt-1 overflow-hidden">
                          <div 
                            className={`h-full ${node.telemetry.cpuUsagePercent > 70 ? 'bg-rose-500' : 'bg-emerald-400'}`}
                            style={{ width: `${node.telemetry.cpuUsagePercent}%` }}
                          />
                        </div>
                      </div>

                      {/* RAM */}
                      <div className="bg-black/30 p-1.5 rounded border border-white/5">
                        <div className="text-white/50 flex items-center justify-between">
                          <span>RAM</span>
                          <span className={node.telemetry.memoryUsagePercent > 75 ? 'text-amber-400 font-bold' : 'text-sky-400'}>
                            {node.telemetry.memoryUsagePercent}%
                          </span>
                        </div>
                        <div className="w-full bg-white/10 h-1 rounded-full mt-1 overflow-hidden">
                          <div 
                            className={`h-full ${node.telemetry.memoryUsagePercent > 75 ? 'bg-amber-400' : 'bg-sky-400'}`}
                            style={{ width: `${node.telemetry.memoryUsagePercent}%` }}
                          />
                        </div>
                      </div>

                      {/* Sync Delay / Ping */}
                      <div className="bg-black/30 p-1.5 rounded border border-white/5">
                        <div className="text-white/50 flex items-center justify-between">
                          <span>PING</span>
                          <span className="text-white/80">{node.telemetry.networkLatencyMs}ms</span>
                        </div>
                        <div className="text-[0.55rem] text-white/40 mt-0.5">
                          {node.telemetry.syncDelaySeconds}s تاخیر
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer: Version & Permits */}
                  <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between text-[0.65rem]">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono bg-white/5 px-1.5 py-0.5 rounded border border-white/10 text-white/80">
                        {node.appVersion}
                      </span>
                      {needsUpdate && (
                        <span className="text-[0.6rem] bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 px-1.5 py-0.5 rounded font-bold animate-pulse">
                          ارتقا به {node.targetVersion}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 font-mono">
                      <span className="text-sky-400">⚡ {node.metrics?.activePermitsCount || 0} پرمیت</span>
                      <span className="text-amber-400">🔒 {node.metrics?.lotoLocksActive || 0} LOTO</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 4 Cols: Active OTA Update Status & Live Error Stream */}
        <div className="lg:col-span-4 space-y-4">
          
          {/* Active OTA Rollout Card */}
          {activeUpdate && (
            <div className="bg-[#12141c] border border-indigo-500/30 p-4 rounded-md shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                  <DownloadCloud className="w-4 h-4 text-indigo-400" />
                  <span>بسته به‌روزرسانی فعال (Active OTA Package)</span>
                </div>
                <span className="font-mono text-xs bg-indigo-500 text-black font-bold px-2 py-0.5 rounded">
                  {activeUpdate.version}
                </span>
              </div>

              <p className="text-xs text-white/80 font-bold leading-relaxed">
                {activeUpdate.title}
              </p>

              <div className="space-y-1">
                <div className="flex justify-between text-[0.65rem] font-mono text-white/60">
                  <span>پیشرفت انتشار در کلاینت‌ها:</span>
                  <span className="text-indigo-400 font-bold">
                    {activeUpdate.deployedNodesCount} از {nodes.length} ایستگاه (
                      {Math.round((activeUpdate.deployedNodesCount / (nodes.length || 1)) * 100)}%
                    )
                  </span>
                </div>
                <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-indigo-500 to-[#ff4d00] h-full transition-all"
                    style={{ width: `${Math.round((activeUpdate.deployedNodesCount / (nodes.length || 1)) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                <span className="text-[0.65rem] text-white/50 font-mono">
                  اندازه بسته: {(activeUpdate.fileSizeBytes / (1024 * 1024)).toFixed(1)} MB
                </span>
                <button
                  onClick={() => onNavigateToTab('updates')}
                  className="text-xs text-indigo-400 hover:text-indigo-300 underline cursor-pointer"
                >
                  مدیریت پکیج‌ها →
                </button>
              </div>
            </div>
          )}

          {/* Live Recent Incident & Error Log Stream */}
          <div className="bg-[#12141c] border border-white/10 p-4 rounded-md shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Terminal className="w-4 h-4 text-rose-400" />
                <span>آخرین لاگ‌ها و وقایع حساس کلاینت‌ها</span>
              </div>
              <button
                onClick={() => onNavigateToTab('logs')}
                className="text-[0.65rem] text-[#ff4d00] hover:underline cursor-pointer"
              >
                مشاهده همه
              </button>
            </div>

            <div className="space-y-2.5">
              {recentErrors.map(log => (
                <div
                  key={log.id}
                  className={`p-2.5 rounded border text-xs space-y-1 ${
                    log.level === 'FATAL' ? 'bg-rose-950/40 border-rose-500/50 text-rose-200' :
                    log.level === 'ERROR' ? 'bg-rose-900/20 border-rose-500/30 text-rose-300' :
                    'bg-amber-900/20 border-amber-500/30 text-amber-200'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[0.65rem]">
                    <span className="font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse"></span>
                      {log.clientSerialNumber}
                    </span>
                    <span className="text-white/40">{new Date(log.timestamp).toLocaleTimeString('fa-IR')}</span>
                  </div>
                  <p className="text-[0.7rem] text-white/90 leading-tight">
                    {log.message}
                  </p>
                  <div className="text-[0.6rem] text-white/50 font-mono">
                    ماژول: {log.module} | ایستگاه: {log.clientName}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
