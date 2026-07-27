/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePermits } from './hooks/usePermits';
import Dashboard from './components/Dashboard';
import PermitForm from './components/PermitForm';
import PermitDetails from './components/PermitDetails';
import { formatJalali } from './utils/dateUtils';
import { ShieldCheck, LayoutDashboard, Lock } from 'lucide-react';

type ViewState = 
  | { type: 'DASHBOARD' }
  | { type: 'CREATE' }
  | { type: 'EDIT'; id: string }
  | { type: 'VIEW'; id: string };

export default function App() {
  const { permits, addPermit, updatePermit, generateId, isLoaded } = usePermits();
  const [view, setView] = useState<ViewState>({ type: 'DASHBOARD' });

  if (!isLoaded) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3 bg-[#0c0c0e] text-[#e2e2e6] font-mono text-sm">
        <div className="w-8 h-8 border-2 border-[#ff4d00] border-t-transparent rounded-full animate-spin"></div>
        <span>در حال بارگذاری سامانه PTW & LOTO...</span>
      </div>
    );
  }

  const handleCreate = (data: any) => {
    const newId = generateId();
    addPermit({
      ...data,
      id: newId,
      status: 'DRAFT',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    setView({ type: 'VIEW', id: newId });
  };

  const handleUpdate = (id: string, data: any) => {
    updatePermit(id, data);
  };

  const currentPermit = view.type === 'VIEW' || view.type === 'EDIT' 
    ? permits.find(p => p.id === view.id) 
    : undefined;

  return (
    <div dir="rtl" className="min-h-screen bg-[#0c0c0e] text-[#e2e2e6] flex flex-col font-sans selection:bg-[#ff4d00] selection:text-black">
      {/* Header */}
      <header className="px-6 py-4 md:px-10 border-b border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden bg-gradient-to-r from-[#141417] via-[#1a1a1f] to-[#141417] sticky top-0 z-40 backdrop-blur-md bg-opacity-90 shadow-xl">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setView({ type: 'DASHBOARD' })}
            className="w-11 h-11 bg-[#ff4d00]/10 border border-[#ff4d00]/40 rounded-lg flex items-center justify-center text-[#ff4d00] hover:bg-[#ff4d00] hover:text-black transition-all cursor-pointer shadow-[0_0_15px_rgba(255,77,0,0.2)]"
            title="صفحه اصلی داشبورد"
          >
            <ShieldCheck className="w-6 h-6" />
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-syne font-extrabold text-lg text-[#ff4d00] tracking-tight">PTW_SYS_v2.0</span>
              <span className="text-[0.65rem] font-mono font-bold text-[#00ffaa] bg-[#00ffaa]/10 px-2 py-0.5 border border-[#00ffaa]/20 rounded">
                گروه صنعتی دانیال استیل
              </span>
            </div>
            <h1 className="text-lg md:text-xl font-black uppercase tracking-tight text-white font-vazir leading-tight mt-0.5 flex items-center gap-2">
              سامانه هوشمند مدیریت پرمیت کاری و قفل‌های ایمنی (LOTO)
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {view.type !== 'DASHBOARD' && (
            <button
              onClick={() => setView({ type: 'DASHBOARD' })}
              className="btn-outline px-4 py-2 text-xs flex items-center gap-2 cursor-pointer hover:border-[#ff4d00]/50"
            >
              <LayoutDashboard className="w-4 h-4 text-[#ff4d00]" />
              <span>بازگشت به داشبورد</span>
            </button>
          )}

          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-md border border-white/10 bg-[#0c0c0e]/80 text-[#e2e2e6] font-mono text-[0.7rem] font-bold">
            <span className="w-2 h-2 bg-[#00ffaa] rounded-full animate-pulse shadow-[0_0_8px_#00ffaa]"></span>
            <span>SYSTEM ACTIVE</span>
          </div>

          <div className="text-left font-mono border-r border-white/10 pr-4">
            <div className="text-lg md:text-xl font-bold text-white tracking-wider leading-none">
              {new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="text-[0.65rem] text-[#e2e2e6]/50 font-medium mt-1">
              {formatJalali(new Date(), { formatStyle: 'full' })}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow p-4 md:p-8 max-w-[1700px] w-full mx-auto">
        {view.type === 'DASHBOARD' && (
          <Dashboard 
            permits={permits} 
            onCreateNew={() => setView({ type: 'CREATE' })}
            onViewPermit={(id) => setView({ type: 'VIEW', id })}
          />
        )}

        {view.type === 'CREATE' && (
          <PermitForm 
            onSave={handleCreate} 
            onCancel={() => setView({ type: 'DASHBOARD' })} 
          />
        )}

        {view.type === 'VIEW' && currentPermit && (
          <PermitDetails 
            permit={currentPermit} 
            onUpdate={handleUpdate} 
            onBack={() => setView({ type: 'DASHBOARD' })}
          />
        )}
      </main>
    </div>
  );
}

