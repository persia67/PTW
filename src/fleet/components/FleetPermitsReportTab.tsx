import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  Search, 
  Filter, 
  Download, 
  Upload, 
  Send, 
  ShieldCheck, 
  Lock, 
  Clock, 
  Users, 
  CheckCircle2, 
  RefreshCw,
  Share2,
  FileText
} from 'lucide-react';
import { ClientNode } from '../types';
import { Permit } from '../../types';
import { formatJalali } from '../../utils/dateUtils';

interface FleetPermitsReportTabProps {
  nodes: ClientNode[];
  permits: Permit[];
  onPushConfigToFleet: (configType: string, payload: any) => void;
}

export default function FleetPermitsReportTab({
  nodes,
  permits,
  onPushConfigToFleet
}: FleetPermitsReportTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDept, setFilterDept] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [isPushing, setIsPushing] = useState(false);
  const [pushSuccessMsg, setPushSuccessMsg] = useState<string | null>(null);

  const departments = Array.from(new Set(nodes.map(n => n.department)));

  const filteredPermits = permits.filter(p => {
    const matchesSearch = 
      p.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.requestedBy?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.location?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filterStatus === 'ALL' || p.status === filterStatus;
    const matchesDept = filterDept === 'ALL' || p.unit?.includes(filterDept) || p.area?.includes(filterDept);

    return matchesSearch && matchesStatus && matchesDept;
  });

  const handleExportCentralReport = () => {
    const reportData = {
      exportTimestamp: new Date().toISOString(),
      reportTitle: 'گزارش متمرکز بازرسی و ممیزی پرمیت‌های مجتمع فولاد دانیال',
      totalPermits: permits.length,
      activeNodesCount: nodes.length,
      permits: filteredPermits
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DanialSteel_Central_PTW_Audit_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePushMasterPolicy = () => {
    setIsPushing(true);
    setPushSuccessMsg(null);
    setTimeout(() => {
      onPushConfigToFleet('SAFETY_POLICIES_AND_SIGNATORIES', {
        version: 'v3.0.0',
        timestamp: new Date().toISOString(),
        enforcedClosurePolicy: true,
        mandatoryLotoVerification: true
      });
      setIsPushing(false);
      setPushSuccessMsg('دستورالعمل‌ها و لیست صاحبان امضای مجاز با موفقیت به کلیه پایانه‌های کارگاهی ارسال و اعمال گردید.');
      setTimeout(() => setPushSuccessMsg(null), 4000);
    }, 1200);
  };

  return (
    <div className="space-y-6 font-vazir">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#12141c] border border-white/10 p-4 rounded-md">
        <div>
          <h2 className="text-base font-black text-white flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
            <span>گزارش‌گیری متمرکز پرمیت‌ها و ارسال اطلاعات به پایانه‌ها (Central Telemetry & Data Hub)</span>
          </h2>
          <p className="text-xs text-white/50 mt-0.5 font-mono">
            AGGREGATE PERMIT AUDITS ACROSS WORKSTATIONS & DISPATCH MASTER SAFETY RULES
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <button
            onClick={handlePushMasterPolicy}
            disabled={isPushing}
            className="px-3 py-2 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black rounded cursor-pointer transition-all flex items-center gap-1.5 shadow-md"
          >
            <Share2 className={`w-3.5 h-3.5 ${isPushing ? 'animate-spin' : ''}`} />
            <span>{isPushing ? 'در حال ارسال به کلاینت‌ها...' : 'ارسال لیست امضاداران و قوانین به پایانه‌ها'}</span>
          </button>

          <button
            onClick={handleExportCentralReport}
            className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded cursor-pointer transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>خروجی جامع ممیزی (Audit Report)</span>
          </button>
        </div>
      </div>

      {pushSuccessMsg && (
        <div className="p-3 bg-emerald-500/15 border border-emerald-500/30 rounded text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{pushSuccessMsg}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-[#12141c] border border-white/10 p-3.5 rounded-md">
        <div className="sm:col-span-6 relative">
          <Search className="w-4 h-4 absolute right-3 top-2.5 text-white/40" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="جستجو بر اساس عنوان پرمیت، کد، متقاضی یا محل انجام کار..."
            className="w-full bg-black/40 border border-white/15 pr-9 pl-3 py-2 text-xs rounded text-white placeholder:text-white/40 focus:border-[#ff4d00] outline-none"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full bg-black/40 border border-white/15 px-3 py-2 text-xs rounded text-white outline-none focus:border-[#ff4d00]"
          >
            <option value="ALL">همه وضعیت‌های پرمیت</option>
            <option value="ACTIVE">فعال / در حال کار (ACTIVE)</option>
            <option value="CLOSED">مختومه و بسته شده (CLOSED)</option>
            <option value="PENDING">در انتظار تایید (PENDING)</option>
            <option value="CANCELLED">رد شده / ابطال (CANCELLED)</option>
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            value={filterDept}
            onChange={(e) => setFilterDept(e.target.value)}
            className="w-full bg-black/40 border border-white/15 px-3 py-2 text-xs rounded text-white outline-none focus:border-[#ff4d00]"
          >
            <option value="ALL">همه بخش‌های کارخانه</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Permits Aggregated Table */}
      <div className="bg-[#12141c] border border-white/10 rounded-md overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#090a0d] border-b border-white/10 text-white/60 font-mono text-[0.7rem]">
              <tr>
                <th className="p-3.5">کد پرمیت</th>
                <th className="p-3.5">عنوان عملیات و کارگاه</th>
                <th className="p-3.5">متقاضی / صادرکننده</th>
                <th className="p-3.5">انواع خطرات</th>
                <th className="p-3.5">قفل LOTO</th>
                <th className="p-3.5">وضعیت چرخه حیات</th>
                <th className="p-3.5">تاریخ صدور / انقضا</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-white/90">
              {filteredPermits.map(permit => (
                <tr key={permit.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-3.5 font-mono text-[#ff4d00] font-bold">
                    {permit.id}
                  </td>

                  <td className="p-3.5">
                    <div className="font-bold text-white">{permit.title}</div>
                    <div className="text-[0.65rem] text-white/50">{permit.location} ({permit.unit})</div>
                  </td>

                  <td className="p-3.5 text-[0.75rem]">
                    <div>{permit.requestedBy || '---'}</div>
                    <div className="text-[0.65rem] text-white/50">{permit.applicantDepartment || permit.issuedByRole || 'واحد متقاضی'}</div>
                  </td>

                  <td className="p-3.5">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {permit.workTypes?.map((wt, i) => (
                        <span key={i} className="text-[0.6rem] bg-white/10 text-white px-1.5 py-0.5 rounded">
                          {wt}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td className="p-3.5 font-mono">
                    {permit.loto?.required ? (
                      <span className="text-[0.65rem] text-amber-400 font-bold bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded">
                        🔒 فعال ({permit.loto.isolationPoints?.length || 1} نقطه)
                      </span>
                    ) : (
                      <span className="text-[0.65rem] text-white/40">عدم نیاز</span>
                    )}
                  </td>

                  <td className="p-3.5">
                    <span className={`text-[0.65rem] font-bold px-2 py-0.5 rounded ${
                      permit.status === 'ACTIVE' || permit.status === 'approved' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                      permit.status === 'CLOSED' ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30' :
                      permit.status === 'CANCELLED' || permit.status === 'rejected' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                      'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}>
                      {permit.status}
                    </span>
                  </td>

                  <td className="p-3.5 font-mono text-[0.65rem] text-white/60">
                    <div>شروع: {formatJalali(permit.startTime, { includeTime: true })}</div>
                    <div>پایان: {formatJalali(permit.endTime, { includeTime: true })}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
