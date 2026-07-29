import React, { useState } from 'react';
import { Permit, PermitStatus } from '../types';
import { PlusCircle, FileText, Search, Clock, CheckCircle, XCircle, Archive, AlertTriangle, FileSpreadsheet, Lock, ShieldAlert, Activity, FileCheck, Layers } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import ReportModal from './ReportModal';
import { formatJalali } from '../utils/dateUtils';

interface DashboardProps {
  permits: Permit[];
  onCreateNew: () => void;
  onViewPermit: (id: string) => void;
}

const statusMap: Record<PermitStatus, { label: string, color: string, icon: React.ReactNode }> = {
  DRAFT: { label: 'پیش‌نویس', color: 'bg-white/5 text-white/70 border border-white/10', icon: <FileText className="w-3.5 h-3.5" /> },
  PENDING: { label: 'در انتظار تایید', color: 'bg-amber-500/10 text-amber-400 border border-amber-500/30 shadow-[0_0_8px_rgba(245,158,11,0.15)]', icon: <Clock className="w-3.5 h-3.5" /> },
  ACTIVE: { label: 'فعال', color: 'bg-[#00ffaa]/10 text-[#00ffaa] border border-[#00ffaa]/30 shadow-[0_0_10px_rgba(0,255,170,0.15)]', icon: <CheckCircle className="w-3.5 h-3.5" /> },
  EXTENDED: { label: 'تمدید شده', color: 'bg-sky-500/10 text-sky-400 border border-sky-500/30', icon: <Clock className="w-3.5 h-3.5" /> },
  CANCELLED: { label: 'ابطال شده', color: 'bg-[#ff4d00]/10 text-[#ff4d00] border border-[#ff4d00]/30', icon: <XCircle className="w-3.5 h-3.5" /> },
  CLOSED: { label: 'پایان یافته / بایگانی', color: 'bg-white/5 text-white/40 border border-white/10', icon: <Archive className="w-3.5 h-3.5" /> },
};

export default function Dashboard({ permits, onCreateNew, onViewPermit }: DashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<PermitStatus | 'ALL'>('ALL');
  const [showReportModal, setShowReportModal] = useState(false);

  const filteredPermits = permits.filter((p) => {
    const matchesSearch = p.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.requestedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.workTypes.join(' ').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || p.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const activeCount = permits.filter(p => p.status === 'ACTIVE' || p.status === 'EXTENDED').length;
  const closedCount = permits.filter(p => p.status === 'CLOSED' || p.status === 'CANCELLED').length;
  const pendingCount = permits.filter(p => p.status === 'PENDING' || p.status === 'DRAFT').length;
  const lotoActiveCount = permits.filter(p => p.loto.required && p.loto.status === 'LOCKED').length;

  const padNum = (num: number) => num < 10 ? `0${num}` : `${num}`;

  const chartData = [
    { name: 'در حال اجرا', value: activeCount, color: 'var(--success)' },
    { name: 'در انتظار', value: pendingCount, color: 'var(--warning)' },
    { name: 'خاتمه یافته', value: closedCount, color: 'var(--ink-muted)' },
  ].filter(d => d.value > 0);

  return (
    <div className="w-full flex flex-col gap-6">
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
          <div className="metric-row">
            <div className="metric-item">
              <span className="metric-title">کل پرمیت‌ها</span>
              <span className="metric-value">{padNum(permits.length)}</span>
            </div>
            <div className="metric-item">
              <span className="metric-title">پرمیت‌های فعال</span>
              <span className="metric-value" style={{ color: 'var(--success)' }}>{padNum(activeCount)}</span>
            </div>
            <div className="metric-item">
              <span className="metric-title">قفل LOTO فعال</span>
              <span className="metric-value" style={{ color: 'var(--danger)' }}>{padNum(lotoActiveCount)}</span>
            </div>
            <div className="metric-item">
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
              placeholder="جستجو در دیتابیس مجوزها..." 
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
                    <th className="p-3.5 tracking-wider font-bold">LOTO_TAG</th>
                    <th className="p-3.5 tracking-wider font-bold">STATUS</th>
                    <th className="p-3.5 tracking-wider font-bold text-right">تاریخ ثبت (شمسی)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {filteredPermits.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-12 text-center text-[var(--ink-muted)] font-mono text-xs uppercase tracking-widest">
                        هیچ پرمیتی با شرایط جستجو یافت نشد
                      </td>
                    </tr>
                  ) : (
                    filteredPermits.map((permit) => {
                      const statusInfo = statusMap[permit.status];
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
                            <span className={`pill ${statusInfo.color}`}>
                              {statusInfo.label}
                            </span>
                          </td>
                          <td className="p-3.5 text-[var(--ink-muted)] font-vazir text-xs dir-rtl text-right font-medium">
                            {formatJalali(permit.createdAt, { includeTime: true })}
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
        />
      )}
    </div>
  );
}
