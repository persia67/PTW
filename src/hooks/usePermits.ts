import { useState, useEffect } from 'react';
import { Permit, PermitStatus } from '../types';

const STORAGE_KEY = 'ptw_permits_data';

export function usePermits() {
  const [permits, setPermits] = useState<Permit[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setPermits(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse permits from local storage', e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save to local storage whenever permits change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(permits));
    }
  }, [permits, isLoaded]);

  const addPermit = (permit: Permit) => {
    const newPermit = {
      ...permit,
      auditLog: [{
        id: crypto.randomUUID(),
        action: 'ایجاد درخواست اولیه',
        performedBy: permit.requestedBy || 'کاربر سیستم',
        timestamp: new Date().toISOString()
      }]
    };
    setPermits((prev) => [newPermit, ...prev]);
  };

  const updatePermit = (id: string, updates: Partial<Permit>, actionMsg?: string) => {
    setPermits((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        
        let action = actionMsg || 'ویرایش اطلاعات پرمیت';
        if (updates.status && updates.status !== p.status) {
          action = `تغییر وضعیت به ${updates.status}`;
        }
        if (updates.loto?.status && updates.loto.status !== p.loto.status) {
          action = `تغییر وضعیت LOTO به ${updates.loto.status}`;
        }

        const newLogEntry = {
          id: crypto.randomUUID(),
          action,
          performedBy: updates.hseApprovedBy || p.hseApprovedBy || 'مسئول سیستم',
          timestamp: new Date().toISOString(),
          details: updates.cancellationReason
        };

        return { 
          ...p, 
          ...updates, 
          updatedAt: new Date().toISOString(),
          auditLog: [...(p.auditLog || []), newLogEntry]
        };
      })
    );
  };

  const deletePermit = (id: string) => {
    setPermits((prev) => prev.filter((p) => p.id !== id));
  };

  const generateId = () => {
    const year = new Date().getFullYear();
    const count = permits.filter(p => p.id.includes(year.toString())).length + 1;
    return `PTW-${year}-${count.toString().padStart(4, '0')}`;
  };

  return {
    permits,
    addPermit,
    updatePermit,
    deletePermit,
    generateId,
    isLoaded
  };
}
