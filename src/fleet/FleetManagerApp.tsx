import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import FleetHeader from './components/FleetHeader';
import FleetOverviewTab from './components/FleetOverviewTab';
import FleetNodesTab from './components/FleetNodesTab';
import FleetUpdatesTab from './components/FleetUpdatesTab';
import FleetLogsTab from './components/FleetLogsTab';
import FleetPermitsReportTab from './components/FleetPermitsReportTab';
import FleetCommandsTab from './components/FleetCommandsTab';

import { fleetService } from './fleetService';
import { ClientNode, ClientLog, UpdatePackage, FleetCommand, FleetSummaryMetrics } from './types';
import { Permit } from '../types';

interface FleetManagerAppProps {
  onSwitchToPtwClient: () => void;
  permits?: Permit[];
}

export default function FleetManagerApp({
  onSwitchToPtwClient,
  permits = []
}: FleetManagerAppProps) {
  const [currentTab, setCurrentTab] = useState<'overview' | 'nodes' | 'updates' | 'logs' | 'reports' | 'commands'>('overview');
  const [nodes, setNodes] = useState<ClientNode[]>([]);
  const [logs, setLogs] = useState<ClientLog[]>([]);
  const [updates, setUpdates] = useState<UpdatePackage[]>([]);
  const [commands, setCommands] = useState<FleetCommand[]>([]);
  const [metrics, setMetrics] = useState<FleetSummaryMetrics>({
    totalNodes: 0,
    onlineNodes: 0,
    offlineNodes: 0,
    errorNodes: 0,
    activePermitsAcrossFleet: 0,
    activeLotoLocksAcrossFleet: 0,
    pendingUpdatesCount: 0,
    criticalErrorsCount: 0
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadFleetData = () => {
    setIsRefreshing(true);
    const n = fleetService.getNodes();
    const l = fleetService.getLogs();
    const u = fleetService.getUpdates();
    const c = fleetService.getCommands();
    const m = fleetService.getMetrics();

    setNodes(n);
    setLogs(l);
    setUpdates(u);
    setCommands(c);
    setMetrics(m);
    setTimeout(() => setIsRefreshing(false), 400);
  };

  useEffect(() => {
    loadFleetData();
    // Periodic light telemetry poll simulation
    const interval = setInterval(() => {
      setMetrics(fleetService.getMetrics());
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const handlePushUpdate = (updateId: string, targets: string[] | 'ALL') => {
    fleetService.pushUpdateToFleet(updateId, targets);
    loadFleetData();
    showToast(`بسته به‌روزرسانی با موفقیت به ${targets === 'ALL' ? 'کلیه پایانه‌ها' : 'ترمینال‌های منتخب'} مخابره گردید.`);
  };

  const handleDispatchCommand = (serial: string, name: string, type: any, payload?: any) => {
    fleetService.dispatchCommand({
      clientSerialNumber: serial,
      clientName: name,
      commandType: type,
      payload,
      issuedBy: 'مدیریت مرکزی سامانه (Central Admin)'
    });
    loadFleetData();
    showToast(`فرمان ${type} برای ایستگاه ${name} ارسال شد.`);
  };

  const handleQuickAction = (actionType: string) => {
    if (actionType === 'PUSH_UPDATE_ALL') {
      const activeUpd = updates[0];
      if (activeUpd) {
        handlePushUpdate(activeUpd.id, 'ALL');
      }
    } else if (actionType === 'FORCE_SYNC_ALL') {
      handleDispatchCommand('ALL_FLEET', 'کلیه پایانه‌ها', 'FORCE_SYNC');
    } else if (actionType === 'BROADCAST_ALERT') {
      const msg = prompt('متن پیام یا هشدار سراسری به تمام مانیتورهای کارخانه:');
      if (msg) {
        handleDispatchCommand('ALL_FLEET', 'کلیه پایانه‌ها', 'BROADCAST_ALERT', { alertMessage: msg });
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#090a0f] text-slate-100 flex flex-col font-vazir antialiased selection:bg-[#ff4d00] selection:text-black">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed bottom-5 left-5 z-50 bg-[#ff4d00] text-black font-bold px-4 py-2.5 rounded shadow-2xl flex items-center gap-2 text-xs border border-white/20"
          >
            <span>⚡ {toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fleet Top Navigation Header */}
      <FleetHeader
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        metrics={metrics}
        onRefresh={loadFleetData}
        onSwitchToPtwClient={onSwitchToPtwClient}
        isRefreshing={isRefreshing}
      />

      {/* Main Tab Content Canvas with Smooth Motion Transitions */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 10, filter: 'blur(3px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -8, filter: 'blur(2px)' }}
            transition={{
              duration: 0.22,
              ease: [0.22, 1, 0.36, 1]
            }}
            className="w-full"
          >
            {currentTab === 'overview' && (
              <FleetOverviewTab
                nodes={nodes}
                logs={logs}
                updates={updates}
                metrics={metrics}
                onNavigateToTab={setCurrentTab}
                onSelectNode={(node) => {
                  setCurrentTab('nodes');
                }}
                onTriggerQuickAction={handleQuickAction}
              />
            )}

            {currentTab === 'nodes' && (
              <FleetNodesTab
                nodes={nodes}
                onRefreshNodes={loadFleetData}
                onDispatchCommand={handleDispatchCommand}
              />
            )}

            {currentTab === 'updates' && (
              <FleetUpdatesTab
                updates={updates}
                nodes={nodes}
                onRefreshUpdates={loadFleetData}
                onPushUpdate={handlePushUpdate}
              />
            )}

            {currentTab === 'logs' && (
              <FleetLogsTab
                logs={logs}
                nodes={nodes}
                onRefreshLogs={loadFleetData}
              />
            )}

            {currentTab === 'reports' && (
              <FleetPermitsReportTab
                nodes={nodes}
                permits={permits}
                onPushConfigToFleet={(type, payload) => {
                  handleDispatchCommand('ALL_FLEET', 'کلیه پایانه‌ها', 'FORCE_SYNC', payload);
                }}
              />
            )}

            {currentTab === 'commands' && (
              <FleetCommandsTab
                commands={commands}
                nodes={nodes}
                onRefreshCommands={loadFleetData}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-[#07080b] py-3 px-6 text-center text-[0.65rem] text-white/40 font-mono flex flex-col sm:flex-row justify-between items-center gap-2">
        <span>DANIAL STEEL INDUSTRIAL COMPLEX • CENTRAL PTW FLEET MANAGEMENT SYSTEM</span>
        <span>STANDALONE MANAGEMENT ARCHITECTURE • SEPARATE BRANCH WORKSPACE</span>
      </footer>
    </div>
  );
}
