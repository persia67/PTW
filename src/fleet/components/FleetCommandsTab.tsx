import React, { useState } from 'react';
import { 
  Cpu, 
  Send, 
  RefreshCw, 
  Terminal, 
  AlertTriangle, 
  Lock, 
  Unlock, 
  RotateCcw, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  X,
  Radio
} from 'lucide-react';
import { FleetCommand, ClientNode } from '../types';
import { fleetService } from '../fleetService';

interface FleetCommandsTabProps {
  commands: FleetCommand[];
  nodes: ClientNode[];
  onRefreshCommands: () => void;
}

export default function FleetCommandsTab({
  commands,
  nodes,
  onRefreshCommands
}: FleetCommandsTabProps) {
  const [selectedSerial, setSelectedSerial] = useState<string>('ALL');
  const [commandType, setCommandType] = useState<FleetCommand['commandType']>('FORCE_SYNC');
  const [alertMessage, setAlertMessage] = useState('');
  const [isDispatching, setIsDispatching] = useState(false);

  const handleSendCommand = (e: React.FormEvent) => {
    e.preventDefault();
    setIsDispatching(true);

    const targetName = selectedSerial === 'ALL' 
      ? 'کلیه پایانه‌های کارخانه (ALL FLEET)'
      : (nodes.find(n => n.serialNumber === selectedSerial)?.name || selectedSerial);

    fleetService.dispatchCommand({
      clientSerialNumber: selectedSerial,
      clientName: targetName,
      commandType,
      payload: commandType === 'BROADCAST_ALERT' ? { alertMessage } : undefined,
      issuedBy: 'مدیریت ارشد دانیال استیل (Central Fleet Admin)'
    });

    setTimeout(() => {
      setIsDispatching(false);
      onRefreshCommands();
      setAlertMessage('');
    }, 600);
  };

  return (
    <div className="space-y-6 font-vazir">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#12141c] border border-white/10 p-4 rounded-md">
        <div>
          <h2 className="text-base font-black text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[#ff4d00]" />
            <span>کنسول ارسال فرامین و کنترل از راه دور کلاینت‌ها (Remote Command & Control)</span>
          </h2>
          <p className="text-xs text-white/50 mt-0.5 font-mono">
            DISPATCH TARGETED ACTIONS, EMERGENCY ALERTS, CACHE PURGING & APPLICATION REBOOTS
          </p>
        </div>
      </div>

      {/* Command Dispatch Form */}
      <div className="bg-[#12141c] border border-[#ff4d00]/30 p-5 rounded-md shadow-xl">
        <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
          <Send className="w-4 h-4 text-[#ff4d00]" />
          <span>ارسال فرمان جدید به پایانه‌ها</span>
        </h3>

        <form onSubmit={handleSendCommand} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-white/70 block mb-1">پایانه / کلاینت هدف:</label>
              <select
                value={selectedSerial}
                onChange={(e) => setSelectedSerial(e.target.value)}
                className="w-full bg-black/40 border border-white/20 px-3 py-2 rounded text-white outline-none focus:border-[#ff4d00]"
              >
                <option value="ALL">کلیه پایانه‌ها و ماشین‌های مجتمع (ALL WORKSTATIONS)</option>
                {nodes.map(node => (
                  <option key={node.id} value={node.serialNumber}>
                    {node.serialNumber} - {node.name} ({node.department})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-white/70 block mb-1">نوع دستور کنترلی (Action Type):</label>
              <select
                value={commandType}
                onChange={(e) => setCommandType(e.target.value as any)}
                className="w-full bg-black/40 border border-white/20 px-3 py-2 rounded text-white outline-none focus:border-[#ff4d00]"
              >
                <option value="FORCE_SYNC">همگام‌سازی فوری دیتابیس (FORCE_SYNC)</option>
                <option value="COLLECT_LOGS">استخراج و ارسال لاگ‌های عیب‌یابی (COLLECT_LOGS)</option>
                <option value="BROADCAST_ALERT">مخابره هشدار سراسری ایمنی روی صفحه کلاینت‌ها (BROADCAST_ALERT)</option>
                <option value="RESTART_APP">راه‌اندازی مجدد نرم‌افزار (RESTART_APP)</option>
                <option value="PURGE_TEMP_CACHE">پاکسازی کش موقت کلاینت (PURGE_TEMP_CACHE)</option>
                <option value="LOCK_INSTANCE">قفل و تعلیق موقت پایانه (LOCK_INSTANCE)</option>
                <option value="UNLOCK_INSTANCE">بازگشایی و رفع تعلیق پایانه (UNLOCK_INSTANCE)</option>
              </select>
            </div>
          </div>

          {commandType === 'BROADCAST_ALERT' && (
            <div>
              <label className="text-white/70 block mb-1">متن هشدار یا پیام اضطراری برای نمایش تمام‌صفحه در کلاینت‌ها:</label>
              <input
                type="text"
                required
                value={alertMessage}
                onChange={(e) => setAlertMessage(e.target.value)}
                placeholder="e.g. توجه: به دلیل انجام تست کوره، صدور پرمیت کار گرم تا اطلاع ثانوی متوقف است."
                className="w-full bg-black/40 border border-rose-500/50 px-3 py-2 rounded text-rose-300 outline-none focus:border-rose-400"
              />
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isDispatching}
              className="px-5 py-2.5 bg-[#ff4d00] hover:bg-[#ff661a] text-black font-black rounded cursor-pointer transition-transform active:scale-95 flex items-center gap-2 shadow-lg shadow-[#ff4d00]/20"
            >
              <Send className={`w-4 h-4 ${isDispatching ? 'animate-spin' : ''}`} />
              <span>{isDispatching ? 'در حال ارسال دستور...' : 'ارسال فرمان به پایانه'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Command Audit Log Table */}
      <div className="bg-[#12141c] border border-white/10 rounded-md overflow-hidden shadow-xl space-y-3 p-4">
        <div className="flex justify-between items-center border-b border-white/10 pb-2">
          <div className="text-xs font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-sky-400" />
            <span>تاریخچه فرامین ارسال‌شده به ناوگان</span>
          </div>
          <button
            onClick={onRefreshCommands}
            className="text-[0.65rem] text-[#ff4d00] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>به‌روزرسانی</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#090a0d] border-b border-white/10 text-white/60 font-mono text-[0.7rem]">
              <tr>
                <th className="p-3">نوع دستور</th>
                <th className="p-3">پایانه و سریال مقصد</th>
                <th className="p-3">صادرکننده</th>
                <th className="p-3">زمان ارسال</th>
                <th className="p-3">وضعیت اجرا</th>
                <th className="p-3">نتیجه و پاسخ کلاینت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-white/90">
              {commands.map(cmd => (
                <tr key={cmd.id} className="hover:bg-white/5 transition-colors font-sans">
                  <td className="p-3 font-mono font-bold text-[#ff4d00] text-[0.7rem]">
                    {cmd.commandType}
                  </td>

                  <td className="p-3 font-mono text-[0.7rem]">
                    <div>{cmd.clientSerialNumber}</div>
                    <div className="text-[0.65rem] text-white/50">{cmd.clientName}</div>
                  </td>

                  <td className="p-3 text-[0.7rem] text-white/70">
                    {cmd.issuedBy}
                  </td>

                  <td className="p-3 font-mono text-[0.65rem] text-white/50">
                    {new Date(cmd.issuedAt).toLocaleTimeString('fa-IR')}
                  </td>

                  <td className="p-3">
                    <span className={`inline-flex items-center gap-1 text-[0.65rem] font-bold px-2 py-0.5 rounded ${
                      cmd.status === 'COMPLETED' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                      cmd.status === 'EXECUTING' ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30 animate-pulse' :
                      cmd.status === 'FAILED' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                      'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}>
                      {cmd.status}
                    </span>
                  </td>

                  <td className="p-3 text-[0.7rem] text-white/80 max-w-xs truncate">
                    {cmd.resultMessage || 'در حال پردازش در پایانه...'}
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
