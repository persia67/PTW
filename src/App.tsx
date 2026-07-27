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

type ViewState = 
  | { type: 'DASHBOARD' }
  | { type: 'CREATE' }
  | { type: 'EDIT'; id: string }
  | { type: 'VIEW'; id: string };

export default function App() {
  const { permits, addPermit, updatePermit, generateId, isLoaded } = usePermits();
  const [view, setView] = useState<ViewState>({ type: 'DASHBOARD' });

  if (!isLoaded) {
    return <div className="flex h-screen items-center justify-center text-[#e2e2e6]/50 font-mono text-sm">در حال بارگذاری سیستم...</div>;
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
      <header className="px-6 py-5 md:px-10 border-b border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden bg-[#141417]">
        <div>
          <div className="flex items-center gap-3">
            <span className="font-syne font-extrabold text-xl text-[#ff4d00] tracking-tight">PTW_SYS_v2.0</span>
            <span className="meta-label text-[#ff4d00] my-0">// HSE UNIT INTEGRATED ISOLATION SYSTEM</span>
          </div>
          <h1 className="text-xl md:text-2xl font-black uppercase tracking-tight text-white font-vazir leading-tight mt-1">
            سیستم مدیریت مجوزهای کاری و LOTO
          </h1>
        </div>

        <div className="flex items-center gap-6">
          <div className="status-pill border border-white/10 bg-[#0c0c0e] text-[#e2e2e6]">
            <span className="w-2 h-2 bg-[#00ffaa] rounded-full animate-pulse"></span>
            STATUS: NOMINAL
          </div>

          <div className="text-left font-mono">
            <div className="text-xl md:text-2xl font-bold text-white tracking-wider leading-none">
              {new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="text-[0.68rem] text-[#e2e2e6]/50 font-medium mt-1">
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

