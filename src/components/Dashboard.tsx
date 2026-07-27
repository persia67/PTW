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
    { name: 'فعال', value: activeCount, color: '#00ffaa' },
    { name: 'در انتظار', value: pendingCount, color: '#facc15' },
    { name: 'خاتمه یافته', value: closedCount, color: '#666670' },
  ].filter(d => d.value > 0);

  return (
    <div className="w-full flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* [01] Left Panel: ANALYTICS CARDS */}
        <aside className="lg:col-span-3 border-l-0 lg:border-l border-white/10 pl-0 lg:pl-6 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="meta-label flex items-center gap-1.5 font-bold">
                <Activity className="w-3.5 h-3.5 text-[#ff4d00]" /> [01] ANALYTICS & METRICS
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {/* Card 1: Total */}
              <div className="glow-card border border-white/10 rounded-lg p-4 bg-gradient-to-br from-[#141417] to-[#1a1a20] flex justify-between items-center">
                <div>
                  <span className="meta-label text-white/50 mb-1">کل پرمیت‌ها</span>
                  <div className="font-mono text-3xl font-bold text-white tracking-tight">{padNum(permits.length)}</div>
                </div>
                <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/60">
                  <FileText className="w-5 h-5" />
                </div>
              </div>

              {/* Card 2: Active */}
              <div className="glow-card border border-[#00ffaa]/30 rounded-lg p-4 bg-gradient-to-br from-[#141417] to-[#00ffaa]/5 flex justify-between items-center">
                <div>
                  <span className="meta-label text-[#00ffaa] mb-1">پرمیت‌های فعال</span>
                  <div className="font-mono text-3xl font-bold text-[#00ffaa] tracking-tight">{padNum(activeCount)}</div>
                </div>
                <div className="w-10 h-10 rounded-lg bg-[#00ffaa]/10 border border-[#00ffaa]/30 flex items-center justify-center text-[#00ffaa]">
                  <Activity className="w-5 h-5 animate-pulse" />
                </div>
              </div>

              {/* Card 3: LOTO Active */}
              <div className="glow-card border border-[#ff4d00]/30 rounded-lg p-4 bg-gradient-to-br from-[#141417] to-[#ff4d00]/5 flex justify-between items-center">
                <div>
                  <span className="meta-label text-[#ff4d00] mb-1">قفل LOTO فعال</span>
                  <div className="font-mono text-3xl font-bold text-[#ff4d00] tracking-tight">{padNum(lotoActiveCount)}</div>
                </div>
                <div className="w-10 h-10 rounded-lg bg-[#ff4d00]/10 border border-[#ff4d00]/30 flex items-center justify-center text-[#ff4d00]">
                  <Lock className="w-5 h-5" />
                </div>
              </div>

              {/* Card 4: Pending */}
              <div className="glow-card border border-amber-400/30 rounded-lg p-4 bg-gradient-to-br from-[#141417] to-amber-500/5 flex justify-between items-center">
                <div>
                  <span className="meta-label text-amber-400 mb-1">در انتظار بررسی</span>
                  <div className="font-mono text-3xl font-bold text-amber-400 tracking-tight">{padNum(pendingCount)}</div>
                </div>
                <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Clock className="w-5 h-5" />
                </div>
              </div>

              {/* Card 5: Terminated */}
              <div className="glow-card border border-white/10 rounded-lg p-4 bg-[#141417] flex justify-between items-center">
                <div>
                  <span className="meta-label text-white/40 mb-1">بایگانی / خاتمه‌یافته</span>
                  <div className="font-mono text-3xl font-bold text-white/40 tracking-tight">{padNum(closedCount)}</div>
                </div>
                <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/30">
                  <Archive className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Center Panel: Content Area with Grid Pattern */}
        <div className="lg:col-span-6 grid-bg p-4 md:p-6 border border-white/10 rounded-xl bg-[#141417]/60 flex flex-col gap-6 shadow-2xl backdrop-blur-sm">
          
          {/* Search container */}
          <div className="flex flex-col sm:flex-row gap-2 bg-[#0c0c0e] p-2 rounded-lg border border-white/10">
            <div className="relative flex-1 bg-[#141417] rounded-md border border-white/5 focus-within:border-[#ff4d00]/60 transition-all">
              <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 w-4 h-4" />
              <input
                type="text"
                placeholder="جستجو: شماره پرمیت، عنوان، مکان، متقاضی..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-4 pr-10 py-2.5 bg-transparent text-white font-medium text-sm placeholder-white/30 outline-none"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="bg-[#141417] rounded-md border border-white/10 text-white/90 font-mono text-xs uppercase px-4 py-2.5 outline-none cursor-pointer min-w-[170px] hover:border-white/20 transition-all"
            >
              <option value="ALL">// وضعیت: همه</option>
              {Object.entries(statusMap).map(([key, value]) => (
                <option key={key} value={key}>{value.label}</option>
              ))}
            </select>
          </div>

          {/* Table Container */}
          <div className="bg-[#141417] border border-white/10 rounded-lg overflow-hidden shadow-lg">
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse text-xs md:text-sm">
                <thead>
                  <tr className="bg-[#0c0c0e] text-white/60 font-mono text-[0.7rem] uppercase border-b border-white/10">
                    <th className="p-3.5 tracking-wider font-bold">شماره مجوز</th>
                    <th className="p-3.5 tracking-wider font-bold">عنوان کار</th>
                    <th className="p-3.5 tracking-wider font-bold">مکان</th>
                    <th className="p-3.5 tracking-wider font-bold">LOTO</th>
                    <th className="p-3.5 tracking-wider font-bold">وضعیت پرمیت</th>
                    <th className="p-3.5 tracking-wider font-bold text-left dir-ltr">تاریخ ایجاد</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-sans">
                  {filteredPermits.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-16 text-center text-white/40 font-mono text-xs uppercase tracking-widest">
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
                          className="hover:bg-white/[0.05] cursor-pointer transition-colors group"
                        >
                          <td className="p-3.5">
                            <span className="font-mono font-bold text-[#ff4d00] group-hover:underline flex items-center gap-1">
                              <FileCheck className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
                              {permit.id}
                            </span>
                          </td>
                          <td className="p-3.5">
                            <span className="font-bold text-white group-hover:text-[#ff4d00] transition-colors">{permit.title}</span>
                          </td>
                          <td className="p-3.5 text-white/70 max-w-[180px] truncate">{permit.location}</td>
                          <td className="p-3.5">
                            {permit.loto.required ? (
                              permit.loto.status === 'LOCKED' ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#ff4d00]/50 bg-[#ff4d00]/10 text-[#ff4d00] font-mono text-[0.65rem] font-bold">
                                  <Lock className="w-3 h-3" /> قفل شده
                                </span>
                              ) : permit.loto.status === 'UNLOCKED' ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#00ffaa]/50 bg-[#00ffaa]/10 text-[#00ffaa] font-mono text-[0.65rem] font-bold">
                                  باز شده
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-amber-500/50 bg-amber-500/10 text-amber-400 font-mono text-[0.65rem] font-bold">
                                  نیاز به قفل
                                </span>
                              )
                            ) : (
                              <span className="text-white/30 font-mono text-[0.65rem]">ندارد</span>
                            )}
                          </td>
                          <td className="p-3.5">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[0.65rem] font-mono font-bold ${statusInfo.color}`}>
                              {statusInfo.icon}
                              {statusInfo.label}
                            </span>
                          </td>
                          <td className="p-3.5 text-white/50 font-mono text-xs dir-ltr text-left font-medium">
                            {formatJalali(permit.createdAt)}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* [02 / 03 / 04] Right Sidebar: OPERATIONS, CATEGORIES, VIZ */}
        <aside className="lg:col-span-3 border-r-0 lg:border-r border-white/10 pr-0 lg:pr-6 space-y-6">
          <div>
            <span className="meta-label flex items-center gap-1.5 font-bold">
              <PlusCircle className="w-3.5 h-3.5 text-[#ff4d00]" /> [02] OPERATIONS
            </span>
            <div className="flex flex-col gap-3 mt-3">
              <button
                onClick={onCreateNew}
                className="btn-primary w-full p-4 rounded-lg text-center text-xs font-black tracking-wider flex items-center justify-center gap-2.5 cursor-pointer shadow-lg hover:shadow-[0_0_20px_rgba(255,77,0,0.4)] transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                <span>صدور پرمیت جدید (PTW)</span>
              </button>

              <button
                onClick={() => setShowReportModal(true)}
                className="btn-outline w-full p-3.5 rounded-lg text-center text-xs font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer hover:border-[#ff4d00]/50"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#ff4d00]" />
                <span>گزارش‌گیری و خروجی اکسل/CSV</span>
              </button>
            </div>
          </div>

          <div>
            <span className="meta-label flex items-center gap-1.5 font-bold">
              <Layers className="w-3.5 h-3.5 text-[#ff4d00]" /> [03] CATEGORIES & FILTER
            </span>
            <div className="flex flex-col mt-3 font-mono text-xs divide-y divide-white/5 border border-white/10 rounded-lg bg-[#141417] overflow-hidden">
              <button
                onClick={() => setFilterStatus('ALL')}
                className={`flex justify-between items-center p-3.5 text-right cursor-pointer transition-colors ${
                  filterStatus === 'ALL' ? 'bg-[#ff4d00]/10 text-[#ff4d00] font-extrabold border-r-2 border-[#ff4d00]' : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>همه پرمیت‌ها</span>
                <span className="bg-white/10 px-2 py-0.5 rounded text-[0.65rem]">{permits.length}</span>
              </button>
              <button
                onClick={() => setFilterStatus('ACTIVE')}
                className={`flex justify-between items-center p-3.5 text-right cursor-pointer transition-colors ${
                  filterStatus === 'ACTIVE' ? 'bg-[#00ffaa]/10 text-[#00ffaa] font-extrabold border-r-2 border-[#00ffaa]' : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>در حال اجرا</span>
                <span className="bg-[#00ffaa]/10 text-[#00ffaa] px-2 py-0.5 rounded text-[0.65rem]">{activeCount}</span>
              </button>
              <button
                onClick={() => setFilterStatus('PENDING')}
                className={`flex justify-between items-center p-3.5 text-right cursor-pointer transition-colors ${
                  filterStatus === 'PENDING' ? 'bg-amber-500/10 text-amber-400 font-extrabold border-r-2 border-amber-400' : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>در انتظار بررسی</span>
                <span className="bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded text-[0.65rem]">{permits.filter(p => p.status === 'PENDING').length}</span>
              </button>
              <button
                onClick={() => setFilterStatus('CLOSED')}
                className={`flex justify-between items-center p-3.5 text-right cursor-pointer transition-colors ${
                  filterStatus === 'CLOSED' ? 'bg-white/10 text-white font-extrabold border-r-2 border-white' : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>خاتمه یافته</span>
                <span className="bg-white/10 text-white/60 px-2 py-0.5 rounded text-[0.65rem]">{permits.filter(p => p.status === 'CLOSED').length}</span>
              </button>
            </div>
          </div>

          <div>
            <span className="meta-label flex items-center gap-1.5 font-bold">
              <Activity className="w-3.5 h-3.5 text-[#ff4d00]" /> [04] DATA DISTRIBUTION
            </span>
            <div className="h-44 border border-white/10 rounded-lg bg-[#141417] flex items-center justify-center p-2 mt-3">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={32}
                      outerRadius={52}
                      paddingAngle={4}
                      dataKey="value"
                      stroke="#0c0c0e"
                      strokeWidth={2}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#141417', borderColor: 'rgba(255,255,255,0.15)', borderRadius: '6px', fontSize: '11px', color: '#e2e2e6' }}
                      itemStyle={{ color: '#e2e2e6' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'JetBrains Mono' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <span className="font-mono text-xs text-white/30 uppercase">اطلاعاتی برای نمایش نمودار وجود ندارد</span>
              )}
            </div>
          </div>
        </aside>
      </div>

      {showReportModal && (
        <ReportModal 
          permits={permits}
          onClose={() => setShowReportModal(false)}
        />
      )}
    </div>
  );
}
