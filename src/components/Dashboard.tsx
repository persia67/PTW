import React, { useState } from 'react';
import { Permit, PermitStatus } from '../types';
import { PlusCircle, FileText, Search, Clock, CheckCircle, XCircle, Archive, AlertTriangle, FileSpreadsheet } from 'lucide-react';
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
  PENDING: { label: 'در انتظار تایید', color: 'bg-amber-500/10 text-amber-400 border border-amber-500/30', icon: <Clock className="w-3.5 h-3.5" /> },
  ACTIVE: { label: 'فعال', color: 'bg-[#00ffaa]/10 text-[#00ffaa] border border-[#00ffaa]/30', icon: <CheckCircle className="w-3.5 h-3.5" /> },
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
        
        {/* [01] Left Panel: ANALYTICS */}
        <aside className="lg:col-span-3 border-l-0 lg:border-l border-white/10 pl-0 lg:pl-6 space-y-6">
          <div>
            <span className="meta-label">[01] ANALYTICS</span>
            <div className="flex flex-col gap-4 mt-4">
              <div className="border-t-2 border-white/10 pt-3 bg-[#141417] p-4">
                <span className="meta-label">TOTAL PERMITS</span>
                <div className="font-mono text-3xl md:text-4xl font-bold text-white">{padNum(permits.length)}</div>
              </div>
              <div className="border-t-2 border-[#00ffaa] pt-3 bg-[#141417] p-4">
                <span className="meta-label text-[#00ffaa]">ACTIVE PERMITS</span>
                <div className="font-mono text-3xl md:text-4xl font-bold text-[#00ffaa]">{padNum(activeCount)}</div>
              </div>
              <div className="border-t-2 border-[#ff4d00] pt-3 bg-[#141417] p-4">
                <span className="meta-label text-[#ff4d00]">LOTO ACTIVE</span>
                <div className="font-mono text-3xl md:text-4xl font-bold text-[#ff4d00]">{padNum(lotoActiveCount)}</div>
              </div>
              <div className="border-t-2 border-amber-400 pt-3 bg-[#141417] p-4">
                <span className="meta-label text-amber-400">PENDING REVIEW</span>
                <div className="font-mono text-3xl md:text-4xl font-bold text-amber-400">{padNum(pendingCount)}</div>
              </div>
              <div className="border-t-2 border-white/20 pt-3 bg-[#141417] p-4">
                <span className="meta-label text-white/40">TERMINATED</span>
                <div className="font-mono text-3xl md:text-4xl font-bold text-white/40">{padNum(closedCount)}</div>
              </div>
            </div>
          </div>
        </aside>

        {/* Center Panel: Content Area with Grid Pattern */}
        <div className="lg:col-span-6 grid-bg p-4 md:p-6 border border-white/10 bg-[#141417]/50 flex flex-col gap-6">
          {/* Search container */}
          <div className="flex flex-col sm:flex-row gap-[1px] bg-white/10 p-[1px]">
            <div className="relative flex-1 bg-[#141417]">
              <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 w-4 h-4" />
              <input
                type="text"
                placeholder="جستجو: شماره پرمیت، عنوان کار، مکان، مجری..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-4 pr-10 py-3 bg-[#141417] text-white font-medium text-sm placeholder-white/30 outline-none focus:border-[#ff4d00]"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="bg-[#141417] border-t sm:border-t-0 sm:border-r border-white/10 text-white/80 font-mono text-xs uppercase px-4 py-3 outline-none cursor-pointer min-w-[180px]"
            >
              <option value="ALL">// STATUS: ALL</option>
              {Object.entries(statusMap).map(([key, value]) => (
                <option key={key} value={key}>{value.label}</option>
              ))}
            </select>
          </div>

          {/* Table Container */}
          <div className="bg-[#141417] border border-white/10">
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse text-xs md:text-sm">
                <thead>
                  <tr className="bg-[#0c0c0e] text-white/60 font-mono text-[0.7rem] uppercase border-b border-white/10">
                    <th className="p-3.5 tracking-wider font-bold">شماره مجوز</th>
                    <th className="p-3.5 tracking-wider font-bold">عنوان کار</th>
                    <th className="p-3.5 tracking-wider font-bold">مکان</th>
                    <th className="p-3.5 tracking-wider font-bold">وضعیت LOTO</th>
                    <th className="p-3.5 tracking-wider font-bold">وضعیت پرمیت</th>
                    <th className="p-3.5 tracking-wider font-bold text-left dir-ltr">تاریخ ایجاد</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-sans">
                  {filteredPermits.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-16 text-center text-white/30 font-mono text-xs uppercase tracking-widest">
                        NO ACTIVE PERMITS FOUND IN DATABASE
                      </td>
                    </tr>
                  ) : (
                    filteredPermits.map((permit) => {
                      const statusInfo = statusMap[permit.status];
                      return (
                        <tr 
                          key={permit.id} 
                          onClick={() => onViewPermit(permit.id)}
                          className="hover:bg-white/[0.04] cursor-pointer transition-colors group"
                        >
                          <td className="p-3.5">
                            <span className="font-mono font-bold text-[#ff4d00] group-hover:underline">
                              {permit.id}
                            </span>
                          </td>
                          <td className="p-3.5">
                            <span className="font-bold text-white">{permit.title}</span>
                          </td>
                          <td className="p-3.5 text-white/60">{permit.location}</td>
                          <td className="p-3.5">
                            {permit.loto.required ? (
                              permit.loto.status === 'LOCKED' ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 border border-[#ff4d00]/50 bg-[#ff4d00]/10 text-[#ff4d00] font-mono text-[0.65rem] font-bold">
                                  <AlertTriangle className="w-3 h-3" /> قفل شده
                                </span>
                              ) : permit.loto.status === 'UNLOCKED' ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 border border-[#00ffaa]/50 bg-[#00ffaa]/10 text-[#00ffaa] font-mono text-[0.65rem] font-bold">
                                  باز شده
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 border border-amber-500/50 bg-amber-500/10 text-amber-400 font-mono text-[0.65rem] font-bold">
                                  نیاز به قفل
                                </span>
                              )
                            ) : (
                              <span className="text-white/30 font-mono text-[0.65rem]">ندارد</span>
                            )}
                          </td>
                          <td className="p-3.5">
                            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[0.65rem] font-mono font-bold ${statusInfo.color}`}>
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
        <aside className="lg:col-span-3 border-r-0 lg:border-r border-white/10 pr-0 lg:pr-6 space-y-8">
          <div>
            <span className="meta-label">[02] OPERATIONS</span>
            <div className="flex flex-col gap-3 mt-3">
              <button
                onClick={onCreateNew}
                className="btn-primary w-full p-3.5 text-center text-xs font-black tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>صدور پرمیت جدید</span>
              </button>

              <button
                onClick={() => setShowReportModal(true)}
                className="btn-outline w-full p-3.5 text-center text-xs font-black tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#ff4d00]" />
                <span>گزارشگیری سیستم</span>
              </button>
            </div>
          </div>

          <div>
            <span className="meta-label">[03] CATEGORIES</span>
            <div className="flex flex-col mt-2 font-mono text-xs divide-y divide-white/5 border-t border-white/10">
              <button
                onClick={() => setFilterStatus('ALL')}
                className={`flex justify-between items-center py-3 text-right cursor-pointer transition-colors ${
                  filterStatus === 'ALL' ? 'text-[#ff4d00] font-extrabold' : 'text-white/60 hover:text-white'
                }`}
              >
                <span>همه پرمیت‌ها</span>
                <span className="font-bold">{permits.length}</span>
              </button>
              <button
                onClick={() => setFilterStatus('ACTIVE')}
                className={`flex justify-between items-center py-3 text-right cursor-pointer transition-colors ${
                  filterStatus === 'ACTIVE' ? 'text-[#ff4d00] font-extrabold' : 'text-white/60 hover:text-white'
                }`}
              >
                <span>در حال اجرا</span>
                <span className="font-bold">{activeCount}</span>
              </button>
              <button
                onClick={() => setFilterStatus('PENDING')}
                className={`flex justify-between items-center py-3 text-right cursor-pointer transition-colors ${
                  filterStatus === 'PENDING' ? 'text-[#ff4d00] font-extrabold' : 'text-white/60 hover:text-white'
                }`}
              >
                <span>در انتظار بررسی</span>
                <span className="font-bold">{permits.filter(p => p.status === 'PENDING').length}</span>
              </button>
              <button
                onClick={() => setFilterStatus('CLOSED')}
                className={`flex justify-between items-center py-3 text-right cursor-pointer transition-colors ${
                  filterStatus === 'CLOSED' ? 'text-[#ff4d00] font-extrabold' : 'text-white/60 hover:text-white'
                }`}
              >
                <span>خاتمه یافته</span>
                <span className="font-bold">{permits.filter(p => p.status === 'CLOSED').length}</span>
              </button>
            </div>
          </div>

          <div>
            <span className="meta-label">[04] DATA VIZ</span>
            <div className="h-44 border border-white/10 bg-[#141417] flex items-center justify-center p-2 mt-2">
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
                      stroke="#0c0c0e"
                      strokeWidth={1}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#141417', borderColor: 'rgba(255,255,255,0.15)', fontSize: '11px', color: '#e2e2e6' }}
                      itemStyle={{ color: '#e2e2e6' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'JetBrains Mono' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <span className="font-mono text-xs text-white/30 uppercase">NO DATA FOR DISTRIBUTION</span>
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
