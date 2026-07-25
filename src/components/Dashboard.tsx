import React, { useState } from 'react';
import { Permit, PermitStatus } from '../types';
import { PlusCircle, FileText, Search, Clock, CheckCircle, XCircle, Archive, AlertTriangle, FileSpreadsheet } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import ReportModal from './ReportModal';

interface DashboardProps {
  permits: Permit[];
  onCreateNew: () => void;
  onViewPermit: (id: string) => void;
}

const statusMap: Record<PermitStatus, { label: string, color: string, icon: React.ReactNode }> = {
  DRAFT: { label: 'پیش‌نویس', color: 'bg-slate-100 text-slate-800 border-slate-300', icon: <FileText className="w-4 h-4" /> },
  PENDING: { label: 'در انتظار تایید', color: 'bg-amber-100 text-amber-800 border-amber-300', icon: <Clock className="w-4 h-4" /> },
  ACTIVE: { label: 'فعال', color: 'bg-emerald-100 text-emerald-800 border-emerald-300', icon: <CheckCircle className="w-4 h-4" /> },
  EXTENDED: { label: 'تمدید شده', color: 'bg-blue-100 text-blue-800 border-blue-300', icon: <Clock className="w-4 h-4" /> },
  CANCELLED: { label: 'ابطال شده', color: 'bg-red-100 text-red-800 border-red-300', icon: <XCircle className="w-4 h-4" /> },
  CLOSED: { label: 'پایان یافته / بایگانی', color: 'bg-slate-200 text-slate-900 border-slate-400', icon: <Archive className="w-4 h-4" /> },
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
  const pendingLotoCount = permits.filter(p => p.loto.required && p.loto.status !== 'LOCKED' && p.status !== 'CLOSED' && p.status !== 'CANCELLED').length;

  const chartData = [
    { name: 'فعال', value: activeCount, color: '#10b981' },
    { name: 'منقضی شده', value: closedCount, color: '#64748b' },
    { name: 'در انتظار لوتو', value: pendingLotoCount, color: '#f59e0b' },
  ].filter(d => d.value > 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-full">
      {/* Sidebar */}
      <nav className="col-span-1 md:col-span-3 flex flex-col gap-4">
        <button
          onClick={onCreateNew}
          className="bg-emerald-600 text-white p-4 text-xl font-bold rounded-lg flex items-center justify-between hover:bg-emerald-500 transition-colors"
        >
          <span>صدور مجوز جدید</span>
          <span className="text-2xl">+</span>
        </button>

        <button
          onClick={() => setShowReportModal(true)}
          className="bg-indigo-600 text-white p-4 text-xl font-bold rounded-lg flex items-center justify-between hover:bg-indigo-500 transition-colors"
        >
          <span>گزارش‌گیری</span>
          <FileSpreadsheet className="w-6 h-6" />
        </button>

        <div className="mt-4 p-4 border border-slate-700 rounded-xl bg-slate-800/30">
          <h3 className="text-xs font-bold text-slate-500 mb-4 uppercase tracking-widest">آمار سیستم</h3>
          <div className="flex justify-between text-sm mb-2 text-slate-300">
            <span>کل مجوزها</span>
            <span className="font-mono font-bold text-slate-100">{permits.length}</span>
          </div>
          <div className="flex justify-between text-sm mb-2 text-slate-300">
            <span>مجوزهای فعال</span>
            <span className="font-mono font-bold text-emerald-400">
              {activeCount}
            </span>
          </div>
          <div className="flex justify-between text-sm text-slate-300 mb-6">
            <span>نیاز به LOTO</span>
            <span className="font-mono font-bold text-red-400">
              {permits.filter(p => p.loto.required && p.status !== 'CLOSED' && p.status !== 'CANCELLED').length}
            </span>
          </div>

          {chartData.length > 0 && (
            <div className="h-48 w-full mt-4 border-t border-slate-700 pt-6">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={60}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f1f5f9' }}
                    itemStyle={{ color: '#f1f5f9' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </nav>

      {/* Main List */}
      <main className="col-span-1 md:col-span-9 bg-slate-50 text-slate-900 rounded-3xl p-6 md:p-8 flex flex-col shadow-2xl relative min-h-[500px]">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="جستجو در شماره مجوز، عنوان، مکان، متقاضی، نوع کار..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-4 pr-10 py-3 bg-white border-2 border-slate-200 rounded-xl font-medium focus:ring-0 focus:border-slate-800 transition-colors outline-none"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-4 py-3 bg-white border-2 border-slate-200 rounded-xl font-medium focus:ring-0 focus:border-slate-800 transition-colors outline-none min-w-[200px]"
          >
            <option value="ALL">همه وضعیت‌ها</option>
            {Object.entries(statusMap).map(([key, value]) => (
              <option key={key} value={key}>{value.label}</option>
            ))}
          </select>
        </div>

        <div className="bg-white rounded-2xl border-2 border-slate-100 overflow-hidden flex-grow">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead className="bg-slate-100 border-b-2 border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest whitespace-nowrap">شماره مجوز</th>
                  <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest whitespace-nowrap">عنوان کار</th>
                  <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest whitespace-nowrap">مکان</th>
                  <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest whitespace-nowrap">وضعیت LOTO</th>
                  <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest whitespace-nowrap">وضعیت پرمیت</th>
                  <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest whitespace-nowrap">تاریخ ایجاد</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-slate-100">
                {filteredPermits.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-bold">
                      هیچ مجوزی یافت نشد.
                    </td>
                  </tr>
                ) : (
                  filteredPermits.map((permit) => {
                    const statusInfo = statusMap[permit.status];
                    return (
                      <tr 
                        key={permit.id} 
                        onClick={() => onViewPermit(permit.id)}
                        className="hover:bg-slate-50 cursor-pointer transition-colors group"
                      >
                        <td className="px-6 py-4">
                          <span className="font-mono font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">{permit.id}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-bold text-slate-800">{permit.title}</span>
                        </td>
                        <td className="px-6 py-4 text-slate-600 font-medium">{permit.location}</td>
                        <td className="px-6 py-4">
                          {permit.loto.required ? (
                            permit.loto.status === 'LOCKED' ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded border-2 border-red-500 bg-red-100 text-red-700 font-bold text-xs">
                                <AlertTriangle className="w-3 h-3" /> قفل شده
                              </span>
                            ) : permit.loto.status === 'UNLOCKED' ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded border-2 border-emerald-500 bg-emerald-100 text-emerald-700 font-bold text-xs">
                                باز شده
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded border-2 border-amber-500 bg-amber-100 text-amber-700 font-bold text-xs">
                                نیاز به قفل
                              </span>
                            )
                          ) : (
                            <span className="text-slate-400 font-bold text-xs">ندارد</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded font-bold text-xs border-2 ${statusInfo.color}`}>
                            {statusInfo.icon}
                            {statusInfo.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-500 text-sm font-mono dir-ltr text-right">
                          {new Intl.DateTimeFormat('fa-IR', { calendar: 'persian', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(permit.createdAt))}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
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
