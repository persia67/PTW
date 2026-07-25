/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePermits } from './hooks/usePermits';
import Dashboard from './components/Dashboard';
import PermitForm from './components/PermitForm';
import PermitDetails from './components/PermitDetails';

type ViewState = 
  | { type: 'DASHBOARD' }
  | { type: 'CREATE' }
  | { type: 'EDIT'; id: string }
  | { type: 'VIEW'; id: string };

export default function App() {
  const { permits, addPermit, updatePermit, generateId, isLoaded } = usePermits();
  const [view, setView] = useState<ViewState>({ type: 'DASHBOARD' });

  if (!isLoaded) {
    return <div className="flex h-screen items-center justify-center text-gray-500">در حال بارگذاری سیستم...</div>;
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
    <div dir="rtl" className="min-h-screen bg-[#0F172A] text-slate-100 font-sans p-6 overflow-auto">
      <header className="flex justify-between items-end border-b-2 border-slate-700 pb-4 mb-6 print:hidden">
        <div>
          <h1 className="text-3xl md:text-5xl font-black tracking-tighter uppercase leading-none">سامانه هوشمند صدور مجوز کار (PTW)</h1>
          <p className="text-slate-400 mt-2 font-medium">واحد ایمنی و بهداشت حرفه‌ای - خط تولید ورق گالوانیزه</p>
        </div>
        <div className="text-left hidden md:block">
          <div className="text-3xl font-bold text-emerald-400">
            {new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div className="text-sm opacity-50">
            {new Intl.DateTimeFormat('fa-IR', { calendar: 'persian', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())}
          </div>
        </div>
      </header>

      <main className="flex-grow">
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

