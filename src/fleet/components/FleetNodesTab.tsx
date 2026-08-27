import React, { useState } from 'react';
import { 
  Server, 
  Plus, 
  Search, 
  Filter, 
  HardDrive, 
  Cpu, 
  ShieldCheck, 
  Lock, 
  Unlock, 
  RefreshCw, 
  Send, 
  Terminal, 
  Radio, 
  CheckCircle2, 
  Copy, 
  X, 
  KeyRound, 
  Sliders,
  ExternalLink,
  Trash2
} from 'lucide-react';
import { ClientNode } from '../types';
import { fleetService } from '../fleetService';

interface FleetNodesTabProps {
  nodes: ClientNode[];
  onRefreshNodes: () => void;
  onDispatchCommand: (serial: string, name: string, type: any, payload?: any) => void;
  onSelectNodeForInspection?: (node: ClientNode) => void;
}

export default function FleetNodesTab({
  nodes,
  onRefreshNodes,
  onDispatchCommand,
  onSelectNodeForInspection
}: FleetNodesTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [selectedNode, setSelectedNode] = useState<ClientNode | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [copiedSerial, setCopiedSerial] = useState<string | null>(null);

  // New Node Form State
  const [newNodeName, setNewNodeName] = useState('');
  const [newNodeDept, setNewNodeDept] = useState('واحد نورد و تولید');
  const [newNodeLocation, setNewNodeLocation] = useState('');
  const [newNodeIp, setNewNodeIp] = useState('192.168.10.');
  const [newNodeHostname, setNewNodeHostname] = useState('DS-WS-');
  const [newNodeOs, setNewNodeOs] = useState('Windows 11 Pro 64-bit');
  const [generatedSerial, setGeneratedSerial] = useState(fleetService.generateSerialNumber('ROLL'));

  const departments = Array.from(new Set(nodes.map(n => n.department)));

  const filteredNodes = nodes.filter(node => {
    const matchesSearch = 
      node.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      node.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      node.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      node.ipAddress.includes(searchTerm) ||
      node.hostname.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDept = filterDepartment === 'ALL' || node.department === filterDepartment;
    const matchesStatus = filterStatus === 'ALL' || node.status === filterStatus;

    return matchesSearch && matchesDept && matchesStatus;
  });

  const handleCopySerial = (serial: string) => {
    navigator.clipboard.writeText(serial);
    setCopiedSerial(serial);
    setTimeout(() => setCopiedSerial(null), 2000);
  };

  const handleCreateNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNodeName || !generatedSerial) return;

    fleetService.registerNode({
      serialNumber: generatedSerial,
      name: newNodeName,
      department: newNodeDept,
      installedLocation: newNodeLocation || 'کارخانه مجتمع فولاد دانیال',
      ipAddress: newNodeIp || '192.168.10.100',
      hostname: newNodeHostname || 'DS-TERMINAL',
      macAddress: 'AA:BB:CC:' + Math.random().toString(16).substring(2, 8).toUpperCase(),
      os: newNodeOs,
      appVersion: 'v3.0.0',
      status: 'ONLINE',
      licenseStatus: 'ACTIVE',
      licenseExpiresAt: '2028-01-01T00:00:00Z',
      lastHeartbeat: new Date().toISOString(),
      telemetry: {
        cpuUsagePercent: Math.floor(10 + Math.random() * 25),
        memoryUsagePercent: Math.floor(30 + Math.random() * 25),
        diskFreeSpaceGb: 250,
        networkLatencyMs: 5,
        syncDelaySeconds: 1,
        databaseConnectionStatus: 'CONNECTED'
      },
      metrics: {
        activePermitsCount: 0,
        totalPermitsGenerated: 0,
        lotoLocksActive: 0,
        pendingSyncRecords: 0,
        lastSyncTimestamp: new Date().toISOString()
      },
      assignedPersonnel: ['اپراتور شیفت'],
      tags: [newNodeDept]
    });

    onRefreshNodes();
    setShowAddModal(false);
    // Reset
    setNewNodeName('');
    setNewNodeLocation('');
    setGeneratedSerial(fleetService.generateSerialNumber('PTW'));
  };

  const handleToggleLicense = (node: ClientNode) => {
    const newStatus = node.licenseStatus === 'ACTIVE' ? 'REVOKED' : 'ACTIVE';
    const updated = nodes.map(n => n.id === node.id ? { ...n, licenseStatus: newStatus as any } : n);
    fleetService.saveNodes(updated);
    onRefreshNodes();
    if (selectedNode?.id === node.id) {
      setSelectedNode({ ...selectedNode, licenseStatus: newStatus as any });
    }
  };

  return (
    <div className="space-y-6 font-vazir">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#12141c] border border-white/10 p-4 rounded-md">
        <div>
          <h2 className="text-base font-black text-white flex items-center gap-2">
            <Server className="w-5 h-5 text-[#ff4d00]" />
            <span>مدیریت پایانه‌ها و شماره سریال‌های کلاینت (Client Node Registry)</span>
          </h2>
          <p className="text-xs text-white/50 mt-0.5 font-mono">
            IDENTIFY & AUTHORIZE WORKSTATIONS VIA SERIAL NUMBER & HARDWARE TOKEN
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-[#ff4d00] hover:bg-[#ff661a] text-black text-xs font-black rounded cursor-pointer transition-all flex items-center gap-2 shadow-lg shadow-[#ff4d00]/20"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت ایستگاه / سریال کلاینت جدید</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-[#12141c] border border-white/10 p-3.5 rounded-md">
        {/* Search */}
        <div className="sm:col-span-6 relative">
          <Search className="w-4 h-4 absolute right-3 top-2.5 text-white/40" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="جستجو با شماره سریال (SN-DS-...)، نام ایستگاه، بخش، IP یا هاست..."
            className="w-full bg-black/40 border border-white/15 pr-9 pl-3 py-2 text-xs rounded text-white placeholder:text-white/40 focus:border-[#ff4d00] outline-none"
          />
        </div>

        {/* Dept Filter */}
        <div className="sm:col-span-3">
          <select
            value={filterDepartment}
            onChange={(e) => setFilterDepartment(e.target.value)}
            className="w-full bg-black/40 border border-white/15 px-3 py-2 text-xs rounded text-white outline-none focus:border-[#ff4d00]"
          >
            <option value="ALL">همه دپارتمان‌ها و واحدها</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div className="sm:col-span-3">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full bg-black/40 border border-white/15 px-3 py-2 text-xs rounded text-white outline-none focus:border-[#ff4d00]"
          >
            <option value="ALL">همه وضعیت‌ها</option>
            <option value="ONLINE">آنلاین (ONLINE)</option>
            <option value="BUSY">در حال کار (BUSY)</option>
            <option value="UPDATING">در حال ارتقا (UPDATING)</option>
            <option value="OFFLINE">قطع ارتباط (OFFLINE)</option>
          </select>
        </div>
      </div>

      {/* Nodes Table */}
      <div className="bg-[#12141c] border border-white/10 rounded-md overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#090a0d] border-b border-white/10 text-white/60 font-mono text-[0.7rem]">
              <tr>
                <th className="p-3.5">نام ایستگاه و محل استقرار</th>
                <th className="p-3.5">شماره سریال سخت‌افزاری</th>
                <th className="p-3.5">دپارتمان / واحد</th>
                <th className="p-3.5">آدرس IP و سیستم‌عامل</th>
                <th className="p-3.5">نسخه فعال</th>
                <th className="p-3.5">پرمیت‌های فعال</th>
                <th className="p-3.5">وضعیت ارتباط</th>
                <th className="p-3.5 text-center">عملیات کنترلی</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-white/90">
              {filteredNodes.map(node => {
                const isOnline = node.status === 'ONLINE' || node.status === 'BUSY';
                return (
                  <tr key={node.id} className="hover:bg-white/5 transition-colors group">
                    <td className="p-3.5">
                      <div className="font-bold text-white group-hover:text-[#ff4d00] transition-colors">
                        {node.name}
                      </div>
                      <div className="text-[0.65rem] text-white/50 mt-0.5">
                        {node.installedLocation}
                      </div>
                    </td>

                    <td className="p-3.5">
                      <div className="flex items-center gap-1.5 font-mono">
                        <span className="bg-black/60 border border-white/20 px-2 py-0.5 rounded text-[#ff4d00] font-bold text-[0.7rem]">
                          {node.serialNumber}
                        </span>
                        <button
                          onClick={() => handleCopySerial(node.serialNumber)}
                          className="p-1 hover:bg-white/10 rounded text-white/40 hover:text-white"
                          title="کپی شماره سریال"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        {copiedSerial === node.serialNumber && (
                          <span className="text-[0.6rem] text-emerald-400 font-bold">کپی شد</span>
                        )}
                      </div>
                    </td>

                    <td className="p-3.5 font-medium">
                      {node.department}
                    </td>

                    <td className="p-3.5 font-mono text-[0.7rem] text-white/70">
                      <div>{node.ipAddress}</div>
                      <div className="text-[0.6rem] text-white/40">{node.os}</div>
                    </td>

                    <td className="p-3.5 font-mono">
                      <span className="bg-white/10 px-2 py-0.5 rounded border border-white/15">
                        {node.appVersion}
                      </span>
                      {node.targetVersion && node.targetVersion !== node.appVersion && (
                        <div className="text-[0.6rem] text-indigo-400 mt-1 font-bold">
                          → {node.targetVersion}
                        </div>
                      )}
                    </td>

                    <td className="p-3.5 font-mono">
                      <div className="flex items-center gap-2">
                        <span className="text-sky-400 font-bold">{node.metrics?.activePermitsCount || 0} پرمیت</span>
                        <span className="text-amber-400 font-bold">{node.metrics?.lotoLocksActive || 0} LOTO</span>
                      </div>
                    </td>

                    <td className="p-3.5">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-[0.65rem] font-bold ${
                        node.status === 'ONLINE' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                        node.status === 'BUSY' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                        node.status === 'UPDATING' ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30 animate-pulse' :
                        node.status === 'ERROR' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                        'bg-white/10 text-white/50 border border-white/20'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          node.status === 'ONLINE' ? 'bg-emerald-400' :
                          node.status === 'BUSY' ? 'bg-amber-400' :
                          node.status === 'UPDATING' ? 'bg-sky-400' :
                          node.status === 'ERROR' ? 'bg-rose-500' : 'bg-white/40'
                        }`}></span>
                        <span>{node.status}</span>
                      </span>
                    </td>

                    <td className="p-3.5">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => setSelectedNode(node)}
                          className="p-1.5 bg-white/5 hover:bg-white/15 rounded text-white/80 hover:text-white"
                          title="بررسی تله‌متری و جزئیات کلاینت"
                        >
                          <Sliders className="w-3.5 h-3.5 text-sky-400" />
                        </button>

                        <button
                          onClick={() => onDispatchCommand(node.serialNumber, node.name, 'FORCE_SYNC')}
                          className="p-1.5 bg-white/5 hover:bg-white/15 rounded text-white/80 hover:text-white"
                          title="ارسال دستور همگام‌سازی اجباری"
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-[#ff4d00]" />
                        </button>

                        <button
                          onClick={() => handleToggleLicense(node)}
                          className={`p-1.5 rounded transition-colors ${
                            node.licenseStatus === 'ACTIVE'
                              ? 'bg-emerald-500/10 hover:bg-rose-500/20 text-emerald-400 hover:text-rose-400'
                              : 'bg-rose-500/20 text-rose-400'
                          }`}
                          title={node.licenseStatus === 'ACTIVE' ? 'مجوز فعال (کلیک جهت ابطال دسترسی)' : 'مجوز باطل شده (کلیک جهت فعال‌سازی مجدد)'}
                        >
                          {node.licenseStatus === 'ACTIVE' ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Register New Node Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12141c] border border-white/20 rounded-md max-w-xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 font-bold text-white text-sm">
                <Plus className="w-4 h-4 text-[#ff4d00]" />
                <span>ثبت پایانه نرم‌افزاری و صدور شماره سریال رسمی</span>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-white/50 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNode} className="space-y-4 text-xs">
              <div>
                <label className="text-white/70 block mb-1">شماره سریال اختصاصی صادر شده:</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    value={generatedSerial}
                    className="w-full bg-black/60 border border-[#ff4d00]/50 px-3 py-2 rounded text-[#ff4d00] font-mono font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => setGeneratedSerial(fleetService.generateSerialNumber('PTW'))}
                    className="px-3 py-2 bg-white/10 hover:bg-white/20 rounded text-white font-mono text-[0.7rem]"
                  >
                    تولید مجدد
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-white/70 block mb-1">نام ایستگاه / پایانه:</label>
                  <input
                    type="text"
                    required
                    value={newNodeName}
                    onChange={(e) => setNewNodeName(e.target.value)}
                    placeholder="e.g. مانیتورینگ خط نورد ۳"
                    className="w-full bg-black/40 border border-white/20 px-3 py-2 rounded text-white outline-none focus:border-[#ff4d00]"
                  />
                </div>

                <div>
                  <label className="text-white/70 block mb-1">دپارتمان / واحد مربوطه:</label>
                  <select
                    value={newNodeDept}
                    onChange={(e) => setNewNodeDept(e.target.value)}
                    className="w-full bg-black/40 border border-white/20 px-3 py-2 rounded text-white outline-none focus:border-[#ff4d00]"
                  >
                    <option value="واحد نورد و تولید">واحد نورد و تولید</option>
                    <option value="واحد کوره و متالورژی">واحد کوره و متالورژی</option>
                    <option value="تعمیرات و نگهداری (نت)">تعمیرات و نگهداری (نت)</option>
                    <option value="واحد ایمنی و بهداشت (HSE)">واحد ایمنی و بهداشت (HSE)</option>
                    <option value="انبار و لجستیک">انبار و لجستیک</option>
                    <option value="مدیریت ارشد کارخانه">مدیریت ارشد کارخانه</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-white/70 block mb-1">محل استقرار فیزیکی:</label>
                <input
                  type="text"
                  value={newNodeLocation}
                  onChange={(e) => setNewNodeLocation(e.target.value)}
                  placeholder="e.g. سالن نورد سرد - اتاق مانیتورینگ شیفت"
                  className="w-full bg-black/40 border border-white/20 px-3 py-2 rounded text-white outline-none focus:border-[#ff4d00]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-white/70 block mb-1 font-mono">IP Address:</label>
                  <input
                    type="text"
                    value={newNodeIp}
                    onChange={(e) => setNewNodeIp(e.target.value)}
                    className="w-full bg-black/40 border border-white/20 px-3 py-2 rounded text-white font-mono outline-none focus:border-[#ff4d00]"
                  />
                </div>

                <div>
                  <label className="text-white/70 block mb-1 font-mono">Hostname:</label>
                  <input
                    type="text"
                    value={newNodeHostname}
                    onChange={(e) => setNewNodeHostname(e.target.value)}
                    className="w-full bg-black/40 border border-white/20 px-3 py-2 rounded text-white font-mono outline-none focus:border-[#ff4d00]"
                  />
                </div>

                <div>
                  <label className="text-white/70 block mb-1 font-mono">Operating System:</label>
                  <input
                    type="text"
                    value={newNodeOs}
                    onChange={(e) => setNewNodeOs(e.target.value)}
                    className="w-full bg-black/40 border border-white/20 px-3 py-2 rounded text-white font-mono outline-none focus:border-[#ff4d00]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#ff4d00] hover:bg-[#ff661a] text-black font-bold rounded cursor-pointer"
                >
                  ثبت و صدور مجوز کلاینت
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Node Inspector Drawer / Modal */}
      {selectedNode && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12141c] border border-white/20 rounded-md max-w-2xl w-full p-6 shadow-2xl space-y-5">
            {/* Header */}
            <div className="flex justify-between items-start border-b border-white/10 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-black text-white">{selectedNode.name}</h3>
                  <span className="font-mono text-xs bg-black/60 border border-[#ff4d00]/50 text-[#ff4d00] px-2 py-0.5 rounded font-bold">
                    {selectedNode.serialNumber}
                  </span>
                </div>
                <p className="text-xs text-white/50 mt-1">{selectedNode.installedLocation} • {selectedNode.department}</p>
              </div>
              <button onClick={() => setSelectedNode(null)} className="text-white/50 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Telemetry Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div className="bg-black/40 p-3 rounded border border-white/10">
                <span className="text-white/50 block text-[0.65rem]">مصرف CPU:</span>
                <span className="text-lg font-bold text-emerald-400">{selectedNode.telemetry.cpuUsagePercent}%</span>
              </div>
              <div className="bg-black/40 p-3 rounded border border-white/10">
                <span className="text-white/50 block text-[0.65rem]">مصرف حافظه RAM:</span>
                <span className="text-lg font-bold text-sky-400">{selectedNode.telemetry.memoryUsagePercent}%</span>
              </div>
              <div className="bg-black/40 p-3 rounded border border-white/10">
                <span className="text-white/50 block text-[0.65rem]">پرمیت‌های فعال:</span>
                <span className="text-lg font-bold text-amber-400">{selectedNode.metrics?.activePermitsCount || 0}</span>
              </div>
              <div className="bg-black/40 p-3 rounded border border-white/10">
                <span className="text-white/50 block text-[0.65rem]">قفل‌های LOTO:</span>
                <span className="text-lg font-bold text-rose-400">{selectedNode.metrics?.lotoLocksActive || 0}</span>
              </div>
            </div>

            {/* Details List */}
            <div className="bg-black/30 p-3.5 rounded border border-white/10 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-white/60">آدرس IP و MAC:</span>
                <span className="font-mono text-white">{selectedNode.ipAddress} ({selectedNode.macAddress})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">نسخه نرم‌افزار نصب شده:</span>
                <span className="font-mono text-[#ff4d00] font-bold">{selectedNode.appVersion}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">سیستم‌عامل و پلتفرم:</span>
                <span className="font-mono text-white">{selectedNode.os}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">وضعیت لایسنس و دسترسی:</span>
                <span className={`font-bold ${selectedNode.licenseStatus === 'ACTIVE' ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {selectedNode.licenseStatus === 'ACTIVE' ? 'فعال و مجاز (ACTIVE)' : 'باطل شده / مسدود (REVOKED)'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">پرسنل مجاز اختصاص داده شده:</span>
                <span className="text-white">{selectedNode.assignedPersonnel?.join('، ') || 'عمومی'}</span>
              </div>
            </div>

            {/* Direct Remote Actions */}
            <div className="pt-2 flex flex-wrap justify-between items-center gap-2">
              <div className="flex gap-2">
                <button
                  onClick={() => onDispatchCommand(selectedNode.serialNumber, selectedNode.name, 'FORCE_SYNC')}
                  className="px-3 py-1.5 bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-300 text-xs rounded font-bold cursor-pointer flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>سینک فوری</span>
                </button>

                <button
                  onClick={() => onDispatchCommand(selectedNode.serialNumber, selectedNode.name, 'COLLECT_LOGS')}
                  className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs rounded font-bold cursor-pointer flex items-center gap-1.5"
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>دریافت لاگ‌های عیب‌یابی</span>
                </button>
              </div>

              <button
                onClick={() => setSelectedNode(null)}
                className="px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs rounded cursor-pointer"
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
