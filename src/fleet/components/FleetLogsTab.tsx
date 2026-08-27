import React, { useState } from 'react';
import { 
  Terminal, 
  Search, 
  Filter, 
  AlertTriangle, 
  CheckCircle2, 
  Download, 
  RefreshCw, 
  Clock, 
  Copy, 
  FileText, 
  X,
  Radio,
  Trash2
} from 'lucide-react';
import { ClientLog, ClientNode } from '../types';
import { fleetService } from '../fleetService';

interface FleetLogsTabProps {
  logs: ClientLog[];
  nodes: ClientNode[];
  onRefreshLogs: () => void;
}

export default function FleetLogsTab({
  logs,
  nodes,
  onRefreshLogs
}: FleetLogsTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState<string>('ALL');
  const [filterSerial, setFilterSerial] = useState<string>('ALL');
  const [selectedLog, setSelectedLog] = useState<ClientLog | null>(null);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.module.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.clientSerialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.details && log.details.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesLevel = filterLevel === 'ALL' || log.level === filterLevel;
    const matchesSerial = filterSerial === 'ALL' || log.clientSerialNumber === filterSerial;

    return matchesSearch && matchesLevel && matchesSerial;
  });

  const handleResolve = (logId: string) => {
    fleetService.resolveLog(logId, 'مدیر سامانه (HSE Master)');
    onRefreshLogs();
    if (selectedLog?.id === logId) {
      setSelectedLog({ ...selectedLog, isResolved: true, resolvedBy: 'مدیر سامانه (HSE Master)' });
    }
  };

  const handleExportLogs = () => {
    const dataStr = JSON.stringify(filteredLogs, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DanialSteel_PTW_Fleet_Logs_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearLogs = () => {
    if (window.confirm('آیا از پاکسازی تمام لاگ‌های ذخیره‌شده اطمینان دارید؟')) {
      fleetService.saveLogs([]);
      onRefreshLogs();
    }
  };

  return (
    <div className="space-y-6 font-vazir">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#12141c] border border-white/10 p-4 rounded-md">
        <div>
          <h2 className="text-base font-black text-white flex items-center gap-2">
            <Terminal className="w-5 h-5 text-rose-400" />
            <span>مرکز پایش لاگ‌ها، خطاها و عیب‌یابی کلاینت‌ها (Remote Diagnostics & Logs)</span>
          </h2>
          <p className="text-xs text-white/50 mt-0.5 font-mono">
            MONITOR SYSTEM FAILURES, NETWORK RETRIES, BIOMETRIC LOGS & DATABASE EXCEPTIONS
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <button
            onClick={handleExportLogs}
            className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded cursor-pointer transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>خروجی لاگ‌ها (JSON / CSV)</span>
          </button>

          <button
            onClick={handleClearLogs}
            className="p-2 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded cursor-pointer transition-colors"
            title="پاکسازی لاگ‌ها"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-[#12141c] border border-white/10 p-3.5 rounded-md">
        <div className="sm:col-span-6 relative">
          <Search className="w-4 h-4 absolute right-3 top-2.5 text-white/40" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="جستجو در پیام خطا، ماژول، شماره سریال یا نام پایگاه..."
            className="w-full bg-black/40 border border-white/15 pr-9 pl-3 py-2 text-xs rounded text-white placeholder:text-white/40 focus:border-[#ff4d00] outline-none"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={filterLevel}
            onChange={(e) => setFilterLevel(e.target.value)}
            className="w-full bg-black/40 border border-white/15 px-3 py-2 text-xs rounded text-white outline-none focus:border-[#ff4d00]"
          >
            <option value="ALL">همه سطوح رخداد (ALL LEVELS)</option>
            <option value="FATAL">بحرانی (FATAL)</option>
            <option value="ERROR">خطا (ERROR)</option>
            <option value="WARN">هشدار (WARN)</option>
            <option value="INFO">اطلاعاتی (INFO)</option>
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            value={filterSerial}
            onChange={(e) => setFilterSerial(e.target.value)}
            className="w-full bg-black/40 border border-white/15 px-3 py-2 text-xs rounded text-white outline-none focus:border-[#ff4d00]"
          >
            <option value="ALL">همه پایانه‌ها و سریال‌ها</option>
            {nodes.map(n => (
              <option key={n.id} value={n.serialNumber}>
                {n.serialNumber} - {n.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-[#12141c] border border-white/10 rounded-md overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#090a0d] border-b border-white/10 text-white/60 font-mono text-[0.7rem]">
              <tr>
                <th className="p-3.5">سطح رخداد</th>
                <th className="p-3.5">ایستگاه و سریال مبدا</th>
                <th className="p-3.5">ماژول فنی</th>
                <th className="p-3.5">متن پیام خطا / رخداد</th>
                <th className="p-3.5">زمان ثبت</th>
                <th className="p-3.5">وضعیت پیگیری</th>
                <th className="p-3.5 text-center">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-white/90">
              {filteredLogs.map(log => (
                <tr 
                  key={log.id} 
                  onClick={() => setSelectedLog(log)}
                  className="hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <td className="p-3.5">
                    <span className={`inline-flex items-center gap-1 font-mono font-bold text-[0.65rem] px-2 py-0.5 rounded ${
                      log.level === 'FATAL' ? 'bg-rose-600 text-white' :
                      log.level === 'ERROR' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                      log.level === 'WARN' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                      'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                    }`}>
                      {log.level}
                    </span>
                  </td>

                  <td className="p-3.5">
                    <div className="font-mono text-[#ff4d00] font-bold text-[0.7rem]">
                      {log.clientSerialNumber}
                    </div>
                    <div className="text-[0.65rem] text-white/50">{log.clientName}</div>
                  </td>

                  <td className="p-3.5 font-mono text-[0.7rem] text-white/70">
                    {log.module}
                  </td>

                  <td className="p-3.5 max-w-md truncate text-white/90">
                    {log.message}
                  </td>

                  <td className="p-3.5 font-mono text-[0.65rem] text-white/50">
                    {new Date(log.timestamp).toLocaleString('fa-IR')}
                  </td>

                  <td className="p-3.5">
                    {log.isResolved ? (
                      <span className="text-[0.65rem] text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>بررسی شد</span>
                      </span>
                    ) : (
                      <span className="text-[0.65rem] text-amber-400 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>نیازمند اقدام</span>
                      </span>
                    )}
                  </td>

                  <td className="p-3.5 text-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleResolve(log.id);
                      }}
                      className="px-2 py-1 bg-white/5 hover:bg-emerald-500/20 text-white/70 hover:text-emerald-400 rounded text-[0.65rem] transition-colors"
                    >
                      {log.isResolved ? 'تایید مجدد' : 'بستن رخداد'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Details Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12141c] border border-white/20 rounded-md max-w-2xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-start border-b border-white/10 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`font-mono text-xs px-2 py-0.5 rounded font-bold ${
                    selectedLog.level === 'FATAL' ? 'bg-rose-600 text-white' :
                    selectedLog.level === 'ERROR' ? 'bg-rose-500/20 text-rose-400' :
                    selectedLog.level === 'WARN' ? 'bg-amber-500/20 text-amber-300' :
                    'bg-sky-500/20 text-sky-300'
                  }`}>
                    {selectedLog.level}
                  </span>
                  <h3 className="text-sm font-bold text-white">جزئیات لاگ و خطای کلاینت</h3>
                </div>
                <p className="text-xs text-white/50 mt-1 font-mono">
                  {selectedLog.clientSerialNumber} • {selectedLog.clientName} ({selectedLog.department})
                </p>
              </div>
              <button onClick={() => setSelectedLog(null)} className="text-white/50 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-black/40 rounded border border-white/10">
                <div className="text-white/50 text-[0.65rem] mb-1 font-mono">MESSAGE:</div>
                <div className="text-white font-medium leading-relaxed">{selectedLog.message}</div>
              </div>

              {selectedLog.details && (
                <div className="p-3 bg-black/40 rounded border border-white/10">
                  <div className="text-white/50 text-[0.65rem] mb-1 font-mono">DETAILS:</div>
                  <div className="text-white/80 font-mono text-[0.7rem] leading-relaxed">{selectedLog.details}</div>
                </div>
              )}

              {selectedLog.stackTrace && (
                <div className="p-3 bg-black/60 rounded border border-rose-500/30">
                  <div className="text-rose-400 text-[0.65rem] mb-1 font-mono font-bold">STACK TRACE (EXCEPTION):</div>
                  <pre className="text-rose-300 font-mono text-[0.65rem] overflow-x-auto whitespace-pre-wrap dir-ltr text-left p-2 bg-black/40 rounded">
                    {selectedLog.stackTrace}
                  </pre>
                </div>
              )}

              <div className="flex justify-between items-center text-[0.7rem] text-white/50 pt-2 border-t border-white/10 font-mono">
                <span>ماژول: {selectedLog.module}</span>
                <span>زمان: {new Date(selectedLog.timestamp).toLocaleString('fa-IR')}</span>
              </div>
            </div>

            <div className="pt-2 flex justify-between items-center">
              <button
                onClick={() => handleResolve(selectedLog.id)}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold rounded cursor-pointer transition-colors flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>نشانه‌گذاری به عنوان حل‌شده (Mark Resolved)</span>
              </button>

              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs rounded cursor-pointer"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
