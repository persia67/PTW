import React, { useState } from 'react';
import { 
  DownloadCloud, 
  Plus, 
  Send, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  AlertCircle, 
  Layers, 
  FileText, 
  X, 
  ArrowUpRight,
  HardDrive,
  Cpu
} from 'lucide-react';
import { UpdatePackage, ClientNode } from '../types';
import { fleetService } from '../fleetService';

interface FleetUpdatesTabProps {
  updates: UpdatePackage[];
  nodes: ClientNode[];
  onRefreshUpdates: () => void;
  onPushUpdate: (updateId: string, targets: string[] | 'ALL') => void;
}

export default function FleetUpdatesTab({
  updates,
  nodes,
  onRefreshUpdates,
  onPushUpdate
}: FleetUpdatesTabProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedUpdate, setSelectedUpdate] = useState<UpdatePackage | null>(null);

  // New Update Form State
  const [version, setVersion] = useState('v3.2.1');
  const [title, setTitle] = useState('');
  const [releaseType, setReleaseType] = useState<UpdatePackage['releaseType']>('MINOR');
  const [isMandatory, setIsMandatory] = useState(true);
  const [changelogText, setChangelogText] = useState('');
  const [packageUrl, setPackageUrl] = useState('https://releases.danialsteel.com/ptw/v3.2.1/DanialSteel_PTW_v3.2.1_Setup.exe');
  const [targetType, setTargetType] = useState<'ALL' | 'CUSTOM'>('ALL');
  const [selectedSerials, setSelectedSerials] = useState<string[]>([]);

  const handleCreatePackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!version || !title) return;

    const changelog = changelogText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    const newPkg = fleetService.createUpdatePackage({
      version,
      buildNumber: parseInt(version.replace(/[^0-9]/g, '')) || 310,
      title,
      releaseDate: new Date().toISOString(),
      releaseType,
      targetPlatforms: ['windows', 'android'],
      minRequiredVersion: 'v2.4.0',
      changelog: changelog.length > 0 ? changelog : ['به‌روزرسانی امنیتی و بهینه‌سازی عملکرد سامانه'],
      isMandatory,
      packageUrl,
      fileSizeBytes: 45 * 1024 * 1024, // ~45 MB
      sha256Checksum: Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2),
      rolloutStatus: 'PUBLISHED',
      targetSerialNumbers: targetType === 'ALL' ? 'ALL' : selectedSerials
    });

    onRefreshUpdates();
    setShowCreateModal(false);
    // Reset
    setTitle('');
    setChangelogText('');
  };

  const handleTriggerDeploy = (pkg: UpdatePackage) => {
    onPushUpdate(pkg.id, pkg.targetSerialNumbers);
  };

  const toggleSerialSelection = (serial: string) => {
    if (selectedSerials.includes(serial)) {
      setSelectedSerials(selectedSerials.filter(s => s !== serial));
    } else {
      setSelectedSerials([...selectedSerials, serial]);
    }
  };

  return (
    <div className="space-y-6 font-vazir">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#12141c] border border-white/10 p-4 rounded-md">
        <div>
          <h2 className="text-base font-black text-white flex items-center gap-2">
            <DownloadCloud className="w-5 h-5 text-indigo-400" />
            <span>مرکز انتشار و ارسال به‌روزرسانی‌های نرم‌افزاری (Over-The-Air Update Center)</span>
          </h2>
          <p className="text-xs text-white/50 mt-0.5 font-mono">
            PUSH REMOTE PATCHES, HOTFIXES & NEW VERSIONS TO WORKSTATIONS VIA SERIAL NUMBER
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-black text-xs font-black rounded cursor-pointer transition-all flex items-center gap-2 shadow-lg shadow-indigo-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>ایجاد و انتشار بسته آپدیت جدید</span>
        </button>
      </div>

      {/* Package List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {updates.map(pkg => {
          const isPublished = pkg.rolloutStatus === 'PUBLISHED' || pkg.rolloutStatus === 'ROLLING_OUT';
          return (
            <div
              key={pkg.id}
              className="bg-[#12141c] border border-white/10 hover:border-indigo-500/50 p-5 rounded-md shadow-xl flex flex-col justify-between space-y-4"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs bg-indigo-500 text-black font-black px-2 py-0.5 rounded">
                        {pkg.version}
                      </span>
                      <span className={`text-[0.65rem] font-bold px-2 py-0.5 rounded ${
                        pkg.releaseType === 'HOTFIX' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                        pkg.releaseType === 'SECURITY_PATCH' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' :
                        'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                      }`}>
                        {pkg.releaseType}
                      </span>
                      {pkg.isMandatory && (
                        <span className="text-[0.6rem] bg-rose-500 text-white font-bold px-1.5 py-0.5 rounded">
                          اجباری (MANDATORY)
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-white mt-2 leading-relaxed">
                      {pkg.title}
                    </h3>
                  </div>

                  <span className={`text-[0.65rem] font-mono px-2 py-1 rounded font-bold ${
                    pkg.rolloutStatus === 'ROLLING_OUT' ? 'bg-emerald-500/20 text-emerald-400 animate-pulse' :
                    pkg.rolloutStatus === 'PUBLISHED' ? 'bg-sky-500/20 text-sky-400' :
                    'bg-white/10 text-white/60'
                  }`}>
                    {pkg.rolloutStatus}
                  </span>
                </div>

                {/* Changelog */}
                <div className="mt-3 pt-3 border-t border-white/5 space-y-1 text-xs text-white/80">
                  <div className="text-[0.7rem] text-white/50 font-bold mb-1">تغییرات و قابلیت‌های جدید:</div>
                  <ul className="list-disc list-inside space-y-1 text-[0.7rem] text-white/70">
                    {pkg.changelog.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Footer & Actions */}
              <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                <div className="text-[0.65rem] text-white/50 font-mono">
                  <div>هدف: {pkg.targetSerialNumbers === 'ALL' ? 'کلیه ایستگاه‌ها (ALL WORKSTATIONS)' : `${pkg.targetSerialNumbers.length} پایانه منتخب`}</div>
                  <div className="mt-0.5">تاریخ انتشار: {new Date(pkg.releaseDate).toLocaleDateString('fa-IR')}</div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => handleTriggerDeploy(pkg)}
                    className="flex-1 sm:flex-none px-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-black text-xs font-black rounded cursor-pointer transition-transform active:scale-95 flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>ارسال و نصب فوری روی کلاینت‌ها</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Update Package Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12141c] border border-white/20 rounded-md max-w-xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 font-bold text-white text-sm">
                <DownloadCloud className="w-4 h-4 text-indigo-400" />
                <span>تعریف بسته به‌روزرسانی نرم‌افزار پرمیت</span>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="text-white/50 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePackage} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-white/70 block mb-1 font-mono">نسخه جدید (Version):</label>
                  <input
                    type="text"
                    required
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    placeholder="e.g. v3.2.1"
                    className="w-full bg-black/40 border border-white/20 px-3 py-2 rounded text-white font-mono outline-none focus:border-indigo-400"
                  />
                </div>

                <div>
                  <label className="text-white/70 block mb-1">نوع انتشار (Release Type):</label>
                  <select
                    value={releaseType}
                    onChange={(e) => setReleaseType(e.target.value as any)}
                    className="w-full bg-black/40 border border-white/20 px-3 py-2 rounded text-white outline-none focus:border-indigo-400"
                  >
                    <option value="MINOR">نسخه جدید با قابلیت‌های تکمیلی (MINOR)</option>
                    <option value="HOTFIX">پچ اصلاحی سریع (HOTFIX)</option>
                    <option value="SECURITY_PATCH">پچ امنیتی اضطراری (SECURITY)</option>
                    <option value="MAJOR">نسخه اصلی و دگرگون‌شده (MAJOR)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-white/70 block mb-1">عنوان بسته به‌روزرسانی:</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. الحاق ماژول بستن پرمیت و پایش انقضا"
                  className="w-full bg-black/40 border border-white/20 px-3 py-2 rounded text-white outline-none focus:border-indigo-400"
                />
              </div>

              <div>
                <label className="text-white/70 block mb-1">توضیحات و لاگ تغییرات (هر مورد در یک خط):</label>
                <textarea
                  rows={4}
                  value={changelogText}
                  onChange={(e) => setChangelogText(e.target.value)}
                  placeholder="افزوده شدن بخش اختتام پرمیت&#10;هشدارهای بلادرنگ انقضای مهلت اعتبار&#10;رفع باگ ذخیره آفلاین"
                  className="w-full bg-black/40 border border-white/20 p-3 rounded text-white outline-none focus:border-indigo-400 font-sans text-xs"
                />
              </div>

              {/* Target Selection */}
              <div>
                <label className="text-white/70 block mb-1 font-bold">هدف استقرار و ارسال:</label>
                <div className="flex gap-4 mb-2">
                  <label className="flex items-center gap-2 cursor-pointer text-white">
                    <input
                      type="radio"
                      name="targetType"
                      checked={targetType === 'ALL'}
                      onChange={() => setTargetType('ALL')}
                      className="accent-indigo-500"
                    />
                    <span>ارسال سراسری به کلیه کلاینت‌های دانیال استیل (ALL)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-white">
                    <input
                      type="radio"
                      name="targetType"
                      checked={targetType === 'CUSTOM'}
                      onChange={() => setTargetType('CUSTOM')}
                      className="accent-indigo-500"
                    />
                    <span>ارسال به شماره سریال‌های خاص</span>
                  </label>
                </div>

                {targetType === 'CUSTOM' && (
                  <div className="bg-black/40 p-3 rounded border border-white/10 max-h-32 overflow-y-auto space-y-1.5">
                    {nodes.map(n => (
                      <label key={n.id} className="flex items-center gap-2 text-xs text-white/80 cursor-pointer hover:text-white">
                        <input
                          type="checkbox"
                          checked={selectedSerials.includes(n.serialNumber)}
                          onChange={() => toggleSerialSelection(n.serialNumber)}
                          className="accent-indigo-500"
                        />
                        <span className="font-mono text-indigo-400 text-[0.7rem]">{n.serialNumber}</span>
                        <span>- {n.name} ({n.department})</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="mandatory"
                  checked={isMandatory}
                  onChange={(e) => setIsMandatory(e.target.checked)}
                  className="accent-indigo-500"
                />
                <label htmlFor="mandatory" className="text-white/80 cursor-pointer">
                  نصب اجباری (کلاینت‌ها پس از دریافت، به صورت خودکار پچ را نصب و ری‌استارت نمایند)
                </label>
              </div>

              <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-500 hover:bg-indigo-400 text-black font-bold rounded cursor-pointer"
                >
                  ذخیره و ثبت بسته
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
