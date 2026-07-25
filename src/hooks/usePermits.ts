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
    setPermits((prev) => [permit, ...prev]);
  };

  const updatePermit = (id: string, updates: Partial<Permit>) => {
    setPermits((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p))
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
